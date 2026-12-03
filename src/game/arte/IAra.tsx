import { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

/** Faixas horizontais (de 26 px) que somem com a memória corrompida, na ordem em que voltam. */
const FAIXAS_FALTANDO = [3, 6, 1, 8, 4];

/**
 * IAra, a guia holográfica. Inspirada na Iara do folclore brasileiro: os cabelos fluem como
 * água feita de dados. `estagio` vai de 0 (memória apagada, cheia de falhas) a 5 (completa).
 * viewBox 0 0 200 260.
 */
export function DesenhoIAra({ uid, estagio }: { uid: string; estagio: number }) {
  const nivel = Math.max(0, Math.min(5, Math.round(estagio)));
  const faltando = FAIXAS_FALTANDO.slice(0, 5 - nivel);
  const faixas = Array.from({ length: 10 }, (_, i) => i);
  const corpoOpacidade = 0.55 + nivel * 0.09;

  const figura = (tom: string, opacidade: number) => (
    <G opacity={opacidade}>
      {/* cabelos de água */}
      {[
        'M78 52 Q46 86 64 124 Q82 162 52 204 Q40 222 50 244',
        'M84 46 Q60 92 80 132 Q96 170 74 214',
        'M120 50 Q150 88 134 126 Q118 166 146 206 Q156 224 148 244',
        'M114 46 Q138 96 120 136 Q106 172 128 216',
        'M100 36 Q72 28 70 56',
        'M100 36 Q130 28 132 58',
      ].map((d, i) => (
        <Path key={i} d={d} stroke={tom} strokeWidth={i < 4 ? 9 - (i % 2) * 3 : 7} strokeLinecap="round" fill="none" opacity={0.7} />
      ))}
      {/* corpo flutuante */}
      <Path
        d="M100 96 Q72 108 68 148 Q62 200 82 254 L118 254 Q138 200 132 148 Q128 108 100 96 Z"
        fill={`url(#corpo${uid})`}
        stroke="#E6FFFD"
        strokeWidth="2.5"
      />
      <Path d="M70 132 Q50 150 56 178" stroke={tom} strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.8" />
      <Path d="M130 132 Q150 150 144 178" stroke={tom} strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.8" />
      <Path d="M86 150 Q100 160 114 150 M84 176 Q100 186 116 176 M86 204 Q100 214 114 204" stroke="#E6FFFD" strokeWidth="2" fill="none" opacity="0.45" />
      {/* cabeça */}
      <Ellipse cx="100" cy="66" rx="25" ry="29" fill="#D6FFFB" fillOpacity="0.92" stroke="#FFFFFF" strokeWidth="2.5" />
      <Ellipse cx="90" cy="68" rx="3.4" ry="5.6" fill="#0B3B48" />
      <Ellipse cx="110" cy="68" rx="3.4" ry="5.6" fill="#0B3B48" />
      <Circle cx="91" cy="66" r="1.3" fill="#FFFFFF" />
      <Circle cx="111" cy="66" r="1.3" fill="#FFFFFF" />
      <Path d="M94 82 Q100 86 106 82" stroke="#0B3B48" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      {/* tiara de dados: cresce com a memória */}
      {Array.from({ length: 3 + nivel * 2 }, (_, i) => {
        const total = 3 + nivel * 2;
        const a = Math.PI * (1.15 + (0.7 * i) / Math.max(total - 1, 1));
        return <Circle key={i} cx={100 + Math.cos(a) * 34} cy={64 + Math.sin(a) * 38} r={2.2} fill="#FFFFFF" />;
      })}
    </G>
  );

  return (
    <G>
      <Defs>
        <LinearGradient id={`corpo${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#B9FFF8" stopOpacity={corpoOpacidade} />
          <Stop offset="0.6" stopColor="#5CF2E8" stopOpacity={corpoOpacidade * 0.55} />
          <Stop offset="1" stopColor="#5CF2E8" stopOpacity="0" />
        </LinearGradient>
        <RadialGradient id={`aura${uid}`} cx="0.5" cy="0.45" r="0.5">
          <Stop offset="0" stopColor="#5CF2E8" stopOpacity={0.25 + nivel * 0.05} />
          <Stop offset="1" stopColor="#5CF2E8" stopOpacity="0" />
        </RadialGradient>
        <ClipPath id={`visivel${uid}`}>
          {faixas
            .filter((f) => !faltando.includes(f))
            .map((f) => (
              <Rect key={f} x="0" y={f * 26} width="200" height="26" />
            ))}
        </ClipPath>
        <ClipPath id={`falha${uid}`}>
          {faltando.map((f) => (
            <Rect key={f} x="0" y={f * 26} width="200" height="26" />
          ))}
        </ClipPath>
      </Defs>

      <Ellipse cx="100" cy="130" rx="96" ry="128" fill={`url(#aura${uid})`} />
      {nivel < 5 ? (
        <G transform="translate(-4 0)" opacity={0.35}>
          {figura('#FF4FD8', 0.6)}
        </G>
      ) : null}
      <G clipPath={`url(#visivel${uid})`}>{figura('#7FF7EF', 1)}</G>
      {faltando.length > 0 ? (
        <G clipPath={`url(#falha${uid})`} transform="translate(14 0)">
          {figura('#FF4FD8', 0.45)}
        </G>
      ) : null}
      {/* linhas de varredura do holograma */}
      {Array.from({ length: 26 }, (_, i) => (
        <Line key={i} x1="44" x2="156" y1={36 + i * 8.5} y2={36 + i * 8.5} stroke="#0B0E1A" strokeWidth="1.2" opacity="0.18" />
      ))}
    </G>
  );
}
