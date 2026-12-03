import { embaralhar } from '../utils/embaralhar';
import { calcularPontuacaoParcial, PONTOS_POR_ACERTO } from '../utils/pontuacao';
import { Desafio } from './Desafio';
import type { DefinicaoOrdenacao, ItemLinhaDoTempo, Resultado } from './tipos';

/** Desafio final: colocar os marcos da IA em ordem cronológica. */
export class DesafioOrdenacao extends Desafio<readonly string[]> {
  private readonly itens: readonly ItemLinhaDoTempo[];

  constructor(definicao: DefinicaoOrdenacao) {
    super(definicao.id, definicao.titulo, definicao.instrucoes, null);
    this.itens = definicao.itens;
  }

  get tipo() {
    return 'ordenacao' as const;
  }

  get totalItens(): number {
    return this.itens.length;
  }

  /** O desafio inteiro vale 100 pontos, não 100 por carta (sobrescreve a regra da classe base). */
  override pontuacaoMaxima(): number {
    return PONTOS_POR_ACERTO;
  }

  ordemCorreta(): readonly ItemLinhaDoTempo[] {
    return [...this.itens].sort((a, b) => a.ano - b.ano);
  }

  /** Cartas embaralhadas; garante que não comecem já na ordem certa. */
  cartasEmbaralhadas(semente: number): readonly ItemLinhaDoTempo[] {
    const embaralhadas = embaralhar(this.itens, semente);
    const certa = this.ordemCorreta();
    const jaOrdenada = embaralhadas.every((item, i) => item.id === certa[i].id);
    return jaOrdenada ? [...embaralhadas.slice(1), embaralhadas[0]] : embaralhadas;
  }

  avaliar(ordemDosIds: readonly string[], dicasUsadas: number): Resultado {
    const certa = this.ordemCorreta();
    const acertos = ordemDosIds.filter((id, i) => certa[i]?.id === id).length;
    const total = certa.length;
    const descontoDicas = Math.max(0, dicasUsadas) * 10;
    return {
      acertou: acertos === total,
      pontos: Math.max(calcularPontuacaoParcial(acertos, total) - descontoDicas, 0),
      acertos,
      total,
      explicacao:
        acertos === total
          ? 'Linha do tempo completa: todas as cartas estão no lugar certo.'
          : `Você colocou ${acertos} de ${total} cartas no lugar certo. Veja a ordem correta abaixo.`,
    };
  }
}
