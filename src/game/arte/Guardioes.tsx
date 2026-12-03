import { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, Polyline, RadialGradient, Rect, Stop } from 'react-native-svg';
import { engrenagem, NANQUIM } from './formas';

function Membro({ d, cor, largura = 11 }: { d: string; cor: string; largura?: number }) {
  return (
    <G>
      <Path d={d} stroke={NANQUIM} strokeWidth={largura + 7} strokeLinecap="round" fill="none" />
      <Path d={d} stroke={cor} strokeWidth={largura} strokeLinecap="round" fill="none" />
    </G>
  );
}

/** Bento, autômato vitoriano de latão: cartola, monóculo e um relógio no peito. viewBox 0 0 200 260. */
export function DesenhoBento({ uid }: { uid: string }) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`latao${uid}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F2C96B" />
          <Stop offset="0.5" stopColor="#C8963E" />
          <Stop offset="1" stopColor="#7E5A22" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="100" cy="251" rx="52" ry="7" fill="#000" opacity="0.4" />
      {/* pernas de pistão */}
      <Rect x="76" y="196" width="16" height="44" rx="4" fill="#8A6A35" stroke={NANQUIM} strokeWidth="4" />
      <Rect x="108" y="196" width="16" height="44" rx="4" fill="#8A6A35" stroke={NANQUIM} strokeWidth="4" />
      <Rect x="80" y="214" width="8" height="18" fill="#D9D2C2" />
      <Rect x="112" y="214" width="8" height="18" fill="#D9D2C2" />
      <Path d="M66 238 H96 V250 H62 Q60 242 66 238 Z" fill="#4A3218" stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />
      <Path d="M104 238 H134 Q140 242 138 250 H104 Z" fill="#4A3218" stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />
      {/* braços */}
      <Membro d="M60 122 Q38 150 44 182" cor="#B88A3E" />
      <Membro d="M140 122 Q162 146 158 176" cor="#B88A3E" />
      <Circle cx="44" cy="186" r="9" fill="#C8963E" stroke={NANQUIM} strokeWidth="4" />
      <Circle cx="158" cy="180" r="9" fill="#C8963E" stroke={NANQUIM} strokeWidth="4" />
      {/* tronco em barril */}
      <Path d="M58 118 Q56 98 78 94 L122 94 Q144 98 142 118 L138 198 Q100 212 62 198 Z" fill={`url(#latao${uid})`} stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />
      {[106, 130, 154, 178].map((y) => (
        <G key={y}>
          <Circle cx="66" cy={y} r="2.6" fill="#5A3E16" />
          <Circle cx="134" cy={y} r="2.6" fill="#5A3E16" />
        </G>
      ))}
      {/* relógio no peito */}
      <Circle cx="100" cy="150" r="25" fill="#F5E9C8" stroke={NANQUIM} strokeWidth="4" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <Line key={i} x1={100 + Math.cos(a) * 18} y1={150 + Math.sin(a) * 18} x2={100 + Math.cos(a) * 22} y2={150 + Math.sin(a) * 22} stroke={NANQUIM} strokeWidth="2" />
        );
      })}
      <Line x1="100" y1="150" x2="100" y2="134" stroke={NANQUIM} strokeWidth="3" strokeLinecap="round" />
      <Line x1="100" y1="150" x2="112" y2="156" stroke="#8C2F2F" strokeWidth="2.5" strokeLinecap="round" />
      <Circle cx="100" cy="150" r="3" fill={NANQUIM} />
      {/* engrenagem no ombro */}
      <Path d={engrenagem(60, 112, 17, 8)} fill="#B88A3E" stroke={NANQUIM} strokeWidth="3" />
      <Circle cx="60" cy="112" r="5" fill="#5A3E16" />
      {/* pescoço e cabeça */}
      <Rect x="90" y="86" width="20" height="12" fill="#8A6A35" stroke={NANQUIM} strokeWidth="3" />
      <Rect x="68" y="42" width="64" height="50" rx="15" fill={`url(#latao${uid})`} stroke={NANQUIM} strokeWidth="4" />
      <Circle cx="86" cy="64" r="8" fill={NANQUIM} />
      <Circle cx="86" cy="64" r="4" fill="#FFC85A" />
      <Circle cx="114" cy="64" r="8" fill={NANQUIM} />
      <Circle cx="114" cy="64" r="4" fill="#FFC85A" />
      <Circle cx="114" cy="64" r="12" fill="#FFFFFF" fillOpacity="0.18" stroke="#EAD59A" strokeWidth="3" />
      <Path d="M126 66 Q140 90 128 110" stroke="#EAD59A" strokeWidth="1.8" fill="none" strokeDasharray="3 3" />
      <Path d="M84 82 Q92 75 100 81 Q108 75 116 82 Q109 88 100 84 Q91 88 84 82 Z" fill="#5A3E1A" stroke={NANQUIM} strokeWidth="2" />
      {/* cartola */}
      <Rect x="62" y="38" width="76" height="9" rx="4" fill="#1A1410" stroke={NANQUIM} strokeWidth="3" />
      <Rect x="76" y="10" width="48" height="30" rx="3" fill="#1A1410" stroke={NANQUIM} strokeWidth="3" />
      <Rect x="76" y="30" width="48" height="7" fill="#8C2F2F" />
      <Path d="M82 14 V28" stroke="#3B302A" strokeWidth="3" />
    </G>
  );
}

