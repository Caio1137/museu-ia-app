import { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { NANQUIM } from './formas';

/** Membro com contorno: um traço grosso de nanquim por baixo e a cor por cima. */
function Membro({ d, cor, largura = 12 }: { d: string; cor: string; largura?: number }) {
  return (
    <G>
      <Path d={d} stroke={NANQUIM} strokeWidth={largura + 7} strokeLinecap="round" fill="none" />
      <Path d={d} stroke={cor} strokeWidth={largura} strokeLinecap="round" fill="none" />
    </G>
  );
}

/**
 * Nico, o estagiário do turno da noite: capa de chuva amarela, cachecol,
 * óculos redondos e a lanterna do museu (a luz que espanta o Ruído). viewBox 0 0 200 260.
 */
export function DesenhoNico({ uid }: { uid: string }) {
  return (
    <G>
      <Defs>
        <RadialGradient id={`luz${uid}`} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FFE6A8" stopOpacity="0.95" />
          <Stop offset="0.35" stopColor="#FFB547" stopOpacity="0.4" />
          <Stop offset="1" stopColor="#FFB547" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={`capa${uid}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFD066" />
          <Stop offset="0.55" stopColor="#F2B33D" />
          <Stop offset="1" stopColor="#C98418" />
        </LinearGradient>
      </Defs>

      <Ellipse cx="100" cy="250" rx="54" ry="8" fill="#000" opacity="0.4" />
      <Circle cx="160" cy="176" r="66" fill={`url(#luz${uid})`} />

      {/* pernas e botas */}
      <Path d="M80 204 L78 240 L97 240 L99 204 Z" fill="#283152" stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />
      <Path d="M102 204 L104 240 L123 240 L121 204 Z" fill="#283152" stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />
      <Path d="M70 236 H99 Q104 248 96 249 H70 Q64 243 70 236 Z" fill="#5A3523" stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />
      <Path d="M103 236 H131 Q137 243 131 249 H105 Q98 248 103 236 Z" fill="#5A3523" stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />

      {/* braço que fica atrás */}
      <Membro d="M66 138 Q46 164 52 192" cor="#E7A62C" />
      <Circle cx="53" cy="195" r="8" fill="#F1C9A5" stroke={NANQUIM} strokeWidth="4" />

      {/* capa de chuva */}
      <Path
        d="M62 128 Q100 112 138 128 L152 210 Q100 224 48 210 Z"
        fill={`url(#capa${uid})`}
        stroke={NANQUIM}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <Path d="M58 196 Q100 208 142 196" stroke="#B8741A" strokeWidth="3" fill="none" opacity="0.7" />
      <Path d="M100 126 L100 214" stroke="#A9670F" strokeWidth="3" />
      <Circle cx="92" cy="150" r="3.5" fill={NANQUIM} />
      <Circle cx="92" cy="172" r="3.5" fill={NANQUIM} />
      <Circle cx="92" cy="194" r="3.5" fill={NANQUIM} />
      <Rect x="108" y="160" width="22" height="16" rx="3" fill="#E6A12E" stroke={NANQUIM} strokeWidth="3" />
      <Path d="M112 164 H126" stroke="#FFF3D0" strokeWidth="2" opacity="0.8" />

      {/* braço com a lanterna */}
      <Membro d="M134 136 Q158 148 158 168" cor="#E7A62C" />

      {/* lanterna */}
      <Path d="M150 170 Q158 152 166 170" stroke={NANQUIM} strokeWidth="3.5" fill="none" />
      <Rect x="146" y="168" width="24" height="7" rx="2" fill="#6B4A2A" stroke={NANQUIM} strokeWidth="3" />
      <Rect x="147" y="175" width="22" height="26" rx="4" fill="#FFD27A" stroke={NANQUIM} strokeWidth="3.5" />
      <Rect x="152" y="179" width="12" height="18" rx="3" fill="#FFF6D8" />
      <Path d="M158 181 Q162 188 158 194 Q154 188 158 181 Z" fill="#FF9F1C" />
      <Rect x="146" y="200" width="24" height="6" rx="2" fill="#6B4A2A" stroke={NANQUIM} strokeWidth="3" />
      <Circle cx="158" cy="166" r="8" fill="#F1C9A5" stroke={NANQUIM} strokeWidth="4" />

      {/* cachecol */}
      <Path d="M66 122 Q100 140 134 122 L134 136 Q100 152 66 136 Z" fill="#2BB3A8" stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />
      <Path d="M114 138 L124 178 L110 176 L104 142 Z" fill="#2BB3A8" stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />
      <Path d="M108 168 L122 170" stroke="#1C7F77" strokeWidth="3" />

      {/* cabeça */}
      <Circle cx="56" cy="86" r="9" fill="#F1C9A5" stroke={NANQUIM} strokeWidth="4" />
      <Circle cx="144" cy="86" r="9" fill="#F1C9A5" stroke={NANQUIM} strokeWidth="4" />
      <Circle cx="100" cy="80" r="46" fill="#F1C9A5" stroke={NANQUIM} strokeWidth="4" />
      <Path
        d="M56 76 Q56 30 100 30 Q146 30 146 72 Q134 58 122 62 Q114 46 98 56 Q84 46 76 62 Q64 60 56 76 Z"
        fill="#3A2418"
        stroke={NANQUIM}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <Path d="M96 32 Q100 12 118 14 Q106 22 110 34" fill="#3A2418" stroke={NANQUIM} strokeWidth="3.5" strokeLinejoin="round" />
      <Path d="M70 46 Q82 38 92 42" stroke="#5C3A26" strokeWidth="3" fill="none" />

      {/* óculos e rosto */}
      <Circle cx="82" cy="88" r="15" fill="#DDF3FF" fillOpacity="0.35" stroke={NANQUIM} strokeWidth="4" />
      <Circle cx="118" cy="88" r="15" fill="#DDF3FF" fillOpacity="0.35" stroke={NANQUIM} strokeWidth="4" />
      <Path d="M97 88 H103" stroke={NANQUIM} strokeWidth="4" />
      <Ellipse cx="84" cy="90" rx="4.5" ry="5.5" fill={NANQUIM} />
      <Ellipse cx="116" cy="90" rx="4.5" ry="5.5" fill={NANQUIM} />
      <Circle cx="85.5" cy="88" r="1.6" fill="#FFFFFF" />
      <Circle cx="117.5" cy="88" r="1.6" fill="#FFFFFF" />
      <Path d="M73 82 Q76 77 82 76" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.85" />
      <Path d="M109 82 Q112 77 118 76" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.85" />
      <Path d="M74 70 Q82 66 90 70" stroke={NANQUIM} strokeWidth="3" strokeLinecap="round" fill="none" />
      <Path d="M110 70 Q118 66 126 70" stroke={NANQUIM} strokeWidth="3" strokeLinecap="round" fill="none" />
      <Ellipse cx="70" cy="106" rx="6.5" ry="3.5" fill="#E8907F" opacity="0.6" />
      <Ellipse cx="130" cy="106" rx="6.5" ry="3.5" fill="#E8907F" opacity="0.6" />
      <Path d="M91 110 Q100 118 109 110" stroke={NANQUIM} strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </G>
  );
}
