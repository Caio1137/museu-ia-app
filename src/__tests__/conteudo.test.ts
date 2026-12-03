/**
 * Garante que o conteúdo real do museu (eras.json e eras.en.json) está válido e coerente.
 * Rode `npm test` depois de editar o conteúdo: se algo quebrar, o teste aponta onde.
 */
import { GUARDIAO_DA_ERA, HISTORIAS } from '../data/historia';
import dadosEn from '../data/eras.en.json';
import dadosPt from '../data/eras.json';
import { validarConteudo } from '../data/validarConteudo';
import { PONTOS_DE_MEMORIA } from '../game/arte/CenasEras';
import { PERIODOS } from '../models/tipos';

describe('conteúdo do museu', () => {
  const pt = validarConteudo(dadosPt);
  const en = validarConteudo(dadosEn);

  it('tem as cinco eras em ordem cronológica', () => {
    expect(pt.eras.map((e) => e.periodo)).toEqual([1, 2, 3, 4, 5]);
  });

  it('tem pelo menos uma ficha e uma pergunta brasileira em cada era (requisito 3.3.4)', () => {
    pt.eras.forEach((era) => {
      expect(era.fichas.some((f) => f.brasil)).toBe(true);
      expect(era.desafio.perguntas.some((p) => p.brasil)).toBe(true);
    });
  });

  it('tem fonte em todas as fichas (requisito 3.1.4)', () => {
    pt.eras.flatMap((e) => e.fichas).forEach((f) => expect(f.fonte.titulo.length).toBeGreaterThan(10));
  });

  it('não deixa a resposta certa sempre na mesma posição', () => {
    const posicoes = new Set(pt.eras.flatMap((e) => e.desafio.perguntas.map((p) => p.correta)));
    expect(posicoes.size).toBeGreaterThan(2);
  });

  it('recusa conteúdo com resposta correta inexistente', () => {
    const quebrado = JSON.parse(JSON.stringify(dadosPt));
    quebrado.eras[0].desafio.perguntas[0].correta = 9;
    expect(() => validarConteudo(quebrado)).toThrow(/correta/);
  });

  it('tem a versão em inglês equivalente: mesmos ids, respostas certas, fontes e marcos', () => {
    pt.eras.forEach((era, i) => {
      const outra = en.eras[i];
      expect(outra.fichas.map((f) => [f.id, f.brasil, f.fonte.url])).toEqual(era.fichas.map((f) => [f.id, f.brasil, f.fonte.url]));
      expect(outra.desafio.perguntas.map((p) => [p.id, p.correta, p.alternativas.length])).toEqual(
        era.desafio.perguntas.map((p) => [p.id, p.correta, p.alternativas.length]),
      );
    });
    expect(en.final.itens.map((i) => [i.id, i.ano])).toEqual(pt.final.itens.map((i) => [i.id, i.ano]));
  });

  it('posiciona todas as fichas no cenário da sua era', () => {
    pt.eras.flatMap((e) => e.fichas).forEach((f) => expect(PONTOS_DE_MEMORIA[f.id]).toBeDefined());
  });
});

describe('roteiro da história', () => {
  it('tem prólogo, falas de todas as eras, Núcleo e epílogo nos dois idiomas', () => {
    for (const historia of Object.values(HISTORIAS)) {
      expect(historia.prologo.length).toBeGreaterThan(0);
      expect(historia.epilogo.length).toBeGreaterThan(0);
      PERIODOS.forEach((p) => {
        const era = historia.eras[p];
        expect(era.guardiao).toBe(GUARDIAO_DA_ERA[p]);
        expect(era.chegada.length).toBeGreaterThan(0);
        expect(era.vozIAra.length).toBeGreaterThan(0);
      });
      expect(historia.nucleo.chegada.length).toBeGreaterThan(0);
    }
  });

  it('tem o mesmo número de falas em português e em inglês', () => {
    const contar = (h: (typeof HISTORIAS)['pt']) =>
      [h.prologo.flatMap((x) => x.linhas), h.epilogo.flatMap((x) => x.linhas), ...PERIODOS.flatMap((p) => [h.eras[p].chegada, h.eras[p].pronto])].map(
        (l) => l.length,
      );
    expect(contar(HISTORIAS.en)).toEqual(contar(HISTORIAS.pt));
  });
});