/** Válvula, robô dos anos 1950: a cabeça é uma grande válvula termiônica acesa. viewBox 0 0 200 260. */
export function DesenhoValvula({ uid }: { uid: string }) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`cromo${uid}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#F4F7FC" />
          <Stop offset="0.5" stopColor="#B9C2D3" />
          <Stop offset="1" stopColor="#7D879B" />
        </LinearGradient>
        <RadialGradient id={`brasa${uid}`} cx="0.5" cy="0.55" r="0.5">
          <Stop offset="0" stopColor="#FFD39A" stopOpacity="0.95" />
          <Stop offset="0.6" stopColor="#FF8A3D" stopOpacity="0.45" />
          <Stop offset="1" stopColor="#FF8A3D" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx="100" cy="251" rx="54" ry="7" fill="#000" opacity="0.4" />
      {/* base com rodas */}
      <Rect x="58" y="212" width="84" height="30" rx="15" fill="#3A3F4A" stroke={NANQUIM} strokeWidth="4" />
      {[76, 100, 124].map((x) => (
        <Circle key={x} cx={x} cy="227" r="9" fill="#232731" stroke="#9AA3B5" strokeWidth="3" />
      ))}
      {/* braços de mola */}
      <Polyline points="60,140 50,146 58,152 48,158 56,164 46,170 54,176" stroke={NANQUIM} strokeWidth="6" fill="none" strokeLinejoin="round" />
      <Polyline points="60,140 50,146 58,152 48,158 56,164 46,170 54,176" stroke="#B9C2D3" strokeWidth="3" fill="none" strokeLinejoin="round" />
      <Path d="M54 176 Q36 184 44 198 M54 176 Q62 192 52 200" stroke={NANQUIM} strokeWidth="5" fill="none" strokeLinecap="round" />
      <Polyline points="140,140 150,146 142,152 152,158 144,164 154,170 146,176" stroke={NANQUIM} strokeWidth="6" fill="none" strokeLinejoin="round" />
      <Polyline points="140,140 150,146 142,152 152,158 144,164 154,170 146,176" stroke="#B9C2D3" strokeWidth="3" fill="none" strokeLinejoin="round" />
      <Path d="M146 176 Q164 184 156 198 M146 176 Q138 192 148 200" stroke={NANQUIM} strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* corpo cromado */}
      <Rect x="58" y="116" width="84" height="98" rx="18" fill={`url(#cromo${uid})`} stroke={NANQUIM} strokeWidth="4" />
      <Rect x="70" y="130" width="60" height="38" rx="6" fill="#0E2A22" stroke={NANQUIM} strokeWidth="3" />
      <Polyline points="74,152 82,152 86,140 92,162 98,146 104,156 110,150 126,150" stroke="#7CFF9B" strokeWidth="2.5" fill="none" />
      <Circle cx="78" cy="136" r="2.5" fill="#7CFF9B" />
      {[80, 100, 120].map((x, i) => (
        <G key={x}>
          <Circle cx={x} cy="188" r="8" fill="#E2E7F0" stroke={NANQUIM} strokeWidth="3" />
          <Line x1={x} y1="188" x2={x + (i - 1) * 4} y2="182" stroke="#C0392B" strokeWidth="2.5" strokeLinecap="round" />
        </G>
      ))}
      <Rect x="74" y="202" width="52" height="5" rx="2" fill="#5D6577" />
      {/* soquete e válvula (cabeça) */}
      <Rect x="74" y="98" width="52" height="20" rx="4" fill="#2B2F38" stroke={NANQUIM} strokeWidth="4" />
      {[82, 94, 106, 118].map((x) => (
        <Rect key={x} x={x - 1.5} y="112" width="3" height="10" fill="#C9A15B" />
      ))}
      <Ellipse cx="100" cy="62" rx="46" ry="44" fill={`url(#brasa${uid})`} />
      <Path d="M70 100 L70 58 Q70 20 100 20 Q130 20 130 58 L130 100 Z" fill="#CFF7FF" fillOpacity="0.22" stroke={NANQUIM} strokeWidth="4" />
      <Path d="M86 50 L92 42 L98 50 L104 42 L110 50 L114 44" stroke="#FFB347" strokeWidth="2.5" fill="none" />
      <Ellipse cx="89" cy="66" rx="6" ry="7" fill="#FFB347" />
      <Ellipse cx="111" cy="66" rx="6" ry="7" fill="#FFB347" />
      <Circle cx="89" cy="66" r="2.5" fill="#FFF4D6" />
      <Circle cx="111" cy="66" r="2.5" fill="#FFF4D6" />
      <Path d="M88 82 Q100 92 112 82" stroke="#FFB347" strokeWidth="3" strokeLinecap="round" fill="none" />
      <Path d="M78 40 Q80 28 92 24" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
      <Circle cx="100" cy="17" r="5" fill="#C9A15B" stroke={NANQUIM} strokeWidth="3" />
    </G>
  );
}

