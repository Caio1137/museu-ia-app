import { PONTOS_POR_ACERTO } from '../utils/pontuacao';
import type { Periodo, Resultado } from './tipos';

export type TipoDesafio = 'quiz' | 'ordenacao';

/**
 * Classe base (abstrata) de todo desafio do jogo.
 *
 * Paradigmas aplicados:
 * - Abstração: define o que todo desafio tem (id, título, instruções) e o que todo desafio faz (avaliar).
 * - Herança: DesafioQuiz e DesafioOrdenacao estendem esta classe; os minijogos futuros
 *   (Perceptron, minimax) também vão estender.
 * - Polimorfismo: as telas chamam `desafio.avaliar(...)` sem saber qual tipo concreto receberam.
 * - Encapsulamento: os dados internos de cada subclasse ficam privados.
 *
 * @typeParam TResposta formato da resposta que o desafio sabe avaliar
 */
export abstract class Desafio<TResposta> {
  protected constructor(
    readonly id: string,
    readonly titulo: string,
    readonly instrucoes: string,
    /** Era do desafio; null no desafio final, que cobre todas as eras. */
    readonly periodo: Periodo | null,
  ) {}

  abstract get tipo(): TipoDesafio;

  /** Quantos itens (perguntas, cartas) o desafio tem. */
  abstract get totalItens(): number;

  /** Avalia uma resposta. Cada subclasse implementa a sua regra. */
  abstract avaliar(resposta: TResposta, dicasUsadas: number): Resultado;

  /** Pontuação máxima possível. Subclasses podem sobrescrever. */
  pontuacaoMaxima(): number {
    return this.totalItens * PONTOS_POR_ACERTO;
  }

  /** Nome da tela usado nos eventos de analytics, como ERA_2_QUIZ ou FINAL_ORDENACAO. */
  telaAnalytics(): string {
    const sufixo = this.tipo.toUpperCase();
    return this.periodo === null ? `FINAL_${sufixo}` : `ERA_${this.periodo}_${sufixo}`;
  }
}
