import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';
import { HISTORIAS, type Historia } from '../data/historia';
import { TEXTOS, type Idioma, type Textos } from '../i18n/textos';
import { CHAVES, gravarJson, lerJson } from '../services/armazenamento';
import { audio } from '../services/audio';
import { narracao } from '../services/narracao';

export type VelocidadeTexto = 'lenta' | 'normal' | 'rapida' | 'instantanea';
export type TamanhoTexto = 'normal' | 'grande';

export interface Configuracoes {
  readonly idioma: Idioma;
  readonly legendas: boolean;
  readonly narracao: boolean;
  readonly velocidadeTexto: VelocidadeTexto;
  readonly tamanhoTexto: TamanhoTexto;
  readonly musica: boolean;
  readonly efeitos: boolean;
  readonly reduzirAnimacoes: boolean;
}

export const CONFIGURACOES_PADRAO: Configuracoes = {
  idioma: 'pt',
  legendas: true,
  narracao: true,
  velocidadeTexto: 'normal',
  tamanhoTexto: 'normal',
  musica: true,
  efeitos: true,
  reduzirAnimacoes: false,
};

/** Milissegundos por letra no efeito de máquina de escrever. */
export const MS_POR_LETRA: Readonly<Record<VelocidadeTexto, number>> = {
  lenta: 45,
  normal: 24,
  rapida: 10,
  instantanea: 0,
};

interface ValorConfiguracoes {
  readonly config: Configuracoes;
  readonly textos: Textos;
  readonly historia: Historia;
  /** O sistema operacional pede menos movimento: suaviza só tremores e clarões. */
  readonly sistemaReduzMovimento: boolean;
  /** Multiplicador de fonte conforme o tamanho de texto escolhido. */
  readonly escala: number;
  readonly carregado: boolean;
  alterar<K extends keyof Configuracoes>(chave: K, valor: Configuracoes[K]): void;
}

const Contexto = createContext<ValorConfiguracoes | null>(null);

/** Versão do formato salvo. Na 1, narração e animações seguiam o padrão antigo (não eram escolha do jogador). */
const VERSAO = 2;

/** Aceita só valores válidos vindos do armazenamento local. */
function normalizar(salvo: unknown): Configuracoes {
  const bruto = (typeof salvo === 'object' && salvo !== null ? salvo : {}) as Partial<Record<keyof Configuracoes | 'versao', unknown>>;
  const s = bruto.versao === VERSAO ? bruto : { ...bruto, narracao: undefined, reduzirAnimacoes: undefined };
  const p = CONFIGURACOES_PADRAO;
  const booleano = (v: unknown, padrao: boolean) => (typeof v === 'boolean' ? v : padrao);
  return {
    idioma: s.idioma === 'en' ? 'en' : 'pt',
    legendas: booleano(s.legendas, p.legendas),
    narracao: booleano(s.narracao, p.narracao),
    velocidadeTexto: ['lenta', 'normal', 'rapida', 'instantanea'].includes(s.velocidadeTexto as string)
      ? (s.velocidadeTexto as VelocidadeTexto)
      : p.velocidadeTexto,
    tamanhoTexto: s.tamanhoTexto === 'grande' ? 'grande' : 'normal',
    musica: booleano(s.musica, p.musica),
    efeitos: booleano(s.efeitos, p.efeitos),
    reduzirAnimacoes: booleano(s.reduzirAnimacoes, p.reduzirAnimacoes),
  };
}

export function ConfiguracoesProvider({ children }: { readonly children: ReactNode }) {
  const [config, setConfig] = useState<Configuracoes>(CONFIGURACOES_PADRAO);
  const [carregado, setCarregado] = useState(false);
  const [sistemaReduzMovimento, setSistemaReduzMovimento] = useState(false);

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      const [salvo, reduzir] = await Promise.all([
        lerJson<unknown>(CHAVES.configuracoes),
        AccessibilityInfo.isReduceMotionEnabled().catch(() => false),
      ]);
      if (ativo) {
        setConfig(normalizar(salvo));
        setSistemaReduzMovimento(reduzir);
        setCarregado(true);
      }
    }
    void carregar();
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    audio.configurar({ musica: config.musica, efeitos: config.efeitos });
    if (!config.narracao) {
      narracao.parar();
    }
    if (carregado) {
      void gravarJson(CHAVES.configuracoes, { ...config, versao: VERSAO });
    }
  }, [config, carregado]);

  const alterar = useCallback(<K extends keyof Configuracoes>(chave: K, valor: Configuracoes[K]) => {
    setConfig((atual) => ({ ...atual, [chave]: valor }));
  }, []);

  const valor = useMemo<ValorConfiguracoes>(
    () => ({
      config,
      textos: TEXTOS[config.idioma],
      historia: HISTORIAS[config.idioma],
      sistemaReduzMovimento,
      escala: config.tamanhoTexto === 'grande' ? 1.18 : 1,
      carregado,
      alterar,
    }),
    [config, carregado, alterar, sistemaReduzMovimento],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useConfiguracoes(): ValorConfiguracoes {
  const valor = useContext(Contexto);
  if (!valor) {
    throw new Error('useConfiguracoes precisa estar dentro de <ConfiguracoesProvider>');
  }
  return valor;
}