/** Patinha, robô-pato inspirado no Patinho Feio (USP, 1972), com broche do Brasil. viewBox 0 0 200 260. */
export function DesenhoPatinha({ uid }: { uid: string }) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`bege${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F5EAD0" />
          <Stop offset="1" stopColor="#C4AF84" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="100" cy="251" rx="56" ry="7" fill="#000" opacity="0.4" />
      {/* pés */}
      <Path d="M70 236 L62 250 L72 246 L78 252 L84 246 L92 250 L86 236 Z" fill="#FF9B3D" stroke={NANQUIM} strokeWidth="3.5" strokeLinejoin="round" />
      <Path d="M112 236 L106 250 L114 246 L120 252 L126 246 L136 250 L128 236 Z" fill="#FF9B3D" stroke={NANQUIM} strokeWidth="3.5" strokeLinejoin="round" />
      <Rect x="74" y="212" width="8" height="26" fill="#FF9B3D" stroke={NANQUIM} strokeWidth="3" />
      <Rect x="116" y="212" width="8" height="26" fill="#FF9B3D" stroke={NANQUIM} strokeWidth="3" />
      {/* rabinho */}
      <Path d="M156 164 L176 140 L172 170 Z" fill={`url(#bege${uid})`} stroke={NANQUIM} strokeWidth="4" strokeLinejoin="round" />
      {/* corpo de computador */}
      <Ellipse cx="100" cy="174" rx="64" ry="48" fill={`url(#bege${uid})`} stroke={NANQUIM} strokeWidth="4" />
      <Path d="M48 168 Q42 192 66 204 Q60 182 72 168 Z" fill="#D9C9A3" stroke={NANQUIM} strokeWidth="3.5" strokeLinejoin="round" />
      {[176, 184, 192].map((y) => (
        <Line key={y} x1="56" y1={y} x2="66" y2={y + 2} stroke="#8F7B55" strokeWidth="2" />
      ))}
      <Rect x="72" y="160" width="62" height="32" rx="6" fill="#3B3328" stroke={NANQUIM} strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <G key={i}>
          <Rect x={78 + i * 9} y="176" width="5" height="10" rx="1.5" fill="#B9AE98" />
          <Line x1={80.5 + i * 9} y1="178" x2={80.5 + i * 9} y2={i % 2 ? 170 : 186} stroke="#E8E1D0" strokeWidth="2.5" strokeLinecap="round" />
          <Circle cx={80.5 + i * 9} cy="166" r="2.3" fill={i % 3 === 0 ? '#FF5A4F' : i % 3 === 1 ? '#6EE7A8' : '#FFD166'} />
        </G>
      ))}
      {/* broche do Brasil */}
      <Circle cx="142" cy="148" r="10" fill="#3CCB7F" stroke={NANQUIM} strokeWidth="2.5" />
      <Polygon points="142,141 150,148 142,155 134,148" fill="#F7D046" />
      <Circle cx="142" cy="148" r="3.2" fill="#2457C5" />
      {/* pescoço e cabeça */}
      <Rect x="88" y="110" width="24" height="22" fill="#D9C9A3" stroke={NANQUIM} strokeWidth="3.5" />
      <Rect x="70" y="54" width="62" height="60" rx="20" fill={`url(#bege${uid})`} stroke={NANQUIM} strokeWidth="4" />
      <Rect x="78" y="64" width="44" height="34" rx="8" fill="#10261A" stroke={NANQUIM} strokeWidth="3" />
      <Rect x="86" y="74" width="8" height="8" fill="#7CFF9B" />
      <Rect x="106" y="74" width="8" height="8" fill="#7CFF9B" />
      <Rect x="88" y="76" width="3" height="3" fill="#E9FFEF" />
      <Rect x="108" y="76" width="3" height="3" fill="#E9FFEF" />
      <Rect x="83" y="88" width="5" height="3" fill="#FF8FA3" opacity="0.8" />
      <Rect x="112" y="88" width="5" height="3" fill="#FF8FA3" opacity="0.8" />
      <Path d="M130 82 L160 88 L130 96 Z" fill="#FF9B3D" stroke={NANQUIM} strokeWidth="3.5" strokeLinejoin="round" />
      <Path d="M130 96 L152 96 L130 104 Z" fill="#E07B22" stroke={NANQUIM} strokeWidth="3" strokeLinejoin="round" />
      <Path d="M100 54 Q96 38 108 36 Q116 36 112 46" stroke={NANQUIM} strokeWidth="4" fill="none" strokeLinecap="round" />
      <Circle cx="112" cy="46" r="4" fill="#FF5A4F" stroke={NANQUIM} strokeWidth="2.5" />
    </G>
  );
}

