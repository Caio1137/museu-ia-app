/**
 * Regras de pontuação. São funções puras: não leem nem alteram nada fora delas
 * e sempre devolvem o mesmo resultado para a mesma entrada. Por isso são fáceis de testar.
 */

export const PONTOS_POR_ACERTO = 100;
export const DESCONTO_POR_DICA = 25;
export const PONTUACAO_MINIMA_COM_ACERTO = 25;

/**
 * Pontos de uma resposta: 100 pelo acerto, menos 25 por dica usada,
 * sem cair abaixo de 25 quando acerta. Erro vale 0.
 */
export function calcularPontuacao(acertou: boolean, dicasUsadas: number): number {
  if (!acertou) {
    return 0;
  }
  const dicas = Math.max(0, Math.floor(dicasUsadas));
  return Math.max(PONTOS_POR_ACERTO - dicas * DESCONTO_POR_DICA, PONTUACAO_MINIMA_COM_ACERTO);
}

/** Soma acertos, total e pontos de vários resultados (redução funcional, sem laços nem mutação). */
export function resumirResultados(
  resultados: readonly { acertos: number; total: number; pontos: number }[],
): { acertos: number; total: number; pontos: number } {
  return resultados.reduce(
    (soma, r) => ({ acertos: soma.acertos + r.acertos, total: soma.total + r.total, pontos: soma.pontos + r.pontos }),
    { acertos: 0, total: 0, pontos: 0 },
  );
}

/** Pontos proporcionais, para desafios com vários itens (como ordenar a linha do tempo). */
export function calcularPontuacaoParcial(acertos: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  const limitado = Math.min(Math.max(acertos, 0), total);
  return Math.round((limitado / total) * PONTOS_POR_ACERTO);
}
