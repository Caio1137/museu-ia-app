import type { Idioma } from '../i18n/textos';
import { DesafioOrdenacao } from '../models/DesafioOrdenacao';
import { Era } from '../models/Era';
import type { ConteudoMuseu, Periodo } from '../models/tipos';
import dadosEn from './eras.en.json';
import dadosPt from './eras.json';
import { validarConteudo } from './validarConteudo';

const CONTEUDOS: Readonly<Record<Idioma, ConteudoMuseu>> = {
  pt: validarConteudo(dadosPt),
  en: validarConteudo(dadosEn),
};

const ERAS_POR_IDIOMA: Readonly<Record<Idioma, readonly Era[]>> = {
  pt: CONTEUDOS.pt.eras.map((c) => new Era(c)),
  en: CONTEUDOS.en.eras.map((c) => new Era(c)),
};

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

export const TOTAL_FICHAS = CONTEUDOS.pt.eras.reduce((soma, e) => soma + e.fichas.length, 0);
