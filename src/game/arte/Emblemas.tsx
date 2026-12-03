import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { engrenagem } from './formas';

export type EmblemaId = 1 | 2 | 3 | 4 | 5 | 'nucleo';

/** Ícone de cada portal no mapa (viewBox 0 0 100 100), desenhado na cor da era. */
export function Emblema({ id, cor, tamanho }: { id: EmblemaId; cor: string; tamanho: number }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 100 100">
      <G>
        {id === 1 ? (
          <G>
            <Path d={engrenagem(50, 50, 34, 10, 8)} fill="none" stroke={cor} strokeWidth="5" strokeLinejoin="round" />
            <Circle cx="50" cy="50" r="11" fill="none" stroke={cor} strokeWidth="5" />
          </G>
        ) : null}
        {id === 2 ? (
          <G>
            <Path d="M32 72 L32 38 Q32 14 50 14 Q68 14 68 38 L68 72 Z" fill="none" stroke={cor} strokeWidth="5" />
            <Path d="M40 40 L45 32 L50 40 L55 32 L60 40" stroke={cor} strokeWidth="4" fill="none" />
            <Rect x="28" y="72" width="44" height="12" rx="3" fill={cor} />
            <Line x1="40" y1="84" x2="40" y2="92" stroke={cor} strokeWidth="4" />
            <Line x1="60" y1="84" x2="60" y2="92" stroke={cor} strokeWidth="4" />
          </G>
        ) : null}
        {id === 3 ? (
          <G>
            <Rect x="16" y="26" width="68" height="48" rx="8" fill="none" stroke={cor} strokeWidth="5" />
            {[30, 50, 70].map((x, i) => (
              <G key={x}>
                <Circle cx={x} cy="40" r="4" fill={cor} />
                <Line x1={x} y1="64" x2={x} y2={i % 2 ? 50 : 58} stroke={cor} strokeWidth="5" strokeLinecap="round" />
              </G>
            ))}
          </G>
        ) : null}
        {id === 4 ? (
          <G>
            <Circle cx="50" cy="50" r="34" fill="none" stroke={cor} strokeWidth="5" />
            <Ellipse cx="50" cy="50" rx="15" ry="34" fill="none" stroke={cor} strokeWidth="4" />
            <Line x1="16" y1="50" x2="84" y2="50" stroke={cor} strokeWidth="4" />
            <Path d="M22 32 Q50 40 78 32 M22 68 Q50 60 78 68" stroke={cor} strokeWidth="4" fill="none" />
          </G>
        ) : null}
        {id === 5 ? (
          <G>
            {[[50, 18], [22, 50], [78, 50], [36, 82], [64, 82], [50, 50]].map(([x, y], i, nos) => (
              <G key={i}>
                {i < 5 ? <Line x1={x} y1={y} x2={nos[5][0]} y2={nos[5][1]} stroke={cor} strokeWidth="4" /> : null}
                <Circle cx={x} cy={y} r={i === 5 ? 10 : 7} fill={cor} />
              </G>
            ))}
          </G>
        ) : null}
        {id === 'nucleo' ? (
          <G>
            <Ellipse cx="50" cy="50" rx="38" ry="22" fill="none" stroke={cor} strokeWidth="5" />
            <Circle cx="50" cy="50" r="13" fill={cor} />
            <Ellipse cx="50" cy="50" rx="3.5" ry="11" fill="#14060C" />
          </G>
        ) : null}
      </G>
    </Svg>
  );
}
