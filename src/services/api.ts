import { API_URL } from '../config/ambiente';
import type { Eixo, Periodo, TipoEvento } from '../models/tipos';

/** Erro de chamada à API. status null significa que não houve resposta (sem conexão ou API desligada). */
export class ErroApi extends Error {
  constructor(
    readonly status: number | null,
    mensagem: string,
    readonly campos: readonly { campo: string; mensagem: string }[] = [],
  ) {
    super(mensagem);
    this.name = 'ErroApi';
  }

  get semConexao(): boolean {
    return this.status === null;
  }
}

/** Formato do evento enviado para POST /api/interacoes e /api/interacoes/lote. */
export interface EventoApi {
  readonly sessaoId: string;
  readonly tipoEvento: TipoEvento;
  readonly tela: string;
  readonly periodo: Periodo | null;
  readonly eixo: Eixo;
  readonly conteudoId: string | null;
  readonly desafioId: string | null;
  readonly resposta: string | null;
  readonly correta: boolean | null;
  readonly pontuacao: number | null;
  readonly duracaoMs: number | null;
  readonly ocorridoEm: string;
}

export interface SessaoApi {
  readonly id: string;
  readonly iniciadaEm: string;
  readonly plataforma: string | null;
}

export interface InteracaoApi extends Omit<EventoApi, 'sessaoId'> {
  readonly id: number;
  readonly sessaoId: string;
  readonly recebidoEm: string;
}

export interface ProgressoApi {
  readonly sessaoId: string;
  readonly erasConcluidas: number;
  readonly pontuacaoTotal: number;
  readonly jogoConcluido: boolean;
  readonly periodos: readonly {
    periodo: number;
    acessado: boolean;
    fichasAbertas: number;
    respostas: number;
    acertos: number;
    concluido: boolean;
  }[];
}

export interface ResumoApi {
  readonly totalSessoes: number;
  readonly totalInteracoes: number;
  readonly eventosPorTipo: Record<TipoEvento, number>;
  readonly periodos: readonly { periodo: number; acessos: number; respostas: number; acertos: number; taxaAcerto: number }[];
  readonly desafios: readonly { desafioId: string; respostas: number; acertos: number; taxaAcerto: number }[];
}

interface OpcoesRequisicao {
  readonly metodo?: 'GET' | 'POST';
  readonly corpo?: unknown;
  readonly timeoutMs?: number;
}

const TIMEOUT_PADRAO_MS = 8000;

async function requisitar<T>(caminho: string, opcoes: OpcoesRequisicao = {}): Promise<T> {
  const controle = new AbortController();
  const temporizador = setTimeout(() => controle.abort(), opcoes.timeoutMs ?? TIMEOUT_PADRAO_MS);
  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: opcoes.metodo ?? 'GET',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo),
      signal: controle.signal,
    });
  } catch {
    throw new ErroApi(null, 'Não foi possível falar com o servidor. Confira se a API está rodando e a conexão.');
  } finally {
    clearTimeout(temporizador);
  }

  const corpo = await lerCorpo(resposta);
  if (!resposta.ok) {
    const erro = corpo as { mensagem?: string; campos?: { campo: string; mensagem: string }[] } | null;
    throw new ErroApi(resposta.status, erro?.mensagem ?? `Erro ${resposta.status} na API`, erro?.campos ?? []);
  }
  return corpo as T;
}

async function lerCorpo(resposta: Response): Promise<unknown> {
  try {
    const texto = await resposta.text();
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

/** Endpoints da API usados pelo app. */
export const api = {
  abrirSessao: (dados: { id: string; plataforma: string; versaoApp: string }) =>
    requisitar<SessaoApi>('/api/sessoes', { metodo: 'POST', corpo: dados }),

  registrarLote: (interacoes: readonly EventoApi[]) =>
    requisitar<InteracaoApi[]>('/api/interacoes/lote', { metodo: 'POST', corpo: { interacoes } }),

  progresso: (sessaoId: string) => requisitar<ProgressoApi>(`/api/sessoes/${encodeURIComponent(sessaoId)}/progresso`),

  resumo: () => requisitar<ResumoApi>('/api/analytics/resumo'),

  interacoesRecentes: (limite: number) => requisitar<InteracaoApi[]>(`/api/interacoes?limite=${limite}`),
};
