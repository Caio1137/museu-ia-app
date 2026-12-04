export type Periodo = 1 | 2 | 3 | 4 | 5;

export const PERIODOS: readonly Periodo[] = [1, 2, 3, 4, 5];

export type Eixo = 'IA' | 'HARDWARE' | 'SOFTWARE' | 'SEGURANCA';

export type TipoEvento =
  | 'SESSAO_INICIADA'
  | 'TELA_VISITADA'
  | 'ERA_ACESSADA'
  | 'FICHA_ABERTA'
  | 'DESAFIO_INICIADO'
  | 'RESPOSTA_ENVIADA'
  | 'DICA_USADA'
  | 'DESAFIO_CONCLUIDO'
  | 'JOGO_CONCLUIDO';

export interface Fonte {
  readonly titulo: string;
  readonly url?: string;
}

export interface Ficha {
  readonly id: string;
  readonly ano: string;
  readonly titulo: string;
  readonly texto: string;
  readonly brasil: boolean;
  readonly eixos: readonly Eixo[];
  readonly fonte: Fonte;
}

export interface PerguntaQuiz {
  readonly id: string;
  readonly enunciado: string;
  readonly alternativas: readonly string[];
  readonly correta: number;
  readonly dica: string;
  readonly explicacao: string;
  readonly brasil?: boolean;
}

export interface DefinicaoQuiz {
  readonly id: string;
  readonly tipo: 'quiz';
  readonly titulo: string;
  readonly instrucoes: string;
  readonly perguntas: readonly PerguntaQuiz[];
}

export interface ItemLinhaDoTempo {
  readonly id: string;
  readonly ano: number;
  readonly titulo: string;
  readonly brasil?: boolean;
}

export interface DefinicaoOrdenacao {
  readonly id: string;
  readonly tipo: 'ordenacao';
  readonly titulo: string;
  readonly instrucoes: string;
  readonly itens: readonly ItemLinhaDoTempo[];
}

export type DefinicaoDesafio = DefinicaoQuiz | DefinicaoOrdenacao;

export interface EraConteudo {
  readonly id: string;
  readonly periodo: Periodo;
  readonly titulo: string;
  readonly anos: string;
  readonly resumo: string;
  readonly fichas: readonly Ficha[];
  readonly desafio: DefinicaoQuiz;
}

export interface ConteudoMuseu {
  readonly versao: number;
  readonly eras: readonly EraConteudo[];
  readonly final: DefinicaoOrdenacao;
}

export interface Resultado {
  readonly acertou: boolean;
  readonly pontos: number;
  readonly acertos: number;
  readonly total: number;
  readonly explicacao: string;
}
