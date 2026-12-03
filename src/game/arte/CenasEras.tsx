import { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, Polyline, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { memo, type ReactElement } from 'react';
import type { Periodo } from '../../models/tipos';
import { aleatorioComSemente, pontosEspalhados } from './formas';

/**
 * Cenários das cinco eras. O centro da sala ocupa o palco de 1200 x 900 (onde ficam os objetos
 * com memórias); paredes, teto e chão continuam para os lados, para cima e para baixo, então a
 * sala preenche qualquer tela, de celular em pé a monitor largo. As peças que se mexem
 * (engrenagens, pêndulo, rolos de fita, luzes) ficam em VidaEras.tsx, nas posições de ANCORAS.
 */

/** Limites do desenho estendido. */
const X0 = -1900;
const X1 = 3100;
const Y0 = -1100;
const Y1 = 2000;

/** Posição de cada ficha no cenário (coordenadas do palco 1200 x 900). */
export const PONTOS_DE_MEMORIA: Readonly<Record<string, { x: number; y: number }>> = {
  'e1-lovelace': { x: 600, y: 215 },
  'e1-boole': { x: 990, y: 300 },
  'e1-turing36': { x: 590, y: 455 },
  'e1-mcculloch': { x: 850, y: 612 },
  'e1-brasil-cartoes': { x: 175, y: 660 },
  'e2-turing50': { x: 300, y: 610 },
  'e2-dartmouth': { x: 200, y: 250 },
  'e2-perceptron': { x: 200, y: 400 },
  'e2-eliza': { x: 820, y: 600 },
  'e2-brasil-zezinho': { x: 1040, y: 320 },
  'e2-brasil-newton': { x: 560, y: 655 },
  'e3-especialistas': { x: 1010, y: 280 },
  'e3-invernos': { x: 190, y: 250 },
  'e3-prolog': { x: 360, y: 585 },
  'e3-backprop': { x: 820, y: 585 },
  'e3-brasil-patinho': { x: 610, y: 340 },
  'e3-brasil-lei': { x: 1010, y: 500 },
  'e4-deepblue': { x: 230, y: 550 },
  'e4-dados': { x: 600, y: 410 },
  'e4-captcha': { x: 790, y: 370 },
  'e4-stanley': { x: 950, y: 230 },
  'e4-brasil-nilc': { x: 430, y: 640 },
  'e4-brasil-urna': { x: 1050, y: 520 },
  'e5-alexnet': { x: 600, y: 590 },
  'e5-alphago': { x: 330, y: 430 },
  'e5-transformer': { x: 860, y: 400 },
  'e5-ciencia': { x: 230, y: 230 },
  'e5-brasil-lgpd': { x: 1000, y: 565 },
  'e5-brasil-estrategia': { x: 700, y: 200 },
};

/** Nós do diagrama de rede da era 4 (também usados para animar os pulsos). */
export const NOS_REDE = pontosEspalhados(16, 41, { x: 360, y: 60, largura: 480, altura: 150 });

/** Onde ficam as peças animadas de cada cenário (lidas por VidaEras.tsx). */
export const ANCORAS = {
  era1: {
    engrenagens: [
      { x: 735, y: 420, raio: 42, dentes: 12, cor: '#B88A3E', voltas: 1 },
      { x: 702, y: 476, raio: 26, dentes: 9, cor: '#C99B4A', voltas: -2 },
    ],
    relogio: { x: -180, y: 285 },
    pendulo: { x: -180, y: 372, comprimento: 150 },
    chamas: [
      { x: 1100, y: 572, tamanho: 120 },
      { x: -990, y: 352, tamanho: 70 },
      { x: -710, y: 352, tamanho: 70 },
      { x: 1866, y: 520, tamanho: 80 },
    ],
    lampioes: [
      { x: -420, y: 222, tamanho: 220 },
      { x: 1700, y: 212, tamanho: 220 },
    ],
    lareira: { x: -850, y: 590, tamanho: 320 },
    janelas: [
      { x: 98, y: 226, largura: 264, altura: 236 },
      { x: 1968, y: 160, largura: 224, altura: 350 },
    ],
  },
  era2: {
    rolos: [
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => [0, 1].map((r) => ({ x: 390 + i * 155 + 40 + r * 60, y: 210 }))),
    ],
    relogio: { x: -200, y: 200 },
    osciloscopio: { x: 756, y: 558, largura: 100, altura: 70 },
    vapor: { x: -800, y: 520 },
  },
  era3: {
    janelas: [
      { x: 77, y: 117, largura: 236, altura: 276 },
      { x: -553, y: 127, largura: 246, altura: 266 },
    ],
    rolos: [
      { x: -900, y: 300 },
      { x: -810, y: 300 },
    ],
    cursores: [
      { x: 360, y: 590 },
      { x: 820, y: 590 },
      { x: 1740, y: 560 },
    ],
    painel: { x: 450, y: 262, passoX: 28, passoY: 62 },
  },
  era4: {
    modem: { x: 778, y: 605, passo: 20 },
    carregando: { x: 510, y: 460, largura: 150 },
    lava: { x: -105, y: 470 },
    tv: { x: 1600, y: 420, largura: 200, altura: 120 },
  },
  era5: {
    gpu: { x: 600, y: 560 },
  },
} as const;

// ---------------------------------------------------------------- peças comuns

/** Parede infinita com degradê vertical entre y0 e y1. */
function Fundo({ id, de, ate, y0 = 0, y1 = 640 }: { id: string; de: string; ate: string; y0?: number; y1?: number }) {
  return (
    <G>
      <Defs>
        <LinearGradient id={id} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={de} />
          <Stop offset="1" stopColor={ate} />
        </LinearGradient>
      </Defs>
      <Rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill={`url(#${id})`} />
    </G>
  );
}

/** Chão em perspectiva que continua até as bordas da tela. */
function Piso({ id, de, ate, linhas, opacidade = 0.35 }: { id: string; de: string; ate: string; linhas: string; opacidade?: number }) {
  const fuga = { x: 600, y: 539 };
  const xEm = (x0: number, y: number) => fuga.x + ((x0 - fuga.x) * (y - fuga.y)) / (900 - fuga.y);
  return (
    <G>
      <Defs>
        <LinearGradient id={id} x1="0" y1="640" x2="0" y2="1250" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={de} />
          <Stop offset="1" stopColor={ate} />
        </LinearGradient>
      </Defs>
      <Rect x={X0} y="640" width={X1 - X0} height={Y1 - 640} fill={`url(#${id})`} />
      {Array.from({ length: 45 }, (_, i) => {
        const x0 = -2700 + i * 150;
        return <Line key={i} x1={xEm(x0, 640)} y1="640" x2={xEm(x0, Y1)} y2={Y1} stroke={linhas} strokeWidth="3" opacity={opacidade} />;
      })}
      {[700, 780, 900, 1060, 1300, 1650].map((y) => (
        <Line key={y} x1={X0} y1={y} x2={X1} y2={y} stroke={linhas} strokeWidth="2" opacity={opacidade * 0.7} />
      ))}
    </G>
  );
}

/** Luz que cai de uma luminária (cone), usada no laboratório e no teto dos anos 70. */
function Cone({ x, topo, base, largura, id }: { x: number; topo: number; base: number; largura: number; id: string }) {
  return <Polygon points={`${x - 30},${topo} ${x + 30},${topo} ${x + largura},${base} ${x - largura},${base}`} fill={`url(#${id})`} />;
}

function Estante({ x, y, largura, altura, prateleiras, semente, cores: paleta }: { x: number; y: number; largura: number; altura: number; prateleiras: number; semente: number; cores: readonly string[] }) {
  const rnd = aleatorioComSemente(semente);
  const passo = altura / prateleiras;
  return (
    <G>
      <Rect x={x} y={y} width={largura} height={altura} fill="#2A1A0F" stroke="#140C06" strokeWidth="8" />
      {Array.from({ length: prateleiras }, (_, k) => {
        const base = y + (k + 1) * passo;
        const livros: ReactElement[] = [];
        let lx = x + 12;
        while (lx < x + largura - 24) {
          const w = 14 + rnd() * 18;
          const h = passo * (0.55 + rnd() * 0.3);
          livros.push(<Rect key={lx} x={lx} y={base - h - 6} width={w} height={h} fill={paleta[Math.floor(rnd() * paleta.length)]} stroke="#140C06" strokeWidth="2" />);
          lx += w + 3;
        }
        return (
          <G key={k}>
            {livros}
            <Rect x={x} y={base - 6} width={largura} height="10" fill="#140C06" />
          </G>
        );
      })}
    </G>
  );
}

