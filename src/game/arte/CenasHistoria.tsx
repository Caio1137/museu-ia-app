import { memo } from 'react';
import { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { CenaHistoria } from '../../data/historia';
import { corDaEra } from '../../theme/tema';
import { contornoIrregular, pontosEspalhados } from './formas';

/** Fachada do museu, à noite na tempestade ou ao amanhecer. Palco 1200 x 900. */
function CenaMuseuDesenho({ amanhecer = false, letreiro = true }: { amanhecer?: boolean; letreiro?: boolean }) {
  const chuva = pontosEspalhados(90, 9, { x: 0, y: 0, largura: 1260, altura: 900 });
  const estrelas = pontosEspalhados(50, 4, { x: 0, y: 0, largura: 1200, altura: 360 });
  const janelas = Array.from({ length: 8 }, (_, i) => i);
  return (
    <G>
      <Defs>
        <LinearGradient id={amanhecer ? 'ceuAmanhecer' : 'ceuNoite'} x1="0" y1="0" x2="0" y2="1">
          {(amanhecer
            ? [
                ['0', '#2B2A5A'],
                ['0.55', '#E9876B'],
                ['1', '#FFD08A'],
              ]
            : [
                ['0', '#05070F'],
                ['0.7', '#141E3C'],
                ['1', '#1E2A4E'],
              ]
          ).map(([offset, cor]) => (
            <Stop key={offset} offset={offset} stopColor={cor} />
          ))}
        </LinearGradient>
        <RadialGradient id="astro" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={amanhecer ? '#FFE6A8' : '#F4F0FF'} stopOpacity="0.55" />
          <Stop offset="1" stopColor={amanhecer ? '#FFE6A8' : '#F4F0FF'} stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="pedra" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={amanhecer ? '#5A4A5E' : '#2A3150'} />
          <Stop offset="1" stopColor={amanhecer ? '#2E2438' : '#121730'} />
        </LinearGradient>
      </Defs>
      <Rect width="1200" height="900" fill={amanhecer ? 'url(#ceuAmanhecer)' : 'url(#ceuNoite)'} />
      {!amanhecer ? estrelas.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={0.8 + p.t * 1.6} fill="#FFFFFF" opacity={0.3 + p.t * 0.6} />) : null}
      <Circle cx={amanhecer ? 600 : 930} cy={amanhecer ? 470 : 150} r="160" fill="url(#astro)" />
      <Circle cx={amanhecer ? 600 : 930} cy={amanhecer ? 470 : 150} r={amanhecer ? 70 : 46} fill={amanhecer ? '#FFE6A8' : '#F4F0FF'} />
      {!amanhecer ? <Circle cx="946" cy="140" r="40" fill="#141E3C" opacity="0.85" /> : null}
      {/* nuvens */}
      {[
        [180, 140, 1.1],
        [560, 90, 0.8],
        [1050, 260, 1],
      ].map(([x, y, s], i) => (
        <G key={i} opacity={amanhecer ? 0.55 : 0.8}>
          <Ellipse cx={x} cy={y} rx={120 * s} ry={34 * s} fill={amanhecer ? '#F7B39A' : '#1A223F'} />
          <Ellipse cx={x + 60 * s} cy={y - 20 * s} rx={70 * s} ry={34 * s} fill={amanhecer ? '#F7B39A' : '#1A223F'} />
        </G>
      ))}
      {/* árvores ao fundo */}
      {[60, 150, 1040, 1130].map((x, i) => (
        <G key={x}>
          <Rect x={x - 6} y="560" width="12" height="120" fill="#05070F" />
          <Ellipse cx={x} cy={540 - (i % 2) * 20} rx="56" ry="90" fill={amanhecer ? '#2B1E30' : '#070A16'} />
        </G>
      ))}
      {/* museu: escadaria, colunas, frontão, cúpula e antena */}
      <Rect x="250" y="640" width="700" height="24" fill="#1A2040" />
      <Rect x="230" y="664" width="740" height="24" fill="#161B36" />
      <Rect x="280" y="380" width="640" height="262" fill="url(#pedra)" stroke="#05070F" strokeWidth="6" />
      <Ellipse cx="600" cy="300" rx="150" ry="120" fill={amanhecer ? '#4B3D57' : '#1E2648'} stroke="#05070F" strokeWidth="6" />
      <Rect x="440" y="290" width="320" height="30" fill="#05070F" opacity="0.4" />
      <Line x1="600" y1="180" x2="600" y2="90" stroke="#05070F" strokeWidth="8" />
      <Circle cx="600" cy="86" r="10" fill="#FF3B5C" />
      <Polygon points="260,388 600,250 940,388" fill={amanhecer ? '#5E4C66' : '#232B52'} stroke="#05070F" strokeWidth="6" />
      {letreiro ? (
      <SvgText x="600" y="364" fontSize="26" fontWeight="bold" fill={amanhecer ? '#2B2116' : '#C9A15B'} textAnchor="middle" letterSpacing="4">
        MUSEU DA COMPUTAÇÃO
      </SvgText>
      ) : null}
      {Array.from({ length: 7 }, (_, i) => (
        <G key={i}>
          <Rect x={318 + i * 92} y="400" width="34" height="240" fill={amanhecer ? '#7A6880' : '#323B66'} stroke="#05070F" strokeWidth="4" />
          <Rect x={312 + i * 92} y="396" width="46" height="12" fill="#05070F" opacity="0.5" />
        </G>
      ))}
      {janelas.map((i) => (
        <Rect key={i} x={360 + (i % 4) * 140} y={i < 4 ? 430 : 530} width="50" height="70" rx="25" fill={amanhecer ? '#3A3044' : i % 3 === 0 ? '#FFB547' : '#0A0E1F'} opacity={amanhecer ? 0.7 : i % 3 === 0 ? 0.85 : 1} />
      ))}
      <Path d="M560 640 L560 560 Q600 520 640 560 L640 640 Z" fill="#05070F" />
      {/* poste e calçada molhada */}
      <Rect x="0" y="688" width="1200" height="212" fill={amanhecer ? '#2B2433' : '#0B0F20'} />
      <Ellipse cx="600" cy="760" rx="380" ry="30" fill={amanhecer ? '#FFD08A' : '#FFB547'} opacity={amanhecer ? 0.2 : 0.12} />
      <Rect x="1006" y="500" width="10" height="190" fill="#05070F" />
      <Path d="M990 500 L1032 500 L1022 482 L1000 482 Z" fill="#05070F" />
      <Circle cx="1011" cy="508" r={amanhecer ? 0 : 60} fill="url(#astro)" />
      {/* chuva */}
      {!amanhecer
        ? chuva.map((p, i) => <Line key={i} x1={p.x} y1={p.y} x2={p.x - 14} y2={p.y + 40} stroke="#9FC3FF" strokeWidth="2" opacity={0.15 + p.t * 0.25} />)
        : null}
    </G>
  );
}