/** Byte, cão-robô dos anos 1990: cabeça de monitor CRT, orelhas de disquete, rabo de cabo de rede. viewBox 0 0 200 260. */
export function DesenhoByte({ uid }: { uid: string }) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`gab${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ECE6D6" />
          <Stop offset="1" stopColor="#B8B09C" />
        </LinearGradient>
        <RadialGradient id={`tela${uid}`} cx="0.5" cy="0.5" r="0.6">
          <Stop offset="0" stopColor="#0F3358" />
          <Stop offset="1" stopColor="#04101E" />
        </RadialGradient>
      </Defs>
      <Ellipse cx="102" cy="251" rx="58" ry="7" fill="#000" opacity="0.4" />
      {/* rabo de cabo */}
      <Path d="M150 178 Q176 168 172 146 Q168 126 184 118" stroke={NANQUIM} strokeWidth="9" fill="none" strokeLinecap="round" />
      <Path d="M150 178 Q176 168 172 146 Q168 126 184 118" stroke="#2E7BD6" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Rect x="178" y="106" width="14" height="16" rx="2" fill="#D8E6F5" stroke={NANQUIM} strokeWidth="3" transform="rotate(20 185 114)" />
      {/* patas */}
      {[66, 88, 114, 136].map((x) => (
        <G key={x}>
          <Rect x={x - 8} y="200" width="16" height="38" rx="7" fill="#5A6273" stroke={NANQUIM} strokeWidth="3.5" />
          <Ellipse cx={x} cy="240" rx="11" ry="6" fill="#3B4150" stroke={NANQUIM} strokeWidth="3" />
        </G>
      ))}
      {/* corpo de gabinete com teclas */}
      <Rect x="52" y="146" width="104" height="64" rx="16" fill="#8E96A6" stroke={NANQUIM} strokeWidth="4" />
      {Array.from({ length: 3 }, (_, l) =>
        Array.from({ length: 7 }, (_, c) => (
          <Rect key={`${l}-${c}`} x={64 + c * 12} y={168 + l * 10} width="9" height="7" rx="1.5" fill="#C9CED8" opacity="0.9" />
        )),
      )}
      {['#6EE7A8', '#FFD166', '#6EE7A8'].map((cor, i) => (
        <Circle key={i} cx={66 + i * 10} cy="157" r="3" fill={cor} />
      ))}
      {/* coleira */}
      <Rect x="70" y="136" width="64" height="12" rx="5" fill="#FF5A4F" stroke={NANQUIM} strokeWidth="3" />
      <Circle cx="102" cy="152" r="7" fill="#F7D046" stroke={NANQUIM} strokeWidth="2.5" />
      <Path d="M99 152 Q99 149 102 149 Q105 149 105 152 Q105 155 102 155" stroke={NANQUIM} strokeWidth="1.6" fill="none" />
      {/* orelhas de disquete */}
      <G transform="rotate(-22 58 56)">
        <Rect x="40" y="38" width="34" height="34" rx="3" fill="#2E7BD6" stroke={NANQUIM} strokeWidth="3.5" />
        <Rect x="48" y="38" width="16" height="11" fill="#C9CED8" stroke={NANQUIM} strokeWidth="2" />
        <Rect x="46" y="56" width="22" height="12" fill="#F5F5F0" />
      </G>
      <G transform="rotate(22 146 56)">
        <Rect x="128" y="38" width="34" height="34" rx="3" fill="#2E7BD6" stroke={NANQUIM} strokeWidth="3.5" />
        <Rect x="136" y="38" width="16" height="11" fill="#C9CED8" stroke={NANQUIM} strokeWidth="2" />
        <Rect x="134" y="56" width="22" height="12" fill="#F5F5F0" />
      </G>
      {/* cabeça CRT */}
      <Path d="M84 132 L120 132 L114 144 L90 144 Z" fill="#9A927E" stroke={NANQUIM} strokeWidth="3" />
      <Rect x="56" y="54" width="92" height="80" rx="15" fill={`url(#gab${uid})`} stroke={NANQUIM} strokeWidth="4" />
      <Rect x="66" y="64" width="72" height="56" rx="11" fill={`url(#tela${uid})`} stroke={NANQUIM} strokeWidth="3" />
      <Rect x="80" y="80" width="11" height="11" fill="#3DB8FF" />
      <Rect x="114" y="80" width="11" height="11" fill="#3DB8FF" />
      <Rect x="83" y="82" width="4" height="4" fill="#E1F5FF" />
      <Rect x="117" y="82" width="4" height="4" fill="#E1F5FF" />
      <Rect x="92" y="102" width="5" height="5" fill="#3DB8FF" />
      <Rect x="97" y="106" width="11" height="5" fill="#3DB8FF" />
      <Rect x="108" y="102" width="5" height="5" fill="#3DB8FF" />
      <Path d="M72 70 Q76 66 86 66" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.5" />
      <Circle cx="138" cy="128" r="2.6" fill="#6EE7A8" />
    </G>
  );
}

