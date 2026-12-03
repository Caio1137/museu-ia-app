import { calcularPontuacao } from '../utils/pontuacao';
import { Desafio } from './Desafio';
import type { DefinicaoQuiz, Periodo, PerguntaQuiz, Resultado } from './tipos';

export interface RespostaQuiz {
  readonly perguntaId: string;
  readonly alternativa: number;
}

/** Checkpoint de perguntas de múltipla escolha, com dica e explicação educativa. */
export class DesafioQuiz extends Desafio<RespostaQuiz> {
  private readonly perguntas: readonly PerguntaQuiz[];

  constructor(definicao: DefinicaoQuiz, periodo: Periodo | null) {
    super(definicao.id, definicao.titulo, definicao.instrucoes, periodo);
    this.perguntas = definicao.perguntas;
  }

  get tipo() {
    return 'quiz' as const;
  }

  get totalItens(): number {
    return this.perguntas.length;
  }

  pergunta(indice: number): PerguntaQuiz {
    const encontrada = this.perguntas[indice];
    if (!encontrada) {
      throw new RangeError(`O quiz ${this.id} não tem a pergunta ${indice}`);
    }
    return encontrada;
  }

  avaliar(resposta: RespostaQuiz, dicasUsadas: number): Resultado {
    const pergunta = this.perguntas.find((p) => p.id === resposta.perguntaId);
    if (!pergunta) {
      throw new Error(`Pergunta ${resposta.perguntaId} não pertence ao quiz ${this.id}`);
    }
    const acertou = pergunta.correta === resposta.alternativa;
    return {
      acertou,
      pontos: calcularPontuacao(acertou, dicasUsadas),
      acertos: acertou ? 1 : 0,
      total: 1,
      explicacao: pergunta.explicacao,
    };
  }
}
