import { PERIODOS, type Periodo } from '../models/tipos';

/**
 * Estado do progresso do jogador e as regras para alterá-lo.
 * O reducer é uma função pura e imutável: nunca altera o estado recebido,
 * sempre devolve um objeto novo. As funções "seletoras" abaixo também são puras.
 */

export interface ResultadoEra {
  readonly acertos: number;
  readonly total: number;
  readonly pontos: number;
  readonly concluidaEm: string;
}

export interface EstadoProgresso {
  readonly sessaoId: string | null;
  readonly fichasAbertas: readonly string[];
  readonly eras: Readonly<Partial<Record<Periodo, ResultadoEra>>>;
  readonly final: ResultadoEra | null;
}

export const ESTADO_INICIAL: EstadoProgresso = {
  sessaoId: null,
  fichasAbertas: [],
  eras: {},
  final: null,
};

export type AcaoProgresso =
  | { readonly tipo: 'CARREGAR'; readonly estado: EstadoProgresso }
  | { readonly tipo: 'DEFINIR_SESSAO'; readonly sessaoId: string }
  | { readonly tipo: 'ABRIR_FICHA'; readonly fichaId: string }
  | { readonly tipo: 'CONCLUIR_ERA'; readonly periodo: Periodo; readonly resultado: ResultadoEra }
  | { readonly tipo: 'CONCLUIR_FINAL'; readonly resultado: ResultadoEra }
  | { readonly tipo: 'REINICIAR'; readonly sessaoId: string };

export function progressoReducer(estado: EstadoProgresso, acao: AcaoProgresso): EstadoProgresso {
  switch (acao.tipo) {
    case 'CARREGAR':
      return acao.estado;
    case 'DEFINIR_SESSAO':
      return { ...estado, sessaoId: acao.sessaoId };
    case 'ABRIR_FICHA':
      return estado.fichasAbertas.includes(acao.fichaId)
        ? estado
        : { ...estado, fichasAbertas: [...estado.fichasAbertas, acao.fichaId] };
    case 'CONCLUIR_ERA':
      return { ...estado, eras: { ...estado.eras, [acao.periodo]: melhor(estado.eras[acao.periodo], acao.resultado) } };
    case 'CONCLUIR_FINAL':
      return { ...estado, final: melhor(estado.final ?? undefined, acao.resultado) };
    case 'REINICIAR':
      return { ...ESTADO_INICIAL, sessaoId: acao.sessaoId };
  }
}

/** Ao repetir um desafio, fica o melhor resultado. */
function melhor(anterior: ResultadoEra | undefined, novo: ResultadoEra): ResultadoEra {
  return anterior && anterior.pontos >= novo.pontos ? anterior : novo;
}

// ---------- Seletores (funções puras) ----------

export function eraConcluida(estado: EstadoProgresso, periodo: Periodo): boolean {
  return estado.eras[periodo] !== undefined;
}

/** A era 1 começa aberta; as outras abrem quando a anterior é concluída. */
export function eraDesbloqueada(estado: EstadoProgresso, periodo: Periodo): boolean {
  return periodo === 1 || eraConcluida(estado, (periodo - 1) as Periodo);
}

export function finalDesbloqueado(estado: EstadoProgresso): boolean {
  return PERIODOS.every((p) => eraConcluida(estado, p));
}

export function erasConcluidas(estado: EstadoProgresso): number {
  return PERIODOS.filter((p) => eraConcluida(estado, p)).length;
}

/** "Memória da IAra": cada era vale um sexto, e o desafio final completa os 100%. */
export function percentualMemoria(estado: EstadoProgresso): number {
  const etapas = erasConcluidas(estado) + (estado.final ? 1 : 0);
  return Math.round((etapas / (PERIODOS.length + 1)) * 100);
}

export function pontuacaoTotal(estado: EstadoProgresso): number {
  const resultados = [...PERIODOS.map((p) => estado.eras[p]), estado.final];
  return resultados.reduce((soma, r) => soma + (r?.pontos ?? 0), 0);
}

/** Aceita o que veio do armazenamento local só se tiver o formato esperado. */
export function normalizarEstado(valor: unknown): EstadoProgresso {
  if (typeof valor !== 'object' || valor === null) {
    return ESTADO_INICIAL;
  }
  const v = valor as Partial<EstadoProgresso>;
  return {
    sessaoId: typeof v.sessaoId === 'string' ? v.sessaoId : null,
    fichasAbertas: Array.isArray(v.fichasAbertas) ? v.fichasAbertas.filter((f) => typeof f === 'string') : [],
    eras: typeof v.eras === 'object' && v.eras !== null ? v.eras : {},
    final: typeof v.final === 'object' && v.final !== null ? v.final : null,
  };
}
