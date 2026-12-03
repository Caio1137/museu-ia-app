import {
  eraDesbloqueada,
  ESTADO_INICIAL,
  finalDesbloqueado,
  percentualMemoria,
  pontuacaoTotal,
  progressoReducer,
  type EstadoProgresso,
} from '../viewmodels/progressoReducer';

const resultado = (pontos: number) => ({ acertos: 2, total: 3, pontos, concluidaEm: '2026-12-03T10:00:00Z' });

describe('progressoReducer', () => {
  it('não altera o estado anterior (imutabilidade)', () => {
    const antes = ESTADO_INICIAL;
    const depois = progressoReducer(antes, { tipo: 'ABRIR_FICHA', fichaId: 'e1-boole' });
    expect(antes.fichasAbertas).toEqual([]);
    expect(depois.fichasAbertas).toEqual(['e1-boole']);
    expect(depois).not.toBe(antes);
  });

  it('não duplica ficha já aberta', () => {
    const uma = progressoReducer(ESTADO_INICIAL, { tipo: 'ABRIR_FICHA', fichaId: 'x' });
    expect(progressoReducer(uma, { tipo: 'ABRIR_FICHA', fichaId: 'x' })).toBe(uma);
  });

  it('libera as eras em ordem e guarda o melhor resultado', () => {
    let estado: EstadoProgresso = ESTADO_INICIAL;
    expect(eraDesbloqueada(estado, 1)).toBe(true);
    expect(eraDesbloqueada(estado, 2)).toBe(false);

    estado = progressoReducer(estado, { tipo: 'CONCLUIR_ERA', periodo: 1, resultado: resultado(200) });
    expect(eraDesbloqueada(estado, 2)).toBe(true);

    estado = progressoReducer(estado, { tipo: 'CONCLUIR_ERA', periodo: 1, resultado: resultado(100) });
    expect(estado.eras[1]?.pontos).toBe(200);
  });

  it('calcula memória e pontuação a partir das eras concluídas', () => {
    const estado = ([1, 2, 3, 4, 5] as const).reduce(
      (e, periodo) => progressoReducer(e, { tipo: 'CONCLUIR_ERA', periodo, resultado: resultado(100) }),
      ESTADO_INICIAL,
    );
    expect(finalDesbloqueado(estado)).toBe(true);
    expect(percentualMemoria(estado)).toBe(83);
    expect(pontuacaoTotal(estado)).toBe(500);

    const fim = progressoReducer(estado, { tipo: 'CONCLUIR_FINAL', resultado: resultado(75) });
    expect(percentualMemoria(fim)).toBe(100);
    expect(pontuacaoTotal(fim)).toBe(575);
  });

  it('reinicia com uma sessão nova', () => {
    const jogado = progressoReducer(ESTADO_INICIAL, { tipo: 'CONCLUIR_ERA', periodo: 1, resultado: resultado(300) });
    const novo = progressoReducer(jogado, { tipo: 'REINICIAR', sessaoId: 'nova' });
    expect(novo).toEqual({ ...ESTADO_INICIAL, sessaoId: 'nova' });
  });
});