/** Saguão do museu no escuro. `alerta` acende a luz vermelha de emergência e as faíscas. */
function CenaSaguaoDesenho({ alerta = false, holograma = false }: { alerta?: boolean; holograma?: boolean }) {
  return (
    <G>
      <Defs>
        <LinearGradient id="paredeSaguao" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0B0E1E" />
          <Stop offset="1" stopColor="#181E38" />
        </LinearGradient>
        <RadialGradient id="emergencia" cx="0.5" cy="0.3" r="0.6">
          <Stop offset="0" stopColor="#FF3B5C" stopOpacity="0.45" />
          <Stop offset="1" stopColor="#FF3B5C" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="holo" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#5CF2E8" stopOpacity="0.4" />
          <Stop offset="1" stopColor="#5CF2E8" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="1200" height="900" fill="url(#paredeSaguao)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <G key={i}>
          <Path d={`M${70 + i * 240} 600 L${70 + i * 240} 220 Q${170 + i * 240} 110 ${270 + i * 240} 220 L${270 + i * 240} 600`} fill="#0E1328" stroke="#262E52" strokeWidth="10" />
          <Rect x={118 + i * 240} y="430" width="104" height="120" fill="#151B36" stroke="#262E52" strokeWidth="4" />
        </G>
      ))}
      {/* peças do acervo em silhueta */}
      <Rect x="130" y="470" width="80" height="60" fill="#0A0D1C" />
      <Rect x="140" y="430" width="60" height="44" rx="6" fill="#0A0D1C" />
      <Circle cx="410" cy="470" r="34" fill="#0A0D1C" />
      <Rect x="380" y="500" width="60" height="50" fill="#0A0D1C" />
      <Rect x="620" y="420" width="60" height="130" fill="#0A0D1C" />
      <Rect x="860" y="470" width="80" height="80" fill="#0A0D1C" />
      <Rect x="1100" y="380" width="70" height="220" fill="#111633" stroke="#262E52" strokeWidth="4" />
      {alerta
        ? [
            'M1110 420 L1080 400 L1092 392 L1060 370',
            'M1150 450 L1180 430 L1170 420 L1196 400',
            'M1120 500 L1094 520 L1104 526 L1080 548',
          ].map((d, i) => <Path key={i} d={d} stroke="#FFD166" strokeWidth="4" fill="none" />)
        : null}
      {/* piso brilhante */}
      <Rect x="0" y="600" width="1200" height="300" fill="#0C1024" />
      {Array.from({ length: 13 }, (_, i) => (
        <Line key={i} x1={-600 + i * 200} y1="900" x2={600 + (-600 + i * 200 - 600) * 0.25} y2="600" stroke="#262E52" strokeWidth="2" opacity="0.6" />
      ))}
      {[650, 730, 830].map((y) => (
        <Line key={y} x1="0" y1={y} x2="1200" y2={y} stroke="#262E52" strokeWidth="2" opacity="0.5" />
      ))}
      {alerta ? <Rect width="1200" height="900" fill="url(#emergencia)" /> : null}
      {alerta ? (
        <G>
          <Rect x="560" y="40" width="80" height="26" rx="6" fill="#3A0B16" />
          <Circle cx="600" cy="53" r="9" fill="#FF3B5C" />
        </G>
      ) : null}
      {holograma ? <Ellipse cx="760" cy="560" rx="260" ry="300" fill="url(#holo)" /> : null}
      {holograma ? <Ellipse cx="760" cy="760" rx="120" ry="20" fill="#5CF2E8" opacity="0.25" /> : null}
    </G>
  );
}