// ---------------------------------------------------------------- Era 1

/** Era 1: gabinete vitoriano com a Máquina Analítica, relógio de pêndulo, lareira e noite de chuva. */
export function CenaEra1() {
  const coresLivros = ['#6B2D2D', '#2D4A6B', '#6B5A2D', '#2D6B4A', '#4A2D6B', '#7A4A20', '#3B3B3B'];
  return (
    <G>
      <Defs>
        <LinearGradient id="ceu1" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0B1430" />
          <Stop offset="1" stopColor="#1F3152" />
        </LinearGradient>
        <LinearGradient id="latao1" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#F2C96B" />
          <Stop offset="1" stopColor="#7E5A22" />
        </LinearGradient>
        <RadialGradient id="vela1" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FFD08A" stopOpacity="0.6" />
          <Stop offset="1" stopColor="#FFD08A" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="fogo1" cx="0.5" cy="0.8" r="0.6">
          <Stop offset="0" stopColor="#FFB547" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#FF6A1C" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Fundo id="parede1" de="#3D2B1C" ate="#1A120B" />
      {/* teto com vigas */}
      <Rect x={X0} y={Y0} width={X1 - X0} height={-Y0 - 10} fill="#1B120A" />
      {Array.from({ length: 18 }, (_, i) => (
        <Rect key={i} x={X0 + i * 300} y={Y0} width="46" height={-Y0 - 10} fill="#120B06" />
      ))}
      <Rect x={X0} y="-24" width={X1 - X0} height="30" fill="#5A3E22" />
      <Rect x={X0} y="2" width={X1 - X0} height="8" fill="#8C6A3A" />
      {/* papel de parede listrado */}
      {Array.from({ length: 100 }, (_, i) => (
        <Rect key={i} x={X0 + i * 50} y="10" width="22" height="630" fill="#000" opacity="0.08" />
      ))}
      {/* lambri */}
      <Rect x={X0} y="520" width={X1 - X0} height="120" fill="#25180E" />
      <Rect x={X0} y="514" width={X1 - X0} height="10" fill="#6B4A28" />
      {Array.from({ length: 40 }, (_, i) => (
        <Rect key={i} x={X0 + 20 + i * 130} y="540" width="100" height="80" fill="none" stroke="#3A2614" strokeWidth="4" />
      ))}

      {/* ---- ala esquerda: lareira, relógio de pêndulo, globo e lampião ---- */}
      <Rect x="-1030" y="400" width="360" height="22" fill="#4A2E1A" stroke="#1C120A" strokeWidth="5" />
      <Rect x="-1000" y="420" width="300" height="220" fill="#6B5A4A" stroke="#2A1F16" strokeWidth="6" />
      {Array.from({ length: 5 }, (_, l) =>
        Array.from({ length: 6 }, (_, c) => <Rect key={`${l}-${c}`} x={-998 + c * 50 + (l % 2) * 25} y={424 + l * 44} width="46" height="40" fill="none" stroke="#4A3D31" strokeWidth="3" />),
      )}
      <Path d="M-950 640 L-950 520 Q-950 470 -850 470 Q-750 470 -750 520 L-750 640 Z" fill="#120A06" stroke="#2A1F16" strokeWidth="6" />
      <Ellipse cx="-850" cy="610" rx="110" ry="60" fill="url(#fogo1)" />
      <Path d="M-910 630 L-790 610 M-905 612 L-800 632" stroke="#4A2A14" strokeWidth="14" strokeLinecap="round" />
      <Path d="M-880 612 Q-870 560 -850 540 Q-842 575 -820 560 Q-812 590 -830 612 Z" fill="#FF8A3D" />
      <Path d="M-866 612 Q-858 584 -848 572 Q-840 592 -836 612 Z" fill="#FFD27A" />
      <Rect x="-940" y="200" width="180" height="160" fill="#1B140E" stroke="#B8893E" strokeWidth="10" />
      <Rect x="-930" y="210" width="160" height="140" fill="#1F3152" />
      <Circle cx="-810" cy="250" r="18" fill="#FFF4D6" />
      <Path d="M-930 350 L-890 300 L-860 320 L-820 285 L-770 330 L-770 350 Z" fill="#2D3A24" />
      {[-990, -710].map((x) => (
        <G key={x}>
          <Rect x={x - 12} y="392" width="24" height="10" fill="#B8893E" />
          <Rect x={x - 8} y="362" width="16" height="32" fill="#F2E6C8" stroke="#5A4630" strokeWidth="2" />
        </G>
      ))}
      <Path d="M-250 640 L-250 210 Q-250 170 -180 170 Q-110 170 -110 210 L-110 640 Z" fill="#4A2A16" stroke="#1C120A" strokeWidth="6" />
      <Circle cx="-180" cy="285" r="50" fill="#F5E9C8" stroke="#B8893E" strokeWidth="6" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <Line key={i} x1={-180 + Math.cos(a) * 38} y1={285 + Math.sin(a) * 38} x2={-180 + Math.cos(a) * 45} y2={285 + Math.sin(a) * 45} stroke="#2A1A0F" strokeWidth="3" />;
      })}
      <Rect x="-218" y="356" width="76" height="200" rx="6" fill="#1A0E06" stroke="#B8893E" strokeWidth="4" />
      <Rect x="-236" y="572" width="112" height="60" fill="#3A2010" stroke="#1C120A" strokeWidth="4" />
      <Line x1="-560" y1="640" x2="-520" y2="565" stroke="#3A2414" strokeWidth="9" />
      <Line x1="-480" y1="640" x2="-520" y2="565" stroke="#3A2414" strokeWidth="9" />
      <Circle cx="-520" cy="500" r="64" fill="none" stroke="#B8893E" strokeWidth="6" />
      <Circle cx="-520" cy="500" r="56" fill="#2D4A6B" stroke="#140C06" strokeWidth="4" />
      <Path d="M-560 470 Q-540 450 -520 470 Q-505 490 -530 505 Q-555 500 -560 470 Z M-500 510 Q-480 500 -475 525 Q-490 545 -505 530 Z" fill="#6B5A2D" />
      <Line x1="-420" y1={Y0} x2="-420" y2="180" stroke="#2A1A0F" strokeWidth="4" />
      <Path d="M-446 180 L-394 180 L-404 250 L-436 250 Z" fill="#B8893E" stroke="#3A2A14" strokeWidth="4" />
      <Rect x="-432" y="196" width="24" height="40" rx="10" fill="#FFE6A8" opacity="0.9" />
      <Rect x="-640" y="150" width="200" height="140" fill="#1B140E" stroke="#8C6A3A" strokeWidth="8" />
      <Path d="M-630 280 Q-590 200 -540 250 Q-500 180 -450 280 Z" fill="#6B5A2D" opacity="0.7" />
      <Rect x="-1500" y="140" width="320" height="380" fill="#1F3152" stroke="#5A3E22" strokeWidth="16" />
      <Line x1="-1340" y1="140" x2="-1340" y2="520" stroke="#5A3E22" strokeWidth="10" />
      <Path d="M-1540 120 Q-1500 300 -1530 540 L-1560 540 L-1560 120 Z" fill="#5A1E1E" />

      {/* ---- ala direita: segunda estante, escada, poltrona, janela e lampião ---- */}
      <Estante x={1240} y={150} largura={280} altura={490} prateleiras={5} semente={12} cores={coresLivros} />
      <Line x1="1500" y1="640" x2="1440" y2="170" stroke="#5A3A20" strokeWidth="10" />
      <Line x1="1560" y1="640" x2="1500" y2="170" stroke="#5A3A20" strokeWidth="10" />
      {Array.from({ length: 9 }, (_, i) => (
        <Line key={i} x1={1497 - i * 6.5} y1={600 - i * 52} x2={1556 - i * 6.5} y2={600 - i * 52} stroke="#5A3A20" strokeWidth="7" />
      ))}
      <Line x1="1700" y1={Y0} x2="1700" y2="170" stroke="#2A1A0F" strokeWidth="4" />
      <Path d="M1674 170 L1726 170 L1716 240 L1684 240 Z" fill="#B8893E" stroke="#3A2A14" strokeWidth="4" />
      <Rect x="1688" y="186" width="24" height="40" rx="10" fill="#FFE6A8" opacity="0.9" />
      <Rect x="1960" y="150" width="240" height="370" fill="url(#ceu1)" stroke="#5A3E22" strokeWidth="16" />
      <Line x1="2080" y1="150" x2="2080" y2="520" stroke="#5A3E22" strokeWidth="10" />
      <Line x1="1960" y1="330" x2="2200" y2="330" stroke="#5A3E22" strokeWidth="10" />
      <Circle cx="2140" cy="210" r="22" fill="#FFF4D6" opacity="0.9" />
      <Path d="M1930 130 Q1970 330 1940 540 L1910 540 L1910 130 Z" fill="#5A1E1E" />
      <Path d="M2230 130 Q2190 330 2220 540 L2250 540 L2250 130 Z" fill="#5A1E1E" />
      <Rect x="2320" y="180" width="140" height="170" fill="#1B140E" stroke="#B8893E" strokeWidth="10" />
      <Circle cx="2390" cy="250" r="30" fill="#3B2A1D" />
      <Path d="M2340 340 Q2350 290 2390 286 Q2430 290 2440 340 Z" fill="#3B2A1D" />

      {/* ---- centro: janela com chuva, retrato, estante e a Máquina Analítica ---- */}
      <Path d="M90 470 L90 220 Q90 110 230 110 Q370 110 370 220 L370 470 Z" fill="url(#ceu1)" stroke="#5A3E22" strokeWidth="18" />
      <Circle cx="292" cy="192" r="70" fill="#FFF4D6" opacity="0.12" />
      <Circle cx="292" cy="192" r="34" fill="#FFF4D6" />
      {pontosEspalhados(14, 3, { x: 110, y: 130, largura: 240, altura: 180 }).map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={1 + p.t * 1.5} fill="#FFFFFF" opacity={0.5 + p.t * 0.5} />
      ))}
      <Line x1="230" y1="110" x2="230" y2="470" stroke="#5A3E22" strokeWidth="12" />
      <Line x1="90" y1="300" x2="370" y2="300" stroke="#5A3E22" strokeWidth="12" />
      <Path d="M60 100 Q100 280 70 500 L40 500 L40 100 Z" fill="#5A1E1E" />
      <Path d="M400 100 Q360 280 390 500 L420 500 L420 100 Z" fill="#5A1E1E" />
      <Rect x="520" y="110" width="160" height="200" fill="#1B140E" stroke="#B8893E" strokeWidth="12" />
      <Circle cx="600" cy="190" r="34" fill="#3B2A1D" />
      <Path d="M540 300 Q550 236 600 230 Q650 236 660 300 Z" fill="#3B2A1D" />
      <Rect x="570" y="320" width="60" height="14" rx="3" fill="#B8893E" />
      <Estante x={820} y={120} largura={320} altura={520} prateleiras={5} semente={11} cores={coresLivros} />
      <Rect x="440" y="340" width="300" height="14" fill="#7E5A22" />
      {[0, 1, 2, 3].map((c) =>
        Array.from({ length: 8 }, (_, k) => (
          <G key={`${c}-${k}`}>
            <Rect x={458 + c * 72} y={362 + k * 29} width="46" height="22" rx="6" fill="url(#latao1)" stroke="#3A2A14" strokeWidth="3" />
            <Line x1={472 + c * 72} y1={366 + k * 29} x2={472 + c * 72} y2={380 + k * 29} stroke="#3A2A14" strokeWidth="2" />
          </G>
        )),
      )}
      <Path d="M760 420 L800 420 L800 470" stroke="#3A2A14" strokeWidth="8" fill="none" strokeLinecap="round" />

      {/* ---- chão e móveis apoiados nele ---- */}
      <Piso id="piso1" de="#3B2716" ate="#120A05" linhas="#000000" />
      {Array.from({ length: 30 }, (_, i) => (
        <Line key={i} x1={X0} y1={660 + i * 14 * (1 + i * 0.12)} x2={X1} y2={660 + i * 14 * (1 + i * 0.12)} stroke="#000" strokeWidth="2" opacity="0.12" />
      ))}
      <Rect x="430" y="596" width="330" height="44" fill="#4A3220" stroke="#1C120A" strokeWidth="5" />
      <Rect x="440" y="640" width="20" height="30" fill="#3A2414" />
      <Rect x="730" y="640" width="20" height="30" fill="#3A2414" />
      <Ellipse cx="560" cy="800" rx="380" ry="70" fill="#5A1E1E" opacity="0.6" />
      <Ellipse cx="560" cy="800" rx="320" ry="52" fill="none" stroke="#C9A15B" strokeWidth="3" opacity="0.4" />
      <Path d="M700 640 L1160 640 L1180 690 L680 690 Z" fill="#4A2E1A" stroke="#1C120A" strokeWidth="6" />
      <Rect x="700" y="690" width="22" height="120" fill="#3A2414" />
      <Rect x="1136" y="690" width="22" height="120" fill="#3A2414" />
      <Path d="M760 636 Q800 610 840 630 Q880 610 920 636 Z" fill="#EFE3C6" stroke="#5A4630" strokeWidth="3" />
      <Path d="M930 632 Q960 620 990 632 Q1020 644 1050 630" stroke="#EFE3C6" strokeWidth="14" fill="none" />
      {[945, 975, 1005, 1035].map((x, i) => (
        <SvgText key={x} x={x} y="636" fontSize="12" fill="#3A2A14" fontWeight="bold">
          {i % 2 ? '1' : '0'}
        </SvgText>
      ))}
      <Circle cx="1100" cy="560" r="120" fill="url(#vela1)" />
      <Rect x="1088" y="584" width="24" height="52" fill="#F2E6C8" stroke="#5A4630" strokeWidth="3" />
      <Rect x="90" y="650" width="170" height="90" fill="#7A5230" stroke="#2A1A0F" strokeWidth="5" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Rect key={i} x={104 + i * 30} y={630 - (i % 2) * 8} width="26" height="34" fill="#E9DFC5" stroke="#8C7B5C" strokeWidth="2" />
      ))}
      <Rect x="196" y="690" width="34" height="22" fill="#3CCB7F" />
      <Polygon points="213,693 228,701 213,709 198,701" fill="#F7D046" />
      <Circle cx="213" cy="701" r="4" fill="#2457C5" />
      {/* poltrona e mesinha (ala direita) */}
      <Path d="M1590 640 L1590 500 Q1590 460 1630 460 L1770 460 Q1810 460 1810 500 L1810 640 Z" fill="#5A1E1E" stroke="#2A0E0E" strokeWidth="6" />
      <Rect x="1570" y="580" width="260" height="70" rx="18" fill="#6B2424" stroke="#2A0E0E" strokeWidth="6" />
      <Rect x="1580" y="650" width="16" height="40" fill="#3A2414" />
      <Rect x="1804" y="650" width="16" height="40" fill="#3A2414" />
      <Rect x="1840" y="590" width="60" height="12" fill="#4A2E1A" />
      <Rect x="1864" y="600" width="12" height="90" fill="#3A2414" />
      <Rect x="1858" y="540" width="16" height="50" fill="#F2E6C8" stroke="#5A4630" strokeWidth="2" />
    </G>
  );
}

