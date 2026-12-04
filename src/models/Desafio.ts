import { PONTOS_POR_ACERTO } from '../utils/pontuacao';
import type { Periodo, Resultado } from './tipos';

export type TipoDesafio = 'quiz' | 'ordenacao';

// classe base dos desafios (DesafioQuiz e DesafioOrdenacao); cada um implementa avaliar()
export abstract class Desafio<TResposta> {
  protected constructor(
    readonly id: string,
    readonly titulo: string,
    readonly instrucoes: string,
    readonly periodo: Periodo | null,
  ) {}

  abstract get tipo(): TipoDesafio;

  abstract get totalItens(): number;

  abstract avaliar(resposta: TResposta, dicasUsadas: number): Resultado;

  pontuacaoMaxima(): number {
    return this.totalItens * PONTOS_POR_ACERTO;
  }

  telaAnalytics(): string {
    const sufixo = this.tipo.toUpperCase();
    return this.periodo === null ? `FINAL_${sufixo}` : `ERA_${this.periodo}_${sufixo}`;
  }
}
