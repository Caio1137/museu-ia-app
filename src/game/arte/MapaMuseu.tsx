import { memo } from 'react';
import { Circle, Defs, G, Line, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { pontosEspalhados } from './formas';

export interface PontoMapa {
  readonly x: number;
  readonly y: number;
}

/** Posições das paradas no mapa (5 eras + Núcleo), em dois arranjos: deitado e em pé. */
export const LAYOUT_MAPA = {
  deitado: {
    largura: 1200,
    altura: 760,
    pontos: [
      { x: 140, y: 600 },
      { x: 360, y: 420 },
      { x: 590, y: 560 },
      { x: 800, y: 360 },
      { x: 1000, y: 530 },
      { x: 1040, y: 170 },
    ],
  },
  empe: {
    largura: 760,
    altura: 1240,
    pontos: [
      { x: 200, y: 1100 },
      { x: 560, y: 930 },
      { x: 210, y: 750 },
      { x: 550, y: 570 },
      { x: 210, y: 395 },
      { x: 520, y: 170 },
    ],
  },
} as const;

/** Curva suave passando por todos os pontos (Catmull-Rom convertida em Bézier). */
function curva(pontos: readonly PontoMapa[]): string {
  let d = `M${pontos[0].x} ${pontos[0].y}`;
  for (let i = 0; i < pontos.length - 1; i++) {
    const p0 = pontos[Math.max(i - 1, 0)];
    const p1 = pontos[i];
    const p2 = pontos[i + 1];
    const p3 = pontos[Math.min(i + 2, pontos.length - 1)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`;
  }
  return d;
}

/**
 * Planta do museu desenhada como um mapa antigo à luz de lanterna: grade de projeto,
 * salas, rosa dos ventos e o caminho que liga os portais. `concluidas` acende o trecho já percorrido.
 */
function MapaMuseuDesenho({ empe, concluidas }: { empe: boolean; concluidas: number }) {
  const layout = empe ? LAYOUT_MAPA.empe : LAYOUT_MAPA.deitado;
  const { largura, altura, pontos } = layout;
  const percorrido = pontos.slice(0, Math.min(concluidas + 1, pontos.length));
  const poeira = pontosEspalhados(70, 19, { x: 0, y: 0, largura, altura });
  const salas = pontosEspalhados(9, 23, { x: 40, y: 40, largura: largura - 200, altura: altura - 200 });
  return (
    <G>
      <Defs>
        <RadialGradient id="mapaLuz" cx="0.5" cy="0.5" r="0.7">
          <Stop offset="0" stopColor="#1B2547" />
          <Stop offset="1" stopColor="#070A16" />
        </RadialGradient>
      </Defs>
      <Rect width={largura} height={altura} fill="url(#mapaLuz)" />
      {Array.from({ length: Math.ceil(largura / 40) }, (_, i) => (
        <Line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2={altura} stroke="#2A3766" strokeWidth="1" opacity="0.35" />
      ))}
      {Array.from({ length: Math.ceil(altura / 40) }, (_, i) => (
        <Line key={`h${i}`} x1="0" y1={i * 40} x2={largura} y2={i * 40} stroke="#2A3766" strokeWidth="1" opacity="0.35" />
      ))}
      {salas.map((s, i) => (
        <Rect key={i} x={s.x} y={s.y} width={120 + s.t * 140} height={90 + s.t * 80} fill="none" stroke="#3A4A80" strokeWidth="2" strokeDasharray="10 6" opacity="0.5" />
      ))}
      {poeira.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={0.8 + p.t * 1.6} fill="#F0D59A" opacity={0.15 + p.t * 0.3} />
      ))}
      {/* rosa dos ventos */}
      <G transform={`translate(${largura - 90} ${altura - 90})`} opacity="0.7">
        <Circle r="46" fill="none" stroke="#C9A15B" strokeWidth="2" />
        <Path d="M0 -58 L9 0 L0 58 L-9 0 Z" fill="#C9A15B" />
        <Path d="M-58 0 L0 9 L58 0 L0 -9 Z" fill="#6B5530" />
        <SvgText y="-64" fontSize="18" fill="#C9A15B" textAnchor="middle" fontWeight="bold">
          N
        </SvgText>
      </G>
      {/* caminho: inteiro apagado, percorrido aceso */}
      <Path d={curva(pontos)} stroke="#3A4466" strokeWidth="10" fill="none" strokeLinecap="round" />
      <Path d={curva(pontos)} stroke="#6B7AA8" strokeWidth="3" fill="none" strokeDasharray="4 14" strokeLinecap="round" />
      {percorrido.length > 1 ? (
        <G>
          <Path d={curva(percorrido)} stroke="#F0D59A" strokeWidth="22" fill="none" strokeLinecap="round" opacity="0.18" />
          <Path d={curva(percorrido)} stroke="#F0D59A" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="14 10" />
        </G>
      ) : null}
    </G>
  );
}

/** Memorizado: o mapa só é redesenhado quando muda a orientação ou o número de eras concluídas. */
export const MapaMuseu = memo(MapaMuseuDesenho);