// ---------------------------------------------------------------- Era 2

function Computador50({ x, i, rnd }: { x: number; i: number; rnd: () => number }) {
  const luzes = ['#7CFF9B', '#FFB547', '#FF5A4F', '#7CFF9B'];
  return (
    <G>
      <Rect x={x} y="150" width="140" height="440" rx="6" fill="#2C3838" stroke="#0B1412" strokeWidth="6" />
      {[0, 1].map((r) => (
        <G key={r}>
          <Circle cx={x + 40 + r * 60} cy="210" r="28" fill="#1A2222" stroke="#8FA0A0" strokeWidth="4" />
          <Circle cx={x + 40 + r * 60} cy="210" r="16" fill="#26302F" />
        </G>
      ))}
      <Rect x={x + 14} y="260" width="112" height="120" rx="4" fill="#111A1A" />
      {Array.from({ length: 24 }, (_, k) => (
        <Circle key={k} cx={x + 28 + (k % 6) * 17} cy={278 + Math.floor(k / 6) * 26} r="4.5" fill={luzes[Math.floor(rnd() * luzes.length)]} opacity={0.35 + rnd() * 0.5} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((v) => (
        <Rect key={v} x={x + 20} y={410 + v * 24} width="100" height="8" rx="3" fill="#1A2222" />
      ))}
      {i === 4 ? (
        <SvgText x={x + 22} y="575" fontSize="20" fill="#C9D6D6" fontWeight="bold">
          UNIVAC
        </SvgText>
      ) : null}
    </G>
  );
}

/** Era 2: laboratório dos anos 1950 com computadores de fita, quadro-negro, console e café. */
export function CenaEra2() {
  const rnd = aleatorioComSemente(22);
  return (
    <G>
      <Defs>
        <LinearGradient id="cone2" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#D8FFE2" stopOpacity="0.28" />
          <Stop offset="1" stopColor="#D8FFE2" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Fundo id="parede2" de="#163A31" ate="#061410" y0={-200} />
      <Rect x={X0} y={Y0} width={X1 - X0} height={Y0 * -1 - 30} fill="#0C211C" />
      {Array.from({ length: 34 }, (_, i) => (
        <Rect key={i} x={X0 + i * 150} y={Y0} width="140" height={-Y0 - 40} fill="#102A24" stroke="#0A1A16" strokeWidth="4" />
      ))}
      <Rect x={X0} y="-36" width={X1 - X0} height="20" fill="#24453C" />
      <Rect x={X0} y="470" width={X1 - X0} height="170" fill="#0E2721" />
      <Rect x={X0} y="466" width={X1 - X0} height="8" fill="#2E5A4E" />
      {[-900, -300, 300, 900, 1500, 2100].map((x) => (
        <G key={x}>
          <Cone x={x} topo={60} base={640} largura={220} id="cone2" />
          <Path d={`M${x - 40} 60 L${x + 40} 60 L${x + 26} 40 L${x - 26} 40 Z`} fill="#2E3A3A" stroke="#0B1412" strokeWidth="4" />
          <Line x1={x} y1={Y0} x2={x} y2="40" stroke="#0B1412" strokeWidth="4" />
        </G>
      ))}
      {/* ala esquerda: relógio de parede, arquivo de cartões, cafeteira, arquivos */}
      <Circle cx="-200" cy="200" r="54" fill="#F1EAD6" stroke="#1A2222" strokeWidth="8" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <Line key={i} x1={-200 + Math.cos(a) * 40} y1={200 + Math.sin(a) * 40} x2={-200 + Math.cos(a) * 47} y2={200 + Math.sin(a) * 47} stroke="#1A2222" strokeWidth="3" />;
      })}
      <Line x1="-200" y1="200" x2="-200" y2="168" stroke="#1A2222" strokeWidth="5" strokeLinecap="round" />
      <Line x1="-200" y1="200" x2="-178" y2="212" stroke="#1A2222" strokeWidth="5" strokeLinecap="round" />
      <Rect x="-580" y="290" width="270" height="350" fill="#3E4A44" stroke="#0B1412" strokeWidth="6" />
      {Array.from({ length: 5 }, (_, l) =>
        Array.from({ length: 3 }, (_, c) => (
          <G key={`${l}-${c}`}>
            <Rect x={-568 + c * 86} y={302 + l * 66} width="76" height="56" fill="#56645D" stroke="#0B1412" strokeWidth="3" />
            <Rect x={-542 + c * 86} y={326 + l * 66} width="24" height="8" rx="3" fill="#C9D6D6" />
          </G>
        )),
      )}
      {[0, 1, 2].map((k) => (
        <Rect key={k} x={-560 + k * 8} y={270 - k * 6} width="120" height="22" fill="#E9E2CC" stroke="#8C8470" strokeWidth="2" />
      ))}
      <Rect x="-980" y="560" width="200" height="16" fill="#3E4A44" />
      <Rect x="-950" y="576" width="12" height="64" fill="#2C3838" />
      <Rect x="-822" y="576" width="12" height="64" fill="#2C3838" />
      <Path d="M-830 560 L-830 500 Q-800 486 -770 500 L-770 560 Z" fill="#8FA0A0" stroke="#0B1412" strokeWidth="4" />
      <Rect x="-930" y="530" width="30" height="30" rx="6" fill="#F1EAD6" stroke="#0B1412" strokeWidth="3" />
      <Rect x="-890" y="534" width="26" height="26" rx="6" fill="#C9504A" stroke="#0B1412" strokeWidth="3" />
      {[-1350, -1180].map((x) => (
        <G key={x}>
          <Rect x={x} y="330" width="150" height="310" fill="#56645D" stroke="#0B1412" strokeWidth="6" />
          {[0, 1, 2, 3].map((g) => (
            <Rect key={g} x={x + 15} y={345 + g * 74} width="120" height="62" fill="#66766E" stroke="#0B1412" strokeWidth="3" />
          ))}
        </G>
      ))}
      {/* ala direita: mais computadores e o console de controle */}
      {[5, 6, 7, 8].map((i) => (
        <Computador50 key={i} x={390 + i * 155} i={i} rnd={rnd} />
      ))}
      <Path d="M1820 640 L1830 520 L2260 520 L2270 640 Z" fill="#4A5652" stroke="#0B1412" strokeWidth="6" />
      <Path d="M1840 520 L1880 440 L2210 440 L2250 520 Z" fill="#5D6B66" stroke="#0B1412" strokeWidth="5" />
      {Array.from({ length: 14 }, (_, k) => (
        <Circle key={k} cx={1905 + (k % 7) * 45} cy={465 + Math.floor(k / 7) * 30} r="7" fill={['#FF5A4F', '#7CFF9B', '#FFB547'][k % 3]} />
      ))}
      {[1900, 2020, 2140].map((x) => (
        <G key={x}>
          <Circle cx={x} cy="580" r="22" fill="#E2E7F0" stroke="#0B1412" strokeWidth="4" />
          <Line x1={x} y1="580" x2={x + 12} y2="566" stroke="#C0392B" strokeWidth="3" />
        </G>
      ))}
      {/* centro: quadro-negro com o perceptron e computadores de fita */}
      <Rect x="60" y="160" width="290" height="320" fill="#16302A" stroke="#6B4A2A" strokeWidth="14" />
      <SvgText x="100" y="230" fontSize="34" fill="#E8F5EE" opacity="0.85" fontWeight="bold">
        IA · 1956
      </SvgText>
      {[350, 390, 430].map((y) => (
        <G key={y}>
          <Circle cx="110" cy={y} r="12" fill="none" stroke="#E8F5EE" strokeWidth="3" opacity="0.8" />
          <Line x1="122" y1={y} x2="238" y2="390" stroke="#E8F5EE" strokeWidth="2.5" opacity="0.7" />
        </G>
      ))}
      <Circle cx="252" cy="390" r="18" fill="none" stroke="#E8F5EE" strokeWidth="3" opacity="0.85" />
      <SvgText x="243" y="398" fontSize="20" fill="#E8F5EE" opacity="0.85">
        Σ
      </SvgText>
      <SvgText x="200" y="460" fontSize="22" fill="#FFB547" opacity="0.9" fontWeight="bold">
        XOR?
      </SvgText>
      {[0, 1, 2, 3, 4].map((i) => (
        <Computador50 key={i} x={390 + i * 155} i={i} rnd={rnd} />
      ))}
      <Piso id="piso2" de="#12302A" ate="#030A08" linhas="#7CFF9B" opacidade={0.25} />
      {/* bancada: teletipo, caderno e osciloscópio */}
      <Rect x="120" y="640" width="960" height="34" fill="#3E4A44" stroke="#0B1412" strokeWidth="5" />
      <Rect x="150" y="674" width="16" height="80" fill="#2C3838" />
      <Rect x="1034" y="674" width="16" height="80" fill="#2C3838" />
      <Rect x="230" y="560" width="140" height="80" rx="8" fill="#5D6B66" stroke="#0B1412" strokeWidth="5" />
      <Path d="M262 560 L262 520 Q300 500 338 520 L338 560" fill="#F1EAD6" stroke="#8C8470" strokeWidth="3" />
      {[530, 542].map((y) => (
        <Line key={y} x1="272" y1={y} x2="328" y2={y} stroke="#555" strokeWidth="2" />
      ))}
      <Rect x="500" y="626" width="120" height="16" fill="#E9E2CC" stroke="#8C8470" strokeWidth="3" transform="rotate(-4 560 634)" />
      <Rect x="740" y="545" width="160" height="96" rx="8" fill="#4A5652" stroke="#0B1412" strokeWidth="5" />
      <Rect x="756" y="558" width="100" height="70" rx="6" fill="#06231A" />
      <Circle cx="878" cy="576" r="8" fill="#C9D6D6" />
      <Circle cx="878" cy="610" r="8" fill="#C9D6D6" />
    </G>
  );
}

