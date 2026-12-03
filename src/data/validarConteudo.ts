import type {
  ConteudoMuseu,
  DefinicaoOrdenacao,
  DefinicaoQuiz,
  EraConteudo,
  Ficha,
  Periodo,
} from '../models/tipos';

/**
 * Confere o eras.json quando o app abre. Se alguém do grupo editar o conteúdo e quebrar
 * o formato (pergunta sem resposta certa, id repetido, era fora de ordem), o erro aparece
 * com uma mensagem clara em vez de um bug escondido no meio do jogo.
 */
export function validarConteudo(dados: unknown): ConteudoMuseu {
  const raiz = objeto(dados, 'conteúdo');
  const eras = lista(raiz.eras, 'eras').map((e, i) => validarEra(e, `eras[${i}]`));

  eras.forEach((era, i) => {
    if (era.periodo !== i + 1) {
      throw new Error(`eras[${i}]: esperado período ${i + 1}, encontrado ${era.periodo}`);
    }
  });

  const final = validarOrdenacao(raiz.final, 'final');
  const ids = [
    ...eras.flatMap((e) => [e.id, e.desafio.id, ...e.fichas.map((f) => f.id), ...e.desafio.perguntas.map((p) => p.id)]),
    final.id,
    ...final.itens.map((i) => i.id),
  ];
  const repetido = ids.find((id, i) => ids.indexOf(id) !== i);
  if (repetido) {
    throw new Error(`id repetido no conteúdo: ${repetido}`);
  }

  return { versao: numero(raiz.versao, 'versao'), eras, final };
}

function validarEra(dados: unknown, caminho: string): EraConteudo {
  const e = objeto(dados, caminho);
  const periodo = numero(e.periodo, `${caminho}.periodo`);
  if (![1, 2, 3, 4, 5].includes(periodo)) {
    throw new Error(`${caminho}.periodo deve estar entre 1 e 5`);
  }
  return {
    id: texto(e.id, `${caminho}.id`),
    periodo: periodo as Periodo,
    titulo: texto(e.titulo, `${caminho}.titulo`),
    anos: texto(e.anos, `${caminho}.anos`),
    resumo: texto(e.resumo, `${caminho}.resumo`),
    fichas: lista(e.fichas, `${caminho}.fichas`).map((f, i) => validarFicha(f, `${caminho}.fichas[${i}]`)),
    desafio: validarQuiz(e.desafio, `${caminho}.desafio`),
  };
}

function validarFicha(dados: unknown, caminho: string): Ficha {
  const f = objeto(dados, caminho);
  const fonte = objeto(f.fonte, `${caminho}.fonte`);
  const eixosValidos = ['IA', 'HARDWARE', 'SOFTWARE', 'SEGURANCA'] as const;
  const eixos = lista(f.eixos, `${caminho}.eixos`).map((x, i) => {
    const eixo = eixosValidos.find((v) => v === x);
    if (!eixo) {
      throw new Error(`${caminho}.eixos[${i}] inválido: ${String(x)}`);
    }
    return eixo;
  });
  return {
    id: texto(f.id, `${caminho}.id`),
    ano: texto(f.ano, `${caminho}.ano`),
    titulo: texto(f.titulo, `${caminho}.titulo`),
    texto: texto(f.texto, `${caminho}.texto`),
    brasil: f.brasil === true,
    eixos,
    fonte: {
      titulo: texto(fonte.titulo, `${caminho}.fonte.titulo`),
      url: typeof fonte.url === 'string' ? fonte.url : undefined,
    },
  };
}

function validarQuiz(dados: unknown, caminho: string): DefinicaoQuiz {
  const d = objeto(dados, caminho);
  if (d.tipo !== 'quiz') {
    throw new Error(`${caminho}.tipo deve ser "quiz"`);
  }
  const perguntas = lista(d.perguntas, `${caminho}.perguntas`).map((p, i) => {
    const c = `${caminho}.perguntas[${i}]`;
    const q = objeto(p, c);
    const alternativas = lista(q.alternativas, `${c}.alternativas`).map((a, j) => texto(a, `${c}.alternativas[${j}]`));
    const correta = numero(q.correta, `${c}.correta`);
    if (alternativas.length < 2 || correta < 0 || correta >= alternativas.length) {
      throw new Error(`${c}: precisa de 2 ou mais alternativas e "correta" deve apontar para uma delas`);
    }
    return {
      id: texto(q.id, `${c}.id`),
      enunciado: texto(q.enunciado, `${c}.enunciado`),
      alternativas,
      correta,
      dica: texto(q.dica, `${c}.dica`),
      explicacao: texto(q.explicacao, `${c}.explicacao`),
      brasil: q.brasil === true,
    };
  });
  return {
    id: texto(d.id, `${caminho}.id`),
    tipo: 'quiz',
    titulo: texto(d.titulo, `${caminho}.titulo`),
    instrucoes: texto(d.instrucoes, `${caminho}.instrucoes`),
    perguntas,
  };
}

function validarOrdenacao(dados: unknown, caminho: string): DefinicaoOrdenacao {
  const d = objeto(dados, caminho);
  if (d.tipo !== 'ordenacao') {
    throw new Error(`${caminho}.tipo deve ser "ordenacao"`);
  }
  const itens = lista(d.itens, `${caminho}.itens`).map((x, i) => {
    const item = objeto(x, `${caminho}.itens[${i}]`);
    return {
      id: texto(item.id, `${caminho}.itens[${i}].id`),
      ano: numero(item.ano, `${caminho}.itens[${i}].ano`),
      titulo: texto(item.titulo, `${caminho}.itens[${i}].titulo`),
      brasil: item.brasil === true,
    };
  });
  if (new Set(itens.map((i) => i.ano)).size !== itens.length) {
    throw new Error(`${caminho}.itens: anos repetidos deixam a ordem ambígua`);
  }
  return {
    id: texto(d.id, `${caminho}.id`),
    tipo: 'ordenacao',
    titulo: texto(d.titulo, `${caminho}.titulo`),
    instrucoes: texto(d.instrucoes, `${caminho}.instrucoes`),
    itens,
  };
}

function objeto(valor: unknown, caminho: string): Record<string, unknown> {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) {
    throw new Error(`${caminho} deve ser um objeto`);
  }
  return valor as Record<string, unknown>;
}

function lista(valor: unknown, caminho: string): unknown[] {
  if (!Array.isArray(valor) || valor.length === 0) {
    throw new Error(`${caminho} deve ser uma lista com ao menos um item`);
  }
  return valor;
}

function texto(valor: unknown, caminho: string): string {
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new Error(`${caminho} deve ser um texto não vazio`);
  }
  return valor;
}

function numero(valor: unknown, caminho: string): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw new Error(`${caminho} deve ser um número`);
  }
  return valor;
}
