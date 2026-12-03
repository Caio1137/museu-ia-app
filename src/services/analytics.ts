import { Platform } from 'react-native';
import { EIXO, VERSAO_APP } from '../config/ambiente';
import type { Periodo, TipoEvento } from '../models/tipos';
import { api, ErroApi, type EventoApi } from './api';
import { CHAVES, gravarJson, lerJson } from './armazenamento';

/** O que uma tela informa ao registrar uma interação. O resto (sessão, eixo, horário) é preenchido aqui. */
export interface DadosEvento {
  readonly tipoEvento: TipoEvento;
  readonly tela: string;
  readonly periodo?: Periodo | null;
  readonly conteudoId?: string;
  readonly desafioId?: string;
  readonly resposta?: string;
  readonly correta?: boolean;
  readonly pontuacao?: number;
  readonly duracaoMs?: number;
}

export interface StatusSincronizacao {
  readonly pendentes: number;
  readonly enviando: boolean;
  readonly ultimoErro: string | null;
  readonly ultimoEnvio: string | null;
}

type Ouvinte = (status: StatusSincronizacao) => void;

const TAMANHO_LOTE = 50;
const ESPERAS_MS = [2000, 5000, 15000, 30000];

/**
 * Registra as interações do visitante e as envia à API.
 *
 * Os eventos entram numa fila guardada no aparelho e são enviados em lotes. Sem conexão,
 * a fila espera e tenta de novo com intervalos crescentes; nada se perde se o app fechar.
 * As telas acompanham o estado da fila assinando este serviço (padrão Observer), o que
 * alimenta o indicador "progresso salvo / aguardando conexão".
 */
export class AnalyticsService {
  private fila: readonly EventoApi[] = [];
  private sessaoAtual: string | null = null;
  private readonly sessoesRegistradas = new Set<string>();
  private enviando = false;
  private tentativas = 0;
  private temporizador: ReturnType<typeof setTimeout> | null = null;
  private ultimoErro: string | null = null;
  private ultimoEnvio: string | null = null;
  private readonly ouvintes = new Set<Ouvinte>();
  private instantaneo: StatusSincronizacao = { pendentes: 0, enviando: false, ultimoErro: null, ultimoEnvio: null };
  private filaCarregada = false;

  /** Define a sessão atual e recupera eventos que ficaram guardados de outra execução. */
  async iniciar(sessaoId: string): Promise<void> {
    this.sessaoAtual = sessaoId;
    if (!this.filaCarregada) {
      this.filaCarregada = true;
      const guardados = (await lerJson<EventoApi[]>(CHAVES.filaEventos)) ?? [];
      this.fila = [...guardados, ...this.fila];
    }
    this.notificar();
    this.agendarEnvio(0);
  }

  registrar(dados: DadosEvento): void {
    if (!this.sessaoAtual) {
      console.warn('[analytics] evento ignorado: nenhuma sessão iniciada', dados.tipoEvento);
      return;
    }
    const evento: EventoApi = {
      sessaoId: this.sessaoAtual,
      tipoEvento: dados.tipoEvento,
      tela: dados.tela,
      periodo: dados.periodo ?? null,
      eixo: EIXO,
      conteudoId: dados.conteudoId ?? null,
      desafioId: dados.desafioId ?? null,
      resposta: dados.resposta ?? null,
      correta: dados.correta ?? null,
      pontuacao: dados.pontuacao ?? null,
      duracaoMs: dados.duracaoMs ?? null,
      ocorridoEm: new Date().toISOString(),
    };
    this.fila = [...this.fila, evento];
    void gravarJson(CHAVES.filaEventos, this.fila);
    this.notificar();
    this.agendarEnvio(300);
  }

  /** Assina mudanças de estado da fila. Devolve a função para cancelar a assinatura. */
  assinar = (ouvinte: Ouvinte): (() => void) => {
    this.ouvintes.add(ouvinte);
    return () => {
      this.ouvintes.delete(ouvinte);
    };
  };

  /** Estado atual (mesmo objeto enquanto nada muda, como exige o useSyncExternalStore). */
  status = (): StatusSincronizacao => this.instantaneo;

  async enviarPendentes(): Promise<void> {
    if (this.enviando || this.fila.length === 0) {
      return;
    }
    this.enviando = true;
    this.notificar();
    const lote = this.fila.slice(0, TAMANHO_LOTE);
    try {
      await this.garantirSessoes(lote);
      await api.registrarLote(lote);
      this.removerDaFila(lote);
      this.tentativas = 0;
      this.ultimoErro = null;
      this.ultimoEnvio = new Date().toISOString();
    } catch (erro) {
      this.tratarFalha(erro, lote);
    } finally {
      this.enviando = false;
      void gravarJson(CHAVES.filaEventos, this.fila);
      this.notificar();
      if (this.fila.length > 0) {
        const espera = this.tentativas === 0 ? 0 : ESPERAS_MS[Math.min(this.tentativas - 1, ESPERAS_MS.length - 1)];
        this.agendarEnvio(espera);
      }
    }
  }

  /** A API exige que a sessão exista antes dos eventos; abrir sessão é idempotente. */
  private async garantirSessoes(lote: readonly EventoApi[]): Promise<void> {
    const pendentes = [...new Set(lote.map((e) => e.sessaoId))].filter((id) => !this.sessoesRegistradas.has(id));
    for (const id of pendentes) {
      await api.abrirSessao({ id, plataforma: Platform.OS, versaoApp: VERSAO_APP });
      this.sessoesRegistradas.add(id);
    }
  }

  private tratarFalha(erro: unknown, lote: readonly EventoApi[]): void {
    if (erro instanceof ErroApi && erro.status === 400) {
      // Dados inválidos não vão passar numa nova tentativa: descarta para não travar a fila.
      console.warn('[analytics] lote recusado pela API', erro.message, erro.campos);
      this.removerDaFila(lote);
      this.ultimoErro = 'Alguns eventos foram recusados pela API por dados inválidos.';
      return;
    }
    if (erro instanceof ErroApi && erro.status === 404) {
      // A sessão sumiu do servidor (banco recriado, por exemplo): registra de novo na próxima tentativa.
      lote.forEach((e) => this.sessoesRegistradas.delete(e.sessaoId));
    }
    this.tentativas += 1;
    this.ultimoErro = erro instanceof Error ? erro.message : 'Falha ao enviar eventos';
  }

  private removerDaFila(lote: readonly EventoApi[]): void {
    const enviados = new Set(lote);
    this.fila = this.fila.filter((e) => !enviados.has(e));
  }

  private agendarEnvio(esperaMs: number): void {
    if (this.temporizador) {
      clearTimeout(this.temporizador);
    }
    this.temporizador = setTimeout(() => {
      this.temporizador = null;
      void this.enviarPendentes();
    }, esperaMs);
  }

  private notificar(): void {
    this.instantaneo = {
      pendentes: this.fila.length,
      enviando: this.enviando,
      ultimoErro: this.ultimoErro,
      ultimoEnvio: this.ultimoEnvio,
    };
    this.ouvintes.forEach((ouvinte) => ouvinte(this.instantaneo));
  }
}

/** Instância única usada pelo app inteiro. */
export const analytics = new AnalyticsService();