// ---------------------------------------------------------------- Era 3

/** Era 3: sala de terminais dos anos 1970-80, painel do Patinho Feio, fitas magnéticas e neve lá fora. */
export function CenaEra3() {
  const neve = pontosEspalhados(40, 8, { x: 80, y: 120, largura: 230, altura: 260 });
  return (
    <G>
      <Defs>
        <RadialGradient id="crt3" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FF8A3D" stopOpacity="0.45" />
          <Stop offset="1" stopColor="#FF8A3D" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="neon3" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFF2D6" stopOpacity="0.22" />
          <Stop offset="1" stopColor="#FFF2D6" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Fundo id="parede3" de="#47301D" ate="#1B0F07" />
      <Rect x={X0} y={Y0} width={X1 - X0} height={-Y0 - 12} fill="#D9CDB0" />
      {Array.from({ length: 42 }, (_, i) => (
        <Line key={`v${i}`} x1={X0 + i * 120} y1={Y0} x2={X0 + i * 120} y2="-12" stroke="#B8AA88" strokeWidth="3" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <Line key={`h${i}`} x1={X0} y1={-120 - i * 110} x2={X1} y2={-120 - i * 110} stroke="#B8AA88" strokeWidth="3" />
      ))}
      {[-1100, -500, 100, 700, 1300, 1900, 2500].map((x) => (
        <G key={x}>
          <Rect x={x - 90} y="-60" width="180" height="40" fill="#FFF8E6" stroke="#B8AA88" strokeWidth="4" />
          <Polygon points={`${x - 90},-20 ${x + 90},-20 ${x + 300},640 ${x - 300},640`} fill="url(#neon3)" />
        </G>
      ))}
      <Rect x={X0} y="-14" width={X1 - X0} height="16" fill="#6B4A2A" />
      {Array.from({ length: 130 }, (_, i) => (
        <Line key={i} x1={X0 + i * 40} y1="0" x2={X0 + i * 40} y2="640" stroke="#000" strokeWidth="3" opacity="0.18" />
      ))}
      {/* ala esquerda: outra janela com neve, aquecedor, unidade de fita e mural */}
      <Rect x="-560" y="120" width="260" height="280" fill="#1C2C45" stroke="#6B4A2A" strokeWidth="14" />
      <Path d="M-553 360 Q-480 334 -430 352 Q-370 332 -307 356 L-307 393 L-553 393 Z" fill="#E8F1FF" />
      <Line x1="-430" y1="120" x2="-430" y2="400" stroke="#6B4A2A" strokeWidth="8" />
      <Rect x="-545" y="470" width="230" height="90" rx="8" fill="#B8B09C" stroke="#2A1A0F" strokeWidth="5" />
      {Array.from({ length: 9 }, (_, k) => (
        <Rect key={k} x={-535 + k * 24} y="478" width="12" height="74" rx="4" fill="#9A927E" />
      ))}
      <Rect x="-960" y="200" width="220" height="440" rx="6" fill="#C9BFA8" stroke="#2A1A0F" strokeWidth="6" />
      <Rect x="-948" y="240" width="196" height="120" rx="6" fill="#1A1410" />
      {[-900, -810].map((x) => (
        <G key={x}>
          <Circle cx={x} cy="300" r="42" fill="#2A2420" stroke="#8C8470" strokeWidth="4" />
          <Circle cx={x} cy="300" r="12" fill="#8C8470" />
        </G>
      ))}
      {Array.from({ length: 8 }, (_, k) => (
        <Circle key={k} cx={-930 + k * 24} cy="390" r="6" fill={k % 3 ? '#FF8A3D' : '#6EE7A8'} />
      ))}
      {[0, 1, 2, 3].map((v) => (
        <Rect key={v} x="-940" y={420 + v * 46} width="180" height="30" rx="4" fill="#B0A68E" />
      ))}
      <Rect x="-1260" y="180" width="230" height="180" fill="#B07A45" stroke="#3A2414" strokeWidth="8" />
      {[[-1240, 200, '#FFF6D8'], [-1160, 220, '#FFD6D6'], [-1100, 196, '#D6F0FF'], [-1220, 280, '#E8FFD6'], [-1130, 290, '#FFF6D8']].map(([x, y, c], i) => (
        <G key={i}>
          <Rect x={Number(x)} y={Number(y)} width="60" height="50" fill={String(c)} transform={`rotate(${(i % 3) * 4 - 4} ${Number(x) + 30} ${Number(y) + 25})`} />
          <Circle cx={Number(x) + 30} cy={Number(y) + 4} r="4" fill="#C0392B" />
        </G>
      ))}
      {/* ala direita: máquina de refrigerante, pôster e mais um terminal */}
      <Rect x="1240" y="280" width="180" height="360" rx="10" fill="#E06A2C" stroke="#2A1A0F" strokeWidth="6" />
      <Rect x="1260" y="300" width="100" height="200" rx="6" fill="#FFE2B8" opacity="0.9" />
      {[0, 1, 2, 3, 4].map((k) => (
        <Rect key={k} x="1372" y={310 + k * 34} width="34" height="24" rx="4" fill="#FFF2D6" stroke="#2A1A0F" strokeWidth="2" />
      ))}
      <Rect x="1270" y="540" width="120" height="60" rx="6" fill="#1A0D05" />
      <Rect x="1980" y="150" width="230" height="270" fill="#E8DDC3" stroke="#2A1A0F" strokeWidth="5" />
      <Circle cx="2095" cy="250" r="70" fill="none" stroke="#FF8A3D" strokeWidth="10" />
      <Path d="M2045 250 L2145 250 M2095 200 L2095 300" stroke="#2A1A0F" strokeWidth="6" />
      <Rect x="2020" y="350" width="150" height="18" fill="#2A1A0F" />
      <Line x1="1740" y1={Y0} x2="1740" y2="180" stroke="#2A1A0F" strokeWidth="4" />
      <Circle cx="1740" cy="220" r="44" fill="#FF8A3D" stroke="#2A1A0F" strokeWidth="5" />
      <Circle cx="1740" cy="232" r="26" fill="#FFE2B8" opacity="0.7" />
      {/* centro: janela com neve, painel do Patinho Feio e fluxograma de regras */}
      <Rect x="70" y="110" width="250" height="290" fill="#1C2C45" stroke="#6B4A2A" strokeWidth="14" />
      <Path d="M77 360 Q140 330 200 352 Q260 330 313 356 L313 393 L77 393 Z" fill="#E8F1FF" />
      {neve.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={1.2 + p.t * 2} fill="#FFFFFF" opacity={0.35 + p.t * 0.3} />
      ))}
      <Line x1="195" y1="110" x2="195" y2="400" stroke="#6B4A2A" strokeWidth="8" />
      <Rect x="420" y="190" width="380" height="330" rx="10" fill="#DCCDA6" stroke="#2A1A0F" strokeWidth="7" />
      <Rect x="420" y="190" width="380" height="44" rx="10" fill="#B8A57A" />
      <SvgText x="470" y="221" fontSize="24" fill="#2A1A0F" fontWeight="bold">
        PATINHO FEIO · 1972
      </SvgText>
      {[0, 1, 2, 3].map((l) =>
        Array.from({ length: 12 }, (_, c) => (
          <G key={`${l}-${c}`}>
            <Circle cx={450 + c * 28} cy={262 + l * 62} r="6" fill={(l + c) % 3 === 0 ? '#FF5A4F' : (l + c) % 3 === 1 ? '#FFD166' : '#6EE7A8'} opacity={(l * c) % 4 === 0 ? 0.35 : 1} />
            <Rect x={445 + c * 28} y={276 + l * 62} width="10" height="22" rx="3" fill="#8C7A55" />
            <Line x1={450 + c * 28} y1={286 + l * 62} x2={450 + c * 28} y2={(c + l) % 2 ? 272 + l * 62 : 302 + l * 62} stroke="#F5EFE0" strokeWidth="4" strokeLinecap="round" />
          </G>
        )),
      )}
      <Rect x="900" y="140" width="220" height="290" fill="#E8DDC3" stroke="#2A1A0F" strokeWidth="5" />
      <Polygon points="1010,170 1060,210 1010,250 960,210" fill="none" stroke="#2A1A0F" strokeWidth="4" />
      <SvgText x="992" y="218" fontSize="20" fill="#2A1A0F" fontWeight="bold">
        SE
      </SvgText>
      <Line x1="1010" y1="250" x2="1010" y2="290" stroke="#2A1A0F" strokeWidth="4" />
      <Rect x="950" y="290" width="120" height="44" fill="none" stroke="#2A1A0F" strokeWidth="4" />
      <SvgText x="968" y="320" fontSize="18" fill="#2A1A0F" fontWeight="bold">
        ENTÃO
      </SvgText>
      <Line x1="1010" y1="334" x2="1010" y2="380" stroke="#2A1A0F" strokeWidth="4" />
      <Rect x="960" y="380" width="100" height="34" rx="17" fill="none" stroke="#2A1A0F" strokeWidth="4" />
      <Rect x="900" y="470" width="220" height="14" fill="#2A1A0F" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Rect key={i} x={915 + i * 38} y={410 + (i % 2) * 8} width="30" height={60 - (i % 2) * 8} fill={['#7A3B2E', '#2E4A7A', '#3CCB7F', '#7A6A2E', '#4A2E7A'][i]} stroke="#140C06" strokeWidth="2" />
      ))}
      <Piso id="piso3" de="#5A2E18" ate="#140802" linhas="#FF8A3D" opacidade={0.22} />
      {/* samambaia no canto esquerdo */}
      <Path d="M-215 640 L-205 560 L-155 560 L-145 640 Z" fill="#B0643A" stroke="#2A1A0F" strokeWidth="5" />
      {[-60, -35, -10, 15, 40, 65].map((a, i) => (
        <Path key={i} d={`M-180 560 Q${-180 + a * 1.6} ${490 - Math.abs(a) * 0.5} ${-180 + a * 2.6} ${520 + Math.abs(a) * 0.6}`} stroke="#3C8A4A" strokeWidth="10" fill="none" strokeLinecap="round" />
      ))}
      {/* mesas com terminais */}
      <Rect x="180" y="640" width="860" height="30" fill="#5A3A22" stroke="#1C0F07" strokeWidth="5" />
      <Rect x="200" y="670" width="18" height="90" fill="#3A2414" />
      <Rect x="1002" y="670" width="18" height="90" fill="#3A2414" />
      {[360, 820].map((x) => (
        <G key={x}>
          <Circle cx={x} cy="560" r="130" fill="url(#crt3)" />
          <Rect x={x - 95} y="500" width="190" height="140" rx="16" fill="#D9CBA6" stroke="#2A1A0F" strokeWidth="6" />
          <Rect x={x - 75} y="516" width="150" height="100" rx="12" fill="#1A0D05" />
          {[0, 1, 2].map((l) => (
            <Rect key={l} x={x - 62} y={530 + l * 20} width={40 + ((l * 37 + x) % 70)} height="7" fill="#FF8A3D" opacity="0.9" />
          ))}
        </G>
      ))}
      <Rect x="560" y="618" width="70" height="22" fill="#2E2E3A" stroke="#111" strokeWidth="3" />
      <Rect x="580" y="618" width="30" height="8" fill="#C9CED8" />
      <Rect x="1560" y="600" width="340" height="28" fill="#5A3A22" stroke="#1C0F07" strokeWidth="5" />
      <Rect x="1580" y="628" width="16" height="90" fill="#3A2414" />
      <Rect x="1864" y="628" width="16" height="90" fill="#3A2414" />
      <Circle cx="1740" cy="530" r="110" fill="url(#crt3)" />
      <Rect x="1650" y="460" width="180" height="140" rx="16" fill="#D9CBA6" stroke="#2A1A0F" strokeWidth="6" />
      <Rect x="1668" y="476" width="144" height="100" rx="12" fill="#1A0D05" />
      {[0, 1, 2].map((l) => (
        <Rect key={l} x="1680" y={490 + l * 20} width={50 + l * 20} height="7" fill="#FF8A3D" opacity="0.9" />
      ))}
    </G>
  );
}