/** Corredor com os cinco portais das eras acesos. */
function CenaPortaisDesenho() {
  const portais = [1, 2, 3, 4, 5] as const;
  return (
    <G>
      <Defs>
        <LinearGradient id="paredePortais" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#070914" />
          <Stop offset="1" stopColor="#141A34" />
        </LinearGradient>
        {portais.map((p) => (
          <RadialGradient key={p} id={`portal${p}`} cx="0.5" cy="0.55" r="0.55">
            <Stop offset="0" stopColor={corDaEra[p].brilho} stopOpacity="0.95" />
            <Stop offset="0.6" stopColor={corDaEra[p].principal} stopOpacity="0.55" />
            <Stop offset="1" stopColor={corDaEra[p].fundo} stopOpacity="0.9" />
          </RadialGradient>
        ))}
      </Defs>
      <Rect width="1200" height="900" fill="url(#paredePortais)" />
      {portais.map((p, i) => {
        const x = 120 + i * 240;
        const y = i === 2 ? 210 : i % 2 ? 250 : 300;
        const alt = i === 2 ? 380 : i % 2 ? 340 : 300;
        return (
          <G key={p}>
            <Ellipse cx={x} cy={y + alt + 40} rx="120" ry="24" fill={corDaEra[p].principal} opacity="0.18" />
            <Path d={`M${x - 80} ${y + alt} L${x - 80} ${y + 80} Q${x} ${y - 20} ${x + 80} ${y + 80} L${x + 80} ${y + alt} Z`} fill={`url(#portal${p})`} stroke="#C9A15B" strokeWidth="8" />
            {[0, 1, 2].map((k) => (
              <Ellipse key={k} cx={x} cy={y + alt * 0.6} rx={50 - k * 14} ry={90 - k * 26} fill="none" stroke="#FFFFFF" strokeWidth="2" opacity={0.25 + k * 0.15} />
            ))}
            <SvgText x={x} y={y + 60} fontSize="26" fontWeight="bold" fill="#C9A15B" textAnchor="middle">
              {['I', 'II', 'III', 'IV', 'V'][i]}
            </SvgText>
          </G>
        );
      })}
      <Rect x="0" y="700" width="1200" height="200" fill="#0A0D1C" />
      {Array.from({ length: 13 }, (_, i) => (
        <Line key={i} x1={-600 + i * 200} y1="900" x2={600 + (-600 + i * 200 - 600) * 0.25} y2="700" stroke="#262E52" strokeWidth="2" opacity="0.6" />
      ))}
    </G>
  );
}

