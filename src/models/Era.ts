import { DesafioQuiz } from './DesafioQuiz';
import type { EraConteudo, Ficha, Periodo } from './tipos';

// uma era do museu, montada a partir do JSON de conteúdo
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