// ---------------------------------------------------------------- Era 4

/** Era 4: quarto dos anos 1990-2000 com computador, modem, xadrez, cama, TV de tubo e cidade em neon. */
export function CenaEra4() {
  const predios = Array.from({ length: 9 }, (_, i) => ({ x: 900 + i * 26, h: 60 + ((i * 47) % 110) }));
  const predios2 = Array.from({ length: 11 }, (_, i) => ({ x: -1395 + i * 27, h: 70 + ((i * 61) % 130) }));
  const estrelas = pontosEspalhados(60, 404, { x: X0, y: -900, largura: X1 - X0, altura: 960 });
  return (
    <G>
      <Defs>
        <RadialGradient id="monitor4" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#3DB8FF" stopOpacity="0.4" />
          <Stop offset="1" stopColor="#3DB8FF" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Fundo id="parede4" de="#10224A" ate="#040A18" y0={-300} />
      {estrelas.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={3 + p.t * 4} fill="#C8FFB0" opacity={0.18 + p.t * 0.25} />
      ))}
      <Rect x={X0} y="-6" width={X1 - X0} height="12" fill="#1C2E5C" />
      {/* diagrama de rede em neon (continua pelo teto) */}
      {NOS_REDE.map((a, i) =>
        NOS_REDE.slice(i + 1, i + 3).map((b, j) => <Line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#3DB8FF" strokeWidth="2" opacity="0.45" />),
      )}
      {NOS_REDE.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={4 + p.t * 4} fill="#9EE0FF" opacity="0.6" />
      ))}
      {/* ala esquerda: janela com cidade, torre de CDs, pôsteres */}
      <Rect x="-1410" y="140" width="310" height="260" fill="#0A1630" stroke="#2A3B66" strokeWidth="12" />
      {predios2.map((p, i) => (
        <G key={i}>
          <Rect x={p.x} y={394 - p.h} width="23" height={p.h} fill="#1A2A50" />
          {Array.from({ length: Math.floor(p.h / 20) }, (_, k) => (
            <Rect key={k} x={p.x + 6} y={400 - p.h + k * 20} width="5" height="6" fill={k % 3 ? '#FFD166' : '#3DB8FF'} opacity="0.7" />
          ))}
        </G>
      ))}
      <Rect x="-1010" y="360" width="80" height="280" fill="#2B3558" stroke="#050A18" strokeWidth="4" />
      {Array.from({ length: 22 }, (_, k) => (
        <Rect key={k} x="-1002" y={368 + k * 12} width="64" height="8" fill={['#FF5A4F', '#3DB8FF', '#F7D046', '#6EE7A8', '#C77DFF'][k % 5]} opacity="0.85" />
      ))}
      <Rect x="-720" y="170" width="200" height="250" fill="#1A1440" stroke="#E8E1CF" strokeWidth="6" />
      <Circle cx="-620" cy="280" r="56" fill="#FF8A3D" />
      <Ellipse cx="-620" cy="280" rx="96" ry="22" fill="none" stroke="#F7D046" strokeWidth="6" transform="rotate(-18 -620 280)" />
      {pontosEspalhados(12, 9, { x: -710, y: 180, largura: 180, altura: 230 }).map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r="2" fill="#FFFFFF" />
      ))}
      <Rect x="-470" y="200" width="170" height="210" fill="#F7D046" stroke="#050A18" strokeWidth="6" />
      <Path d="M-400 220 L-440 320 L-395 320 L-420 400 L-330 290 L-380 290 L-350 220 Z" fill="#FF5A4F" stroke="#050A18" strokeWidth="4" />
      {/* ala direita: estante com fitas e CDs, TV de tubo, skate */}
      <Rect x="1240" y="250" width="240" height="280" fill="#2B3558" stroke="#050A18" strokeWidth="6" />
      {[0, 1, 2].map((l) => (
        <G key={l}>
          <Rect x="1240" y={340 + l * 90} width="240" height="10" fill="#050A18" />
          {Array.from({ length: 9 }, (_, k) => (
            <Rect key={k} x={1252 + k * 25} y={272 + l * 90} width="20" height="66" fill={['#111', '#3DB8FF', '#E8E1CF', '#FF5A4F'][(k + l) % 4]} stroke="#050A18" strokeWidth="2" />
          ))}
        </G>
      ))}
      <Rect x="2000" y="160" width="200" height="260" fill="#0E2E54" stroke="#E8E1CF" strokeWidth="6" />
      <Path d="M2030 380 L2100 200 L2170 380 Z" fill="none" stroke="#6EE7A8" strokeWidth="8" />
      <Circle cx="2100" cy="300" r="26" fill="#FF5A4F" />
      {/* centro: janela com cidade, prateleira com a urna, computador */}
      <Rect x="880" y="110" width="260" height="250" fill="#0A1630" stroke="#2A3B66" strokeWidth="12" />
      {predios.map((p, i) => (
        <G key={i}>
          <Rect x={p.x} y={350 - p.h} width="22" height={p.h} fill="#1A2A50" />
          {Array.from({ length: Math.floor(p.h / 18) }, (_, k) => (
            <Rect key={k} x={p.x + 5} y={356 - p.h + k * 18} width="5" height="6" fill={k % 3 ? '#FFD166' : '#3DB8FF'} opacity="0.8" />
          ))}
        </G>
      ))}
      <Rect x="940" y="560" width="220" height="14" fill="#2A3B66" />
      <Rect x="990" y="478" width="130" height="82" rx="8" fill="#E8E1CF" stroke="#0A1630" strokeWidth="5" />
      <Rect x="1002" y="490" width="56" height="34" fill="#1A2A50" />
      {Array.from({ length: 9 }, (_, k) => (
        <Rect key={k} x={1068 + (k % 3) * 15} y={490 + Math.floor(k / 3) * 13} width="11" height="9" rx="2" fill="#3B3B46" />
      ))}
      <Rect x="1002" y="532" width="40" height="14" fill="#3CCB7F" />
      <Circle cx="600" cy="420" r="210" fill="url(#monitor4)" />
      <Piso id="piso4" de="#0C1838" ate="#02050E" linhas="#3DB8FF" opacidade={0.25} />
      <Rect x="380" y="620" width="560" height="30" fill="#2B3558" stroke="#050A18" strokeWidth="5" />
      <Rect x="400" y="650" width="16" height="90" fill="#1C2440" />
      <Rect x="904" y="650" width="16" height="90" fill="#1C2440" />
      <Rect x="470" y="300" width="260" height="220" rx="18" fill="#D8D2C2" stroke="#050A18" strokeWidth="6" />
      <Rect x="490" y="318" width="220" height="170" rx="10" fill="#0E2E54" />
      <Rect x="500" y="328" width="200" height="18" fill="#C9CED8" />
      <Rect x="510" y="358" width="120" height="16" rx="4" fill="#FFFFFF" />
      <SvgText x="514" y="371" fontSize="12" fill="#333">
        www.busca...
      </SvgText>
      {[388, 412, 436].map((y, i) => (
        <Rect key={y} x="510" y={y} width={150 - i * 22} height="10" fill="#3DB8FF" opacity="0.7" />
      ))}
      <Rect x="510" y="460" width="150" height="10" fill="#1A3B66" />
      <Rect x="720" y="340" width="90" height="70" fill="#F7D046" stroke="#050A18" strokeWidth="3" transform="rotate(8 765 375)" />
      <SvgText x="730" y="384" fontSize="22" fill="#333" fontWeight="bold" transform="rotate(8 765 375)">
        C4pT
      </SvgText>
      <Path d="M570 520 L630 520 L650 600 L550 600 Z" fill="#B8B09C" stroke="#050A18" strokeWidth="5" />
      <Rect x="500" y="596" width="200" height="24" rx="4" fill="#C9C2AE" stroke="#050A18" strokeWidth="4" />
      <Rect x="760" y="590" width="120" height="30" rx="6" fill="#2E2E3A" stroke="#050A18" strokeWidth="4" />
      {[0, 1, 2].map((i) => (
        <Rect key={i} x={380 + i * 6} y={668 - i * 18} width="110" height="18" fill={['#3CCB7F', '#F7D046', '#2457C5'][i]} stroke="#050A18" strokeWidth="3" />
      ))}
      <Rect x="120" y="580" width="220" height="70" fill="#3A2A4A" stroke="#050A18" strokeWidth="5" />
      <Rect x="136" y="650" width="14" height="70" fill="#2A1E36" />
      <Rect x="310" y="650" width="14" height="70" fill="#2A1E36" />
      <Polygon points="140,580 320,580 300,530 160,530" fill="#E8E1CF" stroke="#050A18" strokeWidth="4" />
      {Array.from({ length: 8 }, (_, k) => (
        <Polygon key={k} points={`${160 + k * 17.5},530 ${177.5 + k * 17.5},530 ${180 + k * 22.5},580 ${160 + k * 22.5},580`} fill={k % 2 ? '#2B2B2B' : 'none'} opacity="0.85" />
      ))}
      <Path d="M210 526 L206 500 Q214 486 222 500 L218 526 Z" fill="#111" />
      <Path d="M260 528 L254 494 L270 484 L276 504 L268 528 Z" fill="#F5F5F0" stroke="#111" strokeWidth="2" />
      {/* cama, criado-mudo com lâmpada de lava (ala esquerda) */}
      <Rect x="-780" y="560" width="560" height="110" rx="10" fill="#2E3A66" stroke="#050A18" strokeWidth="6" />
      {Array.from({ length: 7 }, (_, c) =>
        Array.from({ length: 2 }, (_, l) => <Rect key={`${c}-${l}`} x={-700 + c * 66} y={570 + l * 40} width="33" height="40" fill="#FF5A4F" opacity={(c + l) % 2 ? 0.85 : 0.35} />),
      )}
      <Rect x="-770" y="520" width="130" height="60" rx="18" fill="#E8E1CF" stroke="#050A18" strokeWidth="5" />
      <Rect x="-800" y="470" width="24" height="240" fill="#1C2440" />
      <Rect x="-200" y="560" width="140" height="100" fill="#3A2A4A" stroke="#050A18" strokeWidth="5" />
      <Path d="M-125 560 L-140 470 L-70 470 L-85 560 Z" fill="#FF5A4F" opacity="0.35" stroke="#050A18" strokeWidth="4" />
      <Rect x="-145" y="452" width="80" height="20" rx="6" fill="#B8B09C" stroke="#050A18" strokeWidth="3" />
      {/* TV, videogame e skate (ala direita) */}
      <Rect x="1560" y="560" width="290" height="100" fill="#3A2A4A" stroke="#050A18" strokeWidth="5" />
      <Rect x="1580" y="400" width="240" height="160" rx="22" fill="#2E2E3A" stroke="#050A18" strokeWidth="6" />
      <Rect x="1600" y="420" width="200" height="120" rx="14" fill="#1A3B66" />
      <Rect x="1600" y="600" width="90" height="26" rx="5" fill="#B8B09C" stroke="#050A18" strokeWidth="3" />
      <Path d="M1720 610 Q1740 596 1770 606 Q1790 622 1760 630 Q1740 636 1720 624 Z" fill="#2E2E3A" />
      <Path d="M1910 650 L1960 470" stroke="#050A18" strokeWidth="26" strokeLinecap="round" />
      <Path d="M1910 650 L1960 470" stroke="#F7D046" strokeWidth="18" strokeLinecap="round" />
      <Circle cx="1902" cy="636" r="10" fill="#FF5A4F" />
      <Circle cx="1958" cy="486" r="10" fill="#FF5A4F" />
    </G>
  );
}