/** O Núcleo do Ruído: um vazio com anéis de estática girando em volta. */
function CenaNucleoDesenho({ restaurado = false, comAneis = true, comCentro = true }: { restaurado?: boolean; comAneis?: boolean; comCentro?: boolean }) {
  const fragmentos = pontosEspalhados(60, 31, { x: 0, y: 0, largura: 1200, altura: 900 });
  const cor = restaurado ? '#5CF2E8' : '#FF3B5C';
  return (
    <G>
      <Defs>
        <RadialGradient id="vazio" cx="0.5" cy="0.5" r="0.7">
          <Stop offset="0" stopColor={restaurado ? '#123A48' : '#3A0B16'} />
          <Stop offset="1" stopColor="#03040A" />
        </RadialGradient>
      </Defs>
      <Rect width="1200" height="900" fill="url(#vazio)" />
      {(comAneis ? [0, 1, 2, 3, 4] : []).map((k) => (
        <Ellipse key={k} cx="600" cy="450" rx={160 + k * 110} ry={70 + k * 52} fill="none" stroke={cor} strokeWidth={3 - k * 0.4} strokeDasharray={`${18 + k * 6} ${12 + k * 8}`} opacity={0.6 - k * 0.09} transform={`rotate(${-12 + k * 7} 600 450)`} />
      ))}
      {fragmentos.map((p, i) => (
        <Rect key={i} x={p.x} y={p.y} width={4 + p.t * 18} height={2 + p.t * 4} fill={i % 3 ? '#8C8CA0' : cor} opacity={0.2 + p.t * 0.5} />
      ))}
      {comCentro ? <Path d={contornoIrregular(600, 450, 70, 20, 30, 12)} fill={restaurado ? '#5CF2E8' : '#14060C'} opacity={restaurado ? 0.35 : 0.9} stroke={cor} strokeWidth="3" /> : null}
    </G>
  );
}

/** Escolhe o cenário de cada painel do prólogo e do epílogo. */
function CenaDaHistoriaDesenho({ cena }: { cena: CenaHistoria }) {
  switch (cena) {
    case 'tempestade':
      return <CenaMuseuDesenho />;
    case 'apagao':
      return <CenaSaguaoDesenho alerta />;
    case 'encontro':
      return <CenaSaguaoDesenho holograma />;
    case 'ruido':
      return <CenaSaguaoDesenho alerta />;
    case 'portais':
      return <CenaPortaisDesenho />;
    case 'nucleo':
      return <CenaNucleoDesenho restaurado />;
    case 'amanhecer':
      return <CenaMuseuDesenho amanhecer />;
  }
}

/* Versões memorizadas: os cenários são grandes e não mudam enquanto a tela re-renderiza (falas, cliques). */
export const CenaMuseu = memo(CenaMuseuDesenho);
export const CenaSaguao = memo(CenaSaguaoDesenho);
export const CenaPortais = memo(CenaPortaisDesenho);
export const CenaNucleo = memo(CenaNucleoDesenho);
export const CenaDaHistoria = memo(CenaDaHistoriaDesenho);
