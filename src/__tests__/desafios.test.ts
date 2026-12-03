/**
 * Testes das classes de desafio. Mostram o polimorfismo: a mesma chamada `avaliar`
 * se comporta de acordo com o tipo concreto do desafio.
 */
import { criarDesafio } from '../models/DesafioFactory';
import { DesafioOrdenacao } from '../models/DesafioOrdenacao';
import { DesafioQuiz } from '../models/DesafioQuiz';
import type { DefinicaoOrdenacao, DefinicaoQuiz } from '../models/tipos';

const quiz: DefinicaoQuiz = {
  id: 'teste-quiz',
  tipo: 'quiz',
  titulo: 'Quiz de teste',
  instrucoes: 'Responda',
  perguntas: [
    {
      id: 'p1',
      enunciado: 'Em que ano foi a Conferência de Dartmouth?',
      alternativas: ['1943', '1956', '1997'],
      correta: 1,
      dica: 'Anos 1950',
      explicacao: 'Foi em 1956.',
    },
  ],
};

const linhaDoTempo: DefinicaoOrdenacao = {
  id: 'teste-ordem',
  tipo: 'ordenacao',
  titulo: 'Ordene',
  instrucoes: 'Do mais antigo ao mais recente',
  itens: [
    { id: 'c', ano: 1997, titulo: 'Deep Blue' },
    { id: 'a', ano: 1943, titulo: 'Neurônio artificial' },
    { id: 'b', ano: 1956, titulo: 'Dartmouth' },
  ],
};

describe('DesafioQuiz', () => {
  const desafio = new DesafioQuiz(quiz, 2);

  it('reconhece a alternativa correta e aplica o desconto da dica', () => {
    expect(desafio.avaliar({ perguntaId: 'p1', alternativa: 1 }, 0)).toMatchObject({ acertou: true, pontos: 100 });
    expect(desafio.avaliar({ perguntaId: 'p1', alternativa: 1 }, 1)).toMatchObject({ acertou: true, pontos: 75 });
  });

  it('marca erro e devolve a explicação educativa', () => {
    const resultado = desafio.avaliar({ perguntaId: 'p1', alternativa: 0 }, 0);
    expect(resultado.acertou).toBe(false);
    expect(resultado.pontos).toBe(0);
    expect(resultado.explicacao).toBe('Foi em 1956.');
  });

  it('gera o nome de tela usado no analytics', () => {
    expect(desafio.telaAnalytics()).toBe('ERA_2_QUIZ');
  });
});

describe('DesafioOrdenacao', () => {
  const desafio = new DesafioOrdenacao(linhaDoTempo);

  it('dá pontuação total quando a ordem está certa', () => {
    expect(desafio.avaliar(['a', 'b', 'c'], 0)).toMatchObject({ acertou: true, acertos: 3, pontos: 100 });
  });

  it('dá pontuação parcial pelas cartas no lugar certo', () => {
    expect(desafio.avaliar(['a', 'c', 'b'], 0)).toMatchObject({ acertou: false, acertos: 1, pontos: 33 });
  });

  it('nunca entrega as cartas já ordenadas', () => {
    for (let semente = 0; semente < 50; semente++) {
      const ids = desafio.cartasEmbaralhadas(semente).map((c) => c.id);
      expect(ids).not.toEqual(['a', 'b', 'c']);
    }
  });

  it('sobrescreve a pontuação máxima da classe base', () => {
    expect(desafio.pontuacaoMaxima()).toBe(100);
    expect(new DesafioQuiz(quiz, 1).pontuacaoMaxima()).toBe(100);
  });
});

describe('criarDesafio (fábrica)', () => {
  it('cria a subclasse certa a partir da definição', () => {
    expect(criarDesafio(quiz, 1)).toBeInstanceOf(DesafioQuiz);
    expect(criarDesafio(linhaDoTempo, null)).toBeInstanceOf(DesafioOrdenacao);
  });
});
