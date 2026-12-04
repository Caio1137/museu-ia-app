export type Propriedade = 'opacity' | 'translateX' | 'translateY' | 'rotate' | 'scale' | 'scaleX' | 'scaleY';

// descrição das animações em trilhas de 0 a 1 e conversão para quadros-chave
export interface Faixa {
  readonly inputRange: readonly number[];
  readonly outputRange: readonly number[];
}

export type Trilhas = Readonly<Partial<Record<Propriedade, Faixa>>>;

export type Curva = 'linear' | 'suave' | 'saida' | 'entrada';

export const CURVA_CSS: Readonly<Record<Curva, string>> = {
  linear: 'linear',
  suave: 'cubic-bezier(0.37, 0, 0.63, 1)',
  saida: 'cubic-bezier(0.33, 1, 0.68, 1)',
  entrada: 'cubic-bezier(0.32, 0, 0.67, 0)',
};

export function valorNaFaixa(faixa: Faixa, x: number): number {
  const { inputRange: e, outputRange: s } = faixa;
  if (x <= e[0]) return s[0];
  for (let i = 1; i < e.length; i++) {
    if (x <= e[i]) {
      const largura = e[i] - e[i - 1];
      return largura <= 0 ? s[i] : s[i - 1] + ((s[i] - s[i - 1]) * (x - e[i - 1])) / largura;
    }
  }
  return s[s.length - 1];
}

const arredondar = (v: number) => Math.round(v * 1000) / 1000;

export function quadrosChave(trilhas: Trilhas, curva: Curva = 'linear'): Keyframe[] {
  const faixas = Object.values(trilhas).filter((f): f is Faixa => !!f);
  const pontos = [...new Set(faixas.flatMap((f) => f.inputRange))].filter((x) => x >= 0 && x <= 1).sort((a, b) => a - b);
  if (pontos[0] !== 0) pontos.unshift(0);
  if (pontos[pontos.length - 1] !== 1) pontos.push(1);
  return pontos.map((x) => ({ offset: x, easing: CURVA_CSS[curva], ...propriedadesEm(trilhas, x) }));
}

export function propriedadesEm(trilhas: Trilhas, x: number): Keyframe {
  const em = (p: Propriedade, padrao: number) => (trilhas[p] ? valorNaFaixa(trilhas[p], x) : padrao);
  const quadro: Keyframe = {};
  if (trilhas.opacity) quadro.opacity = arredondar(em('opacity', 1));
  if (trilhas.translateX || trilhas.translateY) quadro.translate = `${arredondar(em('translateX', 0))}px ${arredondar(em('translateY', 0))}px`;
  if (trilhas.rotate) quadro.rotate = `${arredondar(em('rotate', 0))}deg`;
  if (trilhas.scale || trilhas.scaleX || trilhas.scaleY) {
    const s = em('scale', 1);
    quadro.scale = `${arredondar(s * em('scaleX', 1))} ${arredondar(s * em('scaleY', 1))}`;
  }
  return quadro;
}

export function quadrosAmostrados(trilhas: Trilhas, progressoNoTempo: (u: number) => number, duracao: number): Keyframe[] {
  const passos = Math.max(2, Math.ceil(duracao / 25));
  return Array.from({ length: passos + 1 }, (_, k) => ({ offset: k / passos, ...propriedadesEm(trilhas, progressoNoTempo(k / passos)) }));
}

export function piscada(fase: number, duracao: number, min = 0.15, max = 1): Faixa {
  const a = 0.002 + (fase % 1) * 0.994;
  const b = 0.002 + ((fase + duracao) % 1) * 0.994;
  if (a < b) return { inputRange: [0, a, a + 0.001, b, b + 0.001, 1], outputRange: [min, min, max, max, min, min] };
  return { inputRange: [0, b, b + 0.001, a, a + 0.001, 1], outputRange: [max, max, min, min, max, max] };
}

export function onda(amplitude: number, voltas = 1, fase = 0, base = 0): Faixa {
  const inputRange = Array.from({ length: 25 }, (_, i) => i / 24);
  return { inputRange, outputRange: inputRange.map((x) => base + amplitude * Math.sin(2 * Math.PI * (x * voltas + fase))) };
}

export function reta(de: number, ate: number): Faixa {
  return { inputRange: [0, 1], outputRange: [de, ate] };
}
