import { caixaNaTela, enquadrar, enquadrarPanorama, FOCO_SALA, naTela } from '../game/componentes/Camera';

/** O foco da sala (objetos e personagens) precisa caber inteiro entre o HUD e o painel de baixo. */
function focoCabe(largura: number, altura: number, topo: number, base: number) {
  const camera = enquadrar(largura, altura, { topo, base });
  const cantoSuperior = naTela(camera, FOCO_SALA.x, FOCO_SALA.y);
  const cantoInferior = naTela(camera, FOCO_SALA.x + FOCO_SALA.largura, FOCO_SALA.y + FOCO_SALA.altura);
  return { camera, cantoSuperior, cantoInferior };
}

describe('câmera das salas', () => {
  it('num monitor largo, o foco cabe entre o HUD e o painel e fica centralizado na horizontal', () => {
    const { cantoSuperior, cantoInferior } = focoCabe(1920, 880, 60, 150);
    expect(cantoSuperior.top).toBeGreaterThanOrEqual(60 - 0.5);
    expect(cantoInferior.top).toBeLessThanOrEqual(880 - 150 + 0.5);
    expect(cantoSuperior.left + cantoInferior.left).toBeCloseTo(1920, 0);
  });

  it('o viewBox tem a mesma proporção da tela, então o desenho não distorce', () => {
    const { camera } = focoCabe(1366, 700, 60, 150);
    const [, , w, h] = camera.viewBox.split(' ').map(Number);
    expect(w / h).toBeCloseTo(1366 / 700, 5);
  });

  it('converte áreas do desenho em retângulos na tela', () => {
    const camera = enquadrar(1200, 900, { foco: { x: 0, y: 0, largura: 1200, altura: 900 } });
    expect(camera.escala).toBe(1);
    expect(caixaNaTela(camera, 100, 200, 50, 40)).toEqual({ position: 'absolute', left: 100, top: 200, width: 50, height: 40 });
  });

  it('no celular em pé, o panorama fica mais largo que a tela e respeita o zoom máximo', () => {
    const { camera, largura } = enquadrarPanorama(390, 844, { topo: 60, base: 184, zoomMaximo: 1.55 });
    expect(largura).toBeGreaterThan(390);
    expect(camera.escala).toBeLessThanOrEqual((390 * 1.55) / FOCO_SALA.largura + 1e-9);
  });
});
