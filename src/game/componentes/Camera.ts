/**
 * Câmera dos cenários: decide que pedaço do desenho aparece na tela.
 * O "foco" (a parte importante da sala, com os objetos e os personagens) sempre cabe inteiro
 * entre o HUD de cima e o painel de baixo; o resto do desenho preenche as sobras até as bordas.
 */
export interface Camera {
  /** Pixels por unidade do desenho. */
  readonly escala: number;
  /** Canto superior esquerdo visível, em coordenadas do desenho. */
  readonly vx: number;
  readonly vy: number;
  /** Tamanho da área desenhada, em pixels. */
  readonly largura: number;
  readonly altura: number;
  readonly viewBox: string;
}

export interface Foco {
  readonly x: number;
  readonly y: number;
  readonly largura: number;
  readonly altura: number;
}

/** Foco padrão das salas: o palco de 1200 x 900, sem o alto da parede. */
export const FOCO_SALA: Foco = { x: 0, y: 90, largura: 1200, altura: 810 };

export function enquadrar(largura: number, altura: number, { foco = FOCO_SALA, topo = 0, base = 0, escalaMaxima = Infinity } = {}): Camera {
  const areaAltura = Math.max(1, altura - topo - base);
  const escala = Math.min(largura / foco.largura, areaAltura / foco.altura, escalaMaxima);
  const centroX = foco.x + foco.largura / 2;
  const centroY = foco.y + foco.altura / 2;
  const vx = centroX - largura / 2 / escala;
  const vy = centroY - (topo + areaAltura / 2) / escala;
  return { escala, vx, vy, largura, altura, viewBox: `${vx} ${vy} ${largura / escala} ${altura / escala}` };
}

/**
 * Versão panorâmica para telas estreitas (celular em pé): a sala fica maior que a tela
 * e o jogador arrasta para os lados. Devolve a câmera e a largura total do panorama.
 */
export function enquadrarPanorama(larguraTela: number, altura: number, { foco = FOCO_SALA, topo = 0, base = 0, zoomMaximo = 2.3 } = {}) {
  const areaAltura = Math.max(1, altura - topo - base);
  const escala = Math.min(areaAltura / foco.altura, (larguraTela * zoomMaximo) / foco.largura);
  const largura = Math.max(larguraTela, foco.largura * escala + 48);
  return { camera: enquadrar(largura, altura, { foco, topo, base, escalaMaxima: escala }), largura };
}

/** Posição na tela (px) de um ponto do desenho. */
export function naTela(camera: Camera, x: number, y: number): { left: number; top: number } {
  return { left: (x - camera.vx) * camera.escala, top: (y - camera.vy) * camera.escala };
}

/** Retângulo na tela (px) de uma área do desenho. */
export function caixaNaTela(camera: Camera, x: number, y: number, largura: number, altura: number) {
  return { position: 'absolute' as const, ...naTela(camera, x, y), width: largura * camera.escala, height: altura * camera.escala };
}
