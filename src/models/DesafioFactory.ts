import { DesafioOrdenacao } from './DesafioOrdenacao';
import { DesafioQuiz } from './DesafioQuiz';
import type { DefinicaoDesafio, Periodo } from './tipos';

/**
 * Fábrica de desafios: transforma a definição do JSON no objeto certo.
 * Para adicionar um minijogo novo (Perceptron, minimax), crie a subclasse de Desafio
 * e acrescente um caso aqui; as telas que usam `avaliar` não mudam.
 */
export function criarDesafio(definicao: DefinicaoDesafio, periodo: Periodo | null): DesafioQuiz | DesafioOrdenacao {
  switch (definicao.tipo) {
    case 'quiz':
      return new DesafioQuiz(definicao, periodo);
    case 'ordenacao':
      return new DesafioOrdenacao(definicao);
  }
}
