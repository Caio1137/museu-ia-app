/**
 * Embaralha uma lista de forma determinística a partir de uma semente (Fisher-Yates).
 * Função pura: devolve uma cópia nova e não altera a lista original.
 */
export function embaralhar<T>(itens: readonly T[], semente: number): T[] {
  const copia = [...itens];
  const aleatorio = geradorComSemente(semente);
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Gerador pseudoaleatório simples (mulberry32): mesma semente, mesma sequência. */
function geradorComSemente(semente: number): () => number {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
