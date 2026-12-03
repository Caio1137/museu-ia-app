/**
 * Teste de UNIDADE da regra de pontuação (src/utils/pontuacao.ts).
 *
 * calcularPontuacao é uma função pura: depende só dos parâmetros, sem banco, rede ou tela.
 * Por isso pode ser testada isoladamente, com entradas fixas e resultados esperados exatos.
 * Cada caso segue o padrão Preparar (Arrange), Agir (Act) e Verificar (Assert).
 */
import { calcularPontuacao, calcularPontuacaoParcial } from '../utils/pontuacao';

describe('calcularPontuacao', () => {
  it('dá 100 pontos para um acerto sem dica', () => {
    // Preparar
    const acertou = true;
    const dicasUsadas = 0;

    // Agir
    const pontos = calcularPontuacao(acertou, dicasUsadas);

    // Verificar
    expect(pontos).toBe(100);
  });

  it('desconta 25 pontos por dica, sem cair abaixo de 25 quando acerta', () => {
    expect(calcularPontuacao(true, 1)).toBe(75);
    expect(calcularPontuacao(true, 2)).toBe(50);
    expect(calcularPontuacao(true, 9)).toBe(25); // limite mínimo
  });

  it('dá 0 ponto para erro, com ou sem dica', () => {
    expect(calcularPontuacao(false, 0)).toBe(0);
    expect(calcularPontuacao(false, 1)).toBe(0);
  });

  it('trata número de dicas inválido como zero', () => {
    expect(calcularPontuacao(true, -3)).toBe(100);
  });
});

describe('calcularPontuacaoParcial', () => {
  it('é proporcional aos acertos e limitada entre 0 e 100', () => {
    expect(calcularPontuacaoParcial(4, 8)).toBe(50);
    expect(calcularPontuacaoParcial(8, 8)).toBe(100);
    expect(calcularPontuacaoParcial(12, 8)).toBe(100);
    expect(calcularPontuacaoParcial(3, 0)).toBe(0);
  });
});
