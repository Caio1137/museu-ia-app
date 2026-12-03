import type { Idioma } from '../i18n/textos';
import { DesafioOrdenacao } from '../models/DesafioOrdenacao';
import { Era } from '../models/Era';
import type { ConteudoMuseu, Ficha, Periodo } from '../models/tipos';
import dadosEn from './eras.en.json';
import dadosPt from './eras.json';
import { validarConteudo } from './validarConteudo';

/** Conteúdo do museu em cada idioma, validado uma única vez quando o app carrega. */
const CONTEUDOS: Readonly<Record<Idioma, ConteudoMuseu>> = {
  pt: validarConteudo(dadosPt),
  en: validarConteudo(dadosEn),
};

const ERAS_POR_IDIOMA: Readonly<Record<Idioma, readonly Era[]>> = {
  pt: CONTEUDOS.pt.eras.map((c) => new Era(c)),
  en: CONTEUDOS.en.eras.map((c) => new Era(c)),
};

export function conteudoDo(idioma: Idioma): ConteudoMuseu {
  return CONTEUDOS[idioma];
}

export function erasDo(idioma: Idioma): readonly Era[] {
  return ERAS_POR_IDIOMA[idioma];
}

export function buscarEra(periodo: Periodo, idioma: Idioma = 'pt'): Era {
  const era = ERAS_POR_IDIOMA[idioma].find((e) => e.periodo === periodo);
  if (!era) {
    throw new Error(`Era ${periodo} não existe no conteúdo`);
  }
  return era;
}

export function criarDesafioFinal(idioma: Idioma = 'pt'): DesafioOrdenacao {
  return new DesafioOrdenacao(CONTEUDOS[idioma].final);
}

/** Todas as fichas com a era de origem, para o arquivo de memórias e os créditos. */
export function todasAsFichas(idioma: Idioma): readonly { era: Era; ficha: Ficha }[] {
  return ERAS_POR_IDIOMA[idioma].flatMap((era) => era.fichas.map((ficha) => ({ era, ficha })));
}

export const TOTAL_FICHAS = CONTEUDOS.pt.eras.reduce((soma, e) => soma + e.fichas.length, 0);
