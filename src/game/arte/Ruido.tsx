import { ClipPath, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { aleatorioComSemente, contornoIrregular } from './formas';

const CONTORNO = contornoIrregular(130, 132, 96, 26, 46, 77);

/** Pedaços de estática dentro do corpo do Ruído, calculados uma vez. */
const ESTATICA = (() => {
  const rnd = aleatorioComSemente(4242);
  const tons = ['#3B3B46', '#6E6E7A', '#9C9CA8', '#24232C', '#C9C9D2'];
  return Array.from({ length: 110 }, () => ({
    x: 30 + rnd() * 200,
    y: 34 + rnd() * 196,
    w: 3 + rnd() * 16,
    h: 2 + rnd() * 4,
    cor: tons[Math.floor(rnd() * tons.length)],
    o: 0.25 + rnd() * 0.5,
  }));
})();

const OLHOS = [
  { x: 82, y: 92, rx: 9, ry: 6 },
  { x: 182, y: 96, rx: 11, ry: 7 },
  { x: 64, y: 140, rx: 6, ry: 4 },
  { x: 196, y: 146, rx: 7, ry: 5 },
  { x: 106, y: 62, rx: 5, ry: 3.5 },
  { x: 160, y: 58, rx: 6, ry: 4 },
];

/**
 * O Ruído: criatura de dados corrompidos, feita de estática, com muitos olhos vermelhos.
 * `ferido` pisca o corpo em branco quando leva um golpe. viewBox 0 0 260 260.
 */
export function DesenhoRuido({ uid, ferido = false }: { uid: string; ferido?: boolean }) {
  return (
    <G>
      <Defs>
        <RadialGradient id={`aura${uid}`} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FF3B5C" stopOpacity="0.45" />
          <Stop offset="1" stopColor="#FF3B5C" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={`olho${uid}`} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FFE1E7" />
          <Stop offset="0.45" stopColor="#FF3B5C" />
          <Stop offset="1" stopColor="#8A0F26" />
        </RadialGradient>
        <ClipPath id={`corpo${uid}`}>
          <Path d={CONTORNO} />
        </ClipPath>
      </Defs>

      <Ellipse cx="130" cy="134" rx="128" ry="124" fill={`url(#aura${uid})`} />
      {/* aberração cromática */}
      <Path d={CONTORNO} fill="none" stroke="#38E8FF" strokeWidth="3" opacity="0.55" transform="translate(-7 2)" />
      <Path d={CONTORNO} fill="none" stroke="#FF2FD0" strokeWidth="3" opacity="0.55" transform="translate(7 -2)" />
      <Path d={CONTORNO} fill={ferido ? '#FFFFFF' : '#14060C'} stroke="#FF3B5C" strokeWidth="3.5" />

      <G clipPath={`url(#corpo${uid})`} opacity={ferido ? 0.2 : 1}>
        {ESTATICA.map((e, i) => (
          <Rect key={i} x={e.x} y={e.y} width={e.w} height={e.h} fill={e.cor} opacity={e.o} />
        ))}
        {/* boca serrilhada */}
        <Path d="M66 168 Q130 222 194 168 Q130 200 66 168 Z" fill="#050208" />
        <Path
          d="M70 170 L82 188 L94 176 L106 196 L118 180 L130 200 L142 180 L154 196 L166 176 L178 188 L190 170"
          stroke="#F5E9F0"
          strokeWidth="3.5"
          strokeLinejoin="round"
          fill="none"
        />
      </G>

      {/* olho principal */}
      <Ellipse cx="130" cy="116" rx="30" ry="21" fill="#050208" stroke="#FF3B5C" strokeWidth="3" />
      <Ellipse cx="130" cy="116" rx="24" ry="16" fill={`url(#olho${uid})`} />
      <Ellipse cx="130" cy="116" rx="5" ry="14" fill="#050208" />
      <Ellipse cx="122" cy="109" rx="4" ry="3" fill="#FFFFFF" opacity="0.9" />
      {OLHOS.map((o, i) => (
        <G key={i}>
          <Ellipse cx={o.x} cy={o.y} rx={o.rx + 2} ry={o.ry + 2} fill="#050208" />
          <Ellipse cx={o.x} cy={o.y} rx={o.rx} ry={o.ry} fill="#FF3B5C" />
          <Ellipse cx={o.x} cy={o.y} rx={o.rx * 0.3} ry={o.ry * 0.8} fill="#050208" />
        </G>
      ))}
      {/* fiapos de estática saindo do corpo */}
      {[
        'M40 120 L18 112 L28 104 L8 92',
        'M222 126 L246 118 L236 110 L256 100',
        'M96 40 L88 18 L100 24 L94 4',
        'M170 40 L180 16 L186 30 L198 10',
      ].map((d, i) => (
        <Path key={i} d={d} stroke="#FF3B5C" strokeWidth="2.5" fill="none" opacity="0.8" />
      ))}
    </G>
  );
}