/** Lumen, uma água-viva de luz feita de redes neurais. viewBox 0 0 200 260. */
export function DesenhoLumen({ uid }: { uid: string }) {
  const nos = [
    [72, 96], [92, 76], [118, 78], [134, 100], [100, 100], [84, 112], [116, 114], [100, 62],
  ];
  const ligacoes = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 5], [4, 6], [1, 7], [2, 7], [5, 0], [6, 3]];
  return (
    <G>
      <Defs>
        <RadialGradient id={`aura${uid}`} cx="0.5" cy="0.4" r="0.5">
          <Stop offset="0" stopColor="#C77DFF" stopOpacity="0.5" />
          <Stop offset="1" stopColor="#C77DFF" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={`cupula${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F3E2FF" stopOpacity="0.95" />
          <Stop offset="1" stopColor="#7B5CFF" stopOpacity="0.55" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="100" cy="120" rx="98" ry="118" fill={`url(#aura${uid})`} />
      {/* tentáculos com neurônios */}
      {[56, 78, 100, 122, 144].map((x, i) => {
        const d = `M${x} 124 Q${x + (i % 2 ? 14 : -14)} 160 ${x} 192 Q${x + (i % 2 ? -12 : 12)} 220 ${x + (i - 2) * 6} 248`;
        return (
          <G key={x}>
            <Path d={d} stroke="#C77DFF" strokeWidth="4" fill="none" opacity="0.85" strokeLinecap="round" />
            <Circle cx={x} cy={192} r="4.5" fill="#F3E2FF" />
            <Circle cx={x + (i - 2) * 6} cy={248} r="3.5" fill="#F3E2FF" opacity="0.8" />
          </G>
        );
      })}
      {/* cúpula */}
      <Path d="M38 122 Q38 38 100 38 Q162 38 162 122 Q132 134 100 130 Q68 134 38 122 Z" fill={`url(#cupula${uid})`} stroke="#FBF2FF" strokeWidth="3" />
      {ligacoes.map(([a, b], i) => (
        <Line key={i} x1={nos[a][0]} y1={nos[a][1]} x2={nos[b][0]} y2={nos[b][1]} stroke="#FFFFFF" strokeWidth="1.6" opacity="0.55" />
      ))}
      {nos.map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={i === 4 ? 6 : 3.5} fill="#FFFFFF" opacity={i === 4 ? 1 : 0.85} />
      ))}
      <Ellipse cx="84" cy="94" rx="6" ry="8" fill="#1C0F38" />
      <Ellipse cx="116" cy="94" rx="6" ry="8" fill="#1C0F38" />
      <Circle cx="86" cy="91" r="2.2" fill="#FFFFFF" />
      <Circle cx="118" cy="91" r="2.2" fill="#FFFFFF" />
      <Path d="M92 110 Q100 116 108 110" stroke="#1C0F38" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <Path d="M58 72 Q66 52 86 46" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.6" />
    </G>
  );
}
