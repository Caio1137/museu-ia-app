/** Utilitários de desenho: funções puras que geram caminhos SVG e números determinísticos. */

/** Cor do contorno de nanquim usado em todos os personagens. */
export const NANQUIM = '#0A0B16';

/** Gerador pseudoaleatório com semente: o mesmo desenho sai igual em toda renderização. */
export function aleatorioComSemente(semente: number): () => number {
  let s = semente % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Caminho de uma engrenagem com `dentes` dentes. */
export function engrenagem(cx: number, cy: number, raio: number, dentes: number, profundidade = raio * 0.22): string {
  const pontos: string[] = [];
  const passo = (Math.PI * 2) / (dentes * 4);
  for (let i = 0; i < dentes * 4; i++) {
    const r = i % 4 < 2 ? raio : raio - profundidade;
    const a = i * passo;
    pontos.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${pontos.join(' L')} Z`;
}

/** Contorno irregular (bolha espinhosa) ao redor de um centro, usado no Ruído e em estática. */
export function contornoIrregular(cx: number, cy: number, raio: number, variacao: number, pontos: number, semente: number): string {
  const rnd = aleatorioComSemente(semente);
  const partes: string[] = [];
  for (let i = 0; i < pontos; i++) {
    const a = (i / pontos) * Math.PI * 2;
    const r = raio + (rnd() - 0.5) * 2 * variacao * (i % 2 === 0 ? 1 : 0.45);
    partes.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r * 0.92).toFixed(1)}`);
  }
  return `M${partes.join(' L')} Z`;
}

/** Lista de pontos espalhados numa área, para estrelas, poeira e luzes. */
export function pontosEspalhados(
  quantidade: number,
  semente: number,
  area: { x: number; y: number; largura: number; altura: number },
): { x: number; y: number; t: number }[] {
  const rnd = aleatorioComSemente(semente);
  return Array.from({ length: quantidade }, () => ({
    x: area.x + rnd() * area.largura,
    y: area.y + rnd() * area.altura,
    t: rnd(),
  }));
}
