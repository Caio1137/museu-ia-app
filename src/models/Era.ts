import { DesafioQuiz } from './DesafioQuiz';
import type { EraConteudo, Ficha, Periodo } from './tipos';

/**
 * Uma era (período histórico) do museu. Encapsula o conteúdo vindo do JSON e expõe
 * apenas leitura, além de operações de consulta sobre as fichas.
 */
export class Era {
  constructor(private readonly conteudo: EraConteudo) {}

  get id(): string {
    return this.conteudo.id;
  }

  get periodo(): Periodo {
    return this.conteudo.periodo;
  }

  get titulo(): string {
    return this.conteudo.titulo;
  }

  get anos(): string {
    return this.conteudo.anos;
  }

  get resumo(): string {
    return this.conteudo.resumo;
  }

  get fichas(): readonly Ficha[] {
    return this.conteudo.fichas;
  }

  get rotulo(): string {
    return `Era ${this.periodo}`;
  }

  fichasDoBrasil(): readonly Ficha[] {
    return this.conteudo.fichas.filter((f) => f.brasil);
  }

  buscarFicha(id: string): Ficha | undefined {
    return this.conteudo.fichas.find((f) => f.id === id);
  }

  criarDesafio(): DesafioQuiz {
    return new DesafioQuiz(this.conteudo.desafio, this.periodo);
  }
}