// ---------------------------------------------------------------- Era 5

function Rack({ x, y, largura, altura, semente }: { x: number; y: number; largura: number; altura: number; semente: number }) {
  const rnd = aleatorioComSemente(semente);
  const linhas = Math.floor((altura - 20) / 26);
  return (
    <G>
      <Rect x={x} y={y} width={largura} height={altura} fill="#160C2E" stroke="#3A2466" strokeWidth="4" />
      {Array.from({ length: linhas }, (_, l) => (
        <G key={l}>
          <Rect x={x + 8} y={y + 12 + l * 26} width={largura - 16} height="16" fill="#0B0618" />
          {[0, 1, 2, 3].map((d) => (
            <Rect key={d} x={x + 14 + d * 12} y={y + 18 + l * 26} width="6" height="4" fill={rnd() > 0.5 ? '#5CF2E8' : '#C77DFF'} opacity={0.3 + rnd() * 0.5} />
          ))}
        </G>
      ))}
    </G>
  );
}

/** Era 5: data center sob uma constelação de redes neurais, com GPU, hologramas e tabuleiro de Go. */
export function CenaEra5() {
  const constelacao = pontosEspalhados(30, 57, { x: 60, y: 40, largura: 1080, altura: 260 });
  const ceuAmplo = pontosEspalhados(90, 58, { x: X0, y: -900, largura: X1 - X0, altura: 1000 });
  return (
    <G>
      <Defs>
        <RadialGradient id="chip5" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#E6C2FF" stopOpacity="0.8" />
          <Stop offset="1" stopColor="#C77DFF" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="frio5" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#5CF2E8" stopOpacity="0.18" />
          <Stop offset="1" stopColor="#5CF2E8" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Fundo id="ceu5" de="#24104A" ate="#07030F" y0={-400} y1={640} />
      {ceuAmplo.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={1.5 + p.t * 3} fill="#F3E2FF" opacity={0.25 + p.t * 0.5} />
      ))}
      {constelacao.map((a, i) =>
        constelacao
          .filter((b, j) => j > i && Math.hypot(a.x - b.x, a.y - b.y) < 170)
          .map((b, j) => <Line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#C77DFF" strokeWidth="1.5" opacity="0.4" />),
      )}
      {constelacao.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={2 + p.t * 4} fill="#F3E2FF" opacity={0.6 + p.t * 0.4} />
      ))}
      {/* bandejas de cabos no teto */}
      {[-40, -10].map((y) => (
        <Rect key={y} x={X0} y={y} width={X1 - X0} height="12" fill="#2A1650" stroke="#3A2466" strokeWidth="2" />
      ))}
      {Array.from({ length: 50 }, (_, i) => (
        <Path key={i} d={`M${X0 + i * 100} -28 Q${X0 + i * 100 + 50} ${4 + (i % 3) * 8} ${X0 + i * 100 + 100} -28`} stroke={i % 2 ? '#5CF2E8' : '#C77DFF'} strokeWidth="2" fill="none" opacity="0.4" />
      ))}
      {/* fileiras de racks nas alas */}
      {Array.from({ length: 9 }, (_, k) => (
        <Rack key={`e${k}`} x={-1500 + k * 150} y={230 + (k % 2) * 20} largura={130} altura={410 - (k % 2) * 20} semente={500 + k} />
      ))}
      {Array.from({ length: 9 }, (_, k) => (
        <Rack key={`d${k}`} x={1240 + k * 150} y={230 + (k % 2) * 20} largura={130} altura={410 - (k % 2) * 20} semente={600 + k} />
      ))}
      {[0, 1].map((lado) =>
        [0, 1, 2].map((k) => {
          const x = lado === 0 ? 30 + k * 90 : 1170 - k * 90 - 80;
          return <Rack key={`${lado}-${k}`} x={x} y={300 + k * 30} largura={80} altura={340 - k * 30} semente={55 + lado * 3 + k} />;
        }),
      )}
      {/* hologramas: hélice de proteína, Go, painel de atenção, documento e cadeado */}
      <Path d="M190 170 Q230 200 270 170 Q310 140 270 120 M190 220 Q230 250 270 220 Q310 190 270 170 M190 270 Q230 300 270 270" stroke="#5CF2E8" strokeWidth="4" fill="none" opacity="0.8" />
      <Rect x="250" y="370" width="160" height="120" fill="#5CF2E8" fillOpacity="0.08" stroke="#5CF2E8" strokeWidth="2" />
      {Array.from({ length: 6 }, (_, i) => (
        <G key={i}>
          <Line x1={262 + i * 27} y1="380" x2={262 + i * 27} y2="480" stroke="#5CF2E8" strokeWidth="1.5" opacity="0.6" />
          <Line x1="262" y1={384 + i * 19} x2="397" y2={384 + i * 19} stroke="#5CF2E8" strokeWidth="1.5" opacity="0.6" />
        </G>
      ))}
      {[[289, 403], [316, 422], [343, 403], [316, 441], [370, 460]].map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r="8" fill={i % 2 ? '#F3E2FF' : '#160C2E'} stroke="#5CF2E8" strokeWidth="2" />
      ))}
      <Rect x="770" y="330" width="180" height="140" fill="#C77DFF" fillOpacity="0.1" stroke="#E6C2FF" strokeWidth="2" />
      <SvgText x="785" y="362" fontSize="20" fill="#F3E2FF" fontWeight="bold">
        attention
      </SvgText>
      {[0, 1, 2, 3].map((l) =>
        [0, 1, 2, 3, 4].map((c) => <Rect key={`${l}-${c}`} x={790 + c * 30} y={378 + l * 21} width="24" height="16" fill="#C77DFF" opacity={0.15 + (((l + 1) * (c + 2)) % 5) * 0.17} />),
      )}
      <Rect x="640" y="140" width="120" height="110" fill="#3CCB7F" fillOpacity="0.12" stroke="#3CCB7F" strokeWidth="2" />
      <Polygon points="700,160 740,195 700,230 660,195" fill="#F7D046" opacity="0.5" />
      <Circle cx="700" cy="195" r="14" fill="#2457C5" opacity="0.7" />
      <Rect x="970" y="580" width="60" height="50" rx="8" fill="#5CF2E8" fillOpacity="0.15" stroke="#5CF2E8" strokeWidth="3" />
      <Path d="M982 580 L982 562 Q1000 538 1018 562 L1018 580" stroke="#5CF2E8" strokeWidth="5" fill="none" />
      <Circle cx="600" cy="560" r="170" fill="url(#chip5)" />
      {/* chão elevado do data center */}
      <Rect x={X0} y="640" width={X1 - X0} height={Y1 - 640} fill="#0B0618" />
      {Array.from({ length: 24 }, (_, i) => (
        <Line key={i} x1={X0} y1={660 + i * 30 * (1 + i * 0.05)} x2={X1} y2={660 + i * 30 * (1 + i * 0.05)} stroke="#C77DFF" strokeWidth="1.5" opacity={Math.max(0.05, 0.3 - i * 0.012)} />
      ))}
      {Array.from({ length: 45 }, (_, i) => {
        const x0 = -2700 + i * 150;
        return <Line key={`p${i}`} x1={600 + (x0 - 600) * 0.28} y1="640" x2={600 + (x0 - 600) * 4.2} y2={Y1} stroke="#C77DFF" strokeWidth="1.2" opacity="0.12" />;
      })}
      {[-1200, -600, 1800, 2400].map((x) => (
        <Polygon key={x} points={`${x - 60},640 ${x + 60},640 ${x + 140},900 ${x - 140},900`} fill="url(#frio5)" />
      ))}
      <Ellipse cx="600" cy="740" rx="320" ry="40" fill="#C77DFF" opacity="0.12" />
      {/* pedestal com a GPU */}
      <Polygon points="520,640 680,640 720,700 480,700" fill="#1C0F38" stroke="#7B5CFF" strokeWidth="4" />
      <Rect x="530" y="500" width="140" height="120" rx="10" fill="#2A1650" stroke="#E6C2FF" strokeWidth="4" />
      <Rect x="560" y="528" width="80" height="64" rx="6" fill="#C77DFF" />
      {Array.from({ length: 7 }, (_, i) => (
        <G key={i}>
          <Line x1={538} y1={512 + i * 15} x2={516} y2={512 + i * 15} stroke="#E6C2FF" strokeWidth="3" />
          <Line x1={662} y1={512 + i * 15} x2={684} y2={512 + i * 15} stroke="#E6C2FF" strokeWidth="3" />
        </G>
      ))}
      <Polyline points="572,560 588,548 604,566 620,544 628,556" stroke="#F3E2FF" strokeWidth="3" fill="none" />
    </G>
  );
}

/** Cenário de cada era. Memorizados: o desenho é grande e não muda, então só é montado uma vez por tela. */
export const CENA_DA_ERA = {
  1: memo(CenaEra1),
  2: memo(CenaEra2),
  3: memo(CenaEra3),
  4: memo(CenaEra4),
  5: memo(CenaEra5),
} as const satisfies Readonly<Record<Periodo, unknown>>;
