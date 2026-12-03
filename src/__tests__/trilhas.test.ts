import { onda, piscada, propriedadesEm, quadrosAmostrados, quadrosChave, reta, valorNaFaixa } from '../game/componentes/trilhas';

describe('trilhas de animação', () => {
  it('interpola em linha reta entre os pontos e prende nos extremos', () => {
    const faixa = { inputRange: [0, 0.5, 1], outputRange: [0, 10, 4] };
    expect(valorNaFaixa(faixa, 0.25)).toBeCloseTo(5);
    expect(valorNaFaixa(faixa, 0.75)).toBeCloseTo(7);
    expect(valorNaFaixa(faixa, -1)).toBe(0);
    expect(valorNaFaixa(faixa, 2)).toBe(4);
  });

  it('gera quadros-chave do começo ao fim do ciclo, juntando os pontos de todas as trilhas', () => {
    const quadros = quadrosChave({ opacity: { inputRange: [0.2, 0.8], outputRange: [0, 1] }, rotate: reta(0, 360) }, 'suave');
    expect(quadros.map((q) => q.offset)).toEqual([0, 0.2, 0.8, 1]);
    expect(quadros[0]).toMatchObject({ opacity: 0, rotate: '0deg', easing: 'cubic-bezier(0.37, 0, 0.63, 1)' });
    expect(quadros[3]).toMatchObject({ opacity: 1, rotate: '360deg' });
  });

  it('junta translação e escala nas propriedades individuais do CSS', () => {
    const q = propriedadesEm({ translateY: reta(0, -10), scale: reta(1, 2), scaleY: reta(1, 0.5) }, 0.5);
    expect(q.translate).toBe('0px -5px');
    expect(q.scale).toBe('1.5 1.125');
  });

  it('amostra uma animação com progresso curvo, cobrindo o tempo inteiro', () => {
    const quadros = quadrosAmostrados({ opacity: reta(0, 1) }, (u) => u * u, 100);
    expect(quadros[0].offset).toBe(0);
    expect(quadros[quadros.length - 1].offset).toBe(1);
    expect(quadros[quadros.length - 1].opacity).toBe(1);
    // na metade do tempo, o progresso (u²) ainda está em um quarto
    expect(quadros.find((q) => q.offset === 0.5)?.opacity).toBeCloseTo(0.25);
  });

  it('uma piscada fica acesa só no trecho pedido, mesmo quando passa da volta do ciclo', () => {
    const normal = piscada(0.2, 0.3, 0, 1);
    expect(valorNaFaixa(normal, 0.1)).toBe(0);
    expect(valorNaFaixa(normal, 0.35)).toBe(1);
    expect(valorNaFaixa(normal, 0.8)).toBe(0);
    const virando = piscada(0.9, 0.3, 0, 1);
    expect(valorNaFaixa(virando, 0.95)).toBe(1);
    expect(valorNaFaixa(virando, 0.1)).toBe(1);
    expect(valorNaFaixa(virando, 0.5)).toBe(0);
  });

  it('a onda volta ao ponto de partida no fim do ciclo (o loop não dá pulo)', () => {
    const f = onda(8, 2, 0.1, 1);
    expect(valorNaFaixa(f, 0)).toBeCloseTo(valorNaFaixa(f, 1));
  });
});
