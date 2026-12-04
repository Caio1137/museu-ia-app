import { DesafioOrdenacao } from './DesafioOrdenacao';
import { DesafioQuiz } from './DesafioQuiz';
import type { DefinicaoDesafio, Periodo } from './tipos';

// cria o tipo certo de desafio a partir da definição do JSON
export function criarDesafio(definicao: DefinicaoDesafio, periodo: Periodo | null): DesafioQuiz | DesafioOrdenacao {
  switch (definicao.tipo) {
    case 'quiz':
      return new DesafioQuiz(definicao, periodo);
    case 'ordenacao':
      return new DesafioOrdenacao(definicao);
  }
}
