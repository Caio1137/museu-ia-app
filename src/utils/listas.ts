/** Funções puras de apoio para listas. */

/** Devolve uma cópia da lista com o item da posição `de` trocado com o da posição `para`. */
export function moverItem<T>(itens: readonly T[], de: number, para: number): readonly T[] {
  if (de === para || de < 0 || para < 0 || de >= itens.length || para >= itens.length) {
    return itens;
  }
  const copia = [...itens];
  [copia[de], copia[para]] = [copia[para], copia[de]];
  return copia;
}

/** Transforma um texto (como o id da sessão) num número, para servir de semente. */
export function sementeDeTexto(texto: string): number {
  let hash = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
