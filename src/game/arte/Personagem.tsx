import { memo, useId, type ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { GuardiaoId } from '../../data/historia';
import { Movimento, onda, type Faixa } from '../componentes/Movimento';
import { NANQUIM } from './formas';
import { DesenhoBento, DesenhoByte, DesenhoLumen, DesenhoPatinha, DesenhoValvula } from './Guardioes';
import { DesenhoIAra } from './IAra';
import { DesenhoNico } from './Nico';
import { DesenhoRuido } from './Ruido';

export type PersonagemId = 'nico' | 'iara' | 'ruido' | GuardiaoId;

interface PropsDesenho {
  readonly uid: string;
  readonly estagio: number;
  readonly ferido: boolean;
}

/** Jeito de se mexer parado: subida e descida (px), período (ms), balanço (graus) e respiração (escala). */
interface Vida {
  readonly bob: number;
  readonly periodo: number;
  readonly balanco: number;
  readonly respira: number;
}

interface Registro {
  /** Área do corpo inteiro. */
  readonly viewBox: string;
  /** Recorte do rosto, usado nos retratos da caixa de diálogo. */
  readonly retrato: string;
  /** Cor de destaque do personagem (moldura e nome). */
  readonly cor: string;
  readonly Desenho: (props: PropsDesenho) => ReactElement;
  /** Olhos fechados, desenhados por cima quando o personagem pisca. */
  readonly Palpebras: () => ReactElement;
  readonly vida: Vida;
}

const PalpebraLinha = ({ x, y, w, cor = NANQUIM }: { x: number; y: number; w: number; cor?: string }) => (
  <Path d={`M${x - w} ${y} Q${x} ${y + w * 0.45} ${x + w} ${y}`} stroke={cor} strokeWidth="3" strokeLinecap="round" fill="none" />
);

export const PERSONAGENS: Readonly<Record<PersonagemId, Registro>> = {
  nico: {
    viewBox: '0 0 200 260',
    retrato: '42 24 116 116',
    cor: '#FFB547',
    Desenho: ({ uid }) => <DesenhoNico uid={uid} />,
    Palpebras: () => (
      <G>
        <Circle cx="82" cy="88" r="12" fill="#F1C9A5" />
        <Circle cx="118" cy="88" r="12" fill="#F1C9A5" />
        <PalpebraLinha x={84} y={90} w={6} />
        <PalpebraLinha x={116} y={90} w={6} />
      </G>
    ),
    vida: { bob: 2, periodo: 3400, balanco: 0.6, respira: 0.018 },
  },
  iara: {
    viewBox: '0 0 200 260',
    retrato: '50 24 100 100',
    cor: '#5CF2E8',
    Desenho: ({ uid, estagio }) => <DesenhoIAra uid={uid} estagio={estagio} />,
    Palpebras: () => (
      <G>
        <Ellipse cx="90" cy="68" rx="5" ry="7" fill="#D6FFFB" />
        <Ellipse cx="110" cy="68" rx="5" ry="7" fill="#D6FFFB" />
        <PalpebraLinha x={90} y={69} w={4} cor="#0B3B48" />
        <PalpebraLinha x={110} y={69} w={4} cor="#0B3B48" />
      </G>
    ),
    vida: { bob: 6, periodo: 3800, balanco: 1.2, respira: 0.012 },
  },
  ruido: {
    viewBox: '0 0 260 260',
    retrato: '40 36 180 180',
    cor: '#FF3B5C',
    Desenho: ({ uid, ferido }) => <DesenhoRuido uid={uid} ferido={ferido} />,
    Palpebras: () => (
      <G>
        <Ellipse cx="130" cy="116" rx="31" ry="22" fill="#14060C" />
        <Path d="M100 116 Q130 126 160 116" stroke="#FF3B5C" strokeWidth="3.5" fill="none" />
        {[
          [82, 92, 9],
          [182, 96, 11],
          [64, 140, 6],
          [196, 146, 7],
        ].map(([x, y, r]) => (
          <G key={x}>
            <Ellipse cx={x} cy={y} rx={r + 2.5} ry={r * 0.75 + 2} fill="#14060C" />
            <Line x1={x - r} y1={y} x2={x + r} y2={y} stroke="#FF3B5C" strokeWidth="2.5" />
          </G>
        ))}
      </G>
    ),
    vida: { bob: 5, periodo: 1700, balanco: 2.5, respira: 0.035 },
  },
  bento: {
    viewBox: '0 0 200 260',
    retrato: '50 4 100 100',
    cor: '#E0A84E',
    Desenho: ({ uid }) => <DesenhoBento uid={uid} />,
    Palpebras: () => (
      <G>
        <Circle cx="86" cy="64" r="8.6" fill="#C8963E" />
        <Circle cx="114" cy="64" r="8.6" fill="#C8963E" />
        <Line x1="78" y1="64" x2="94" y2="64" stroke={NANQUIM} strokeWidth="3" strokeLinecap="round" />
        <Line x1="106" y1="64" x2="122" y2="64" stroke={NANQUIM} strokeWidth="3" strokeLinecap="round" />
      </G>
    ),
    vida: { bob: 1.5, periodo: 2600, balanco: 2, respira: 0.012 },
  },
  valvula: {
    viewBox: '0 0 200 260',
    retrato: '48 10 104 104',
    cor: '#7CFF9B',
    Desenho: ({ uid }) => <DesenhoValvula uid={uid} />,
    Palpebras: () => (
      <G>
        <Ellipse cx="89" cy="66" rx="6.5" ry="7.5" fill="#E8A066" />
        <Ellipse cx="111" cy="66" rx="6.5" ry="7.5" fill="#E8A066" />
        <Line x1="83" y1="67" x2="95" y2="67" stroke="#FFB347" strokeWidth="3" strokeLinecap="round" />
        <Line x1="105" y1="67" x2="117" y2="67" stroke="#FFB347" strokeWidth="3" strokeLinecap="round" />
      </G>
    ),
    vida: { bob: 2.5, periodo: 2200, balanco: 1.5, respira: 0.015 },
  },
  patinha: {
    viewBox: '0 0 200 260',
    retrato: '58 30 108 108',
    cor: '#FF9B3D',
    Desenho: ({ uid }) => <DesenhoPatinha uid={uid} />,
    Palpebras: () => (
      <G>
        <Rect x="85" y="73" width="10" height="10" fill="#10261A" />
        <Rect x="105" y="73" width="10" height="10" fill="#10261A" />
        <Rect x="86" y="78" width="8" height="2.5" fill="#7CFF9B" />
        <Rect x="106" y="78" width="8" height="2.5" fill="#7CFF9B" />
      </G>
    ),
    vida: { bob: 3, periodo: 1300, balanco: 4, respira: 0.012 },
  },
  byte: {
    viewBox: '0 0 200 260',
    retrato: '38 30 128 128',
    cor: '#3DB8FF',
    Desenho: ({ uid }) => <DesenhoByte uid={uid} />,
    Palpebras: () => (
      <G>
        <Rect x="79" y="79" width="13" height="13" fill="#0A2440" />
        <Rect x="113" y="79" width="13" height="13" fill="#0A2440" />
        <Rect x="80" y="85" width="11" height="3" fill="#3DB8FF" />
        <Rect x="114" y="85" width="11" height="3" fill="#3DB8FF" />
      </G>
    ),
    vida: { bob: 4, periodo: 900, balanco: 2, respira: 0.02 },
  },
  lumen: {
    viewBox: '0 0 200 260',
    retrato: '30 30 140 140',
    cor: '#C77DFF',
    Desenho: ({ uid }) => <DesenhoLumen uid={uid} />,
    Palpebras: () => (
      <G>
        <Ellipse cx="84" cy="94" rx="7.5" ry="9.5" fill="#BFA6FF" />
        <Ellipse cx="116" cy="94" rx="7.5" ry="9.5" fill="#BFA6FF" />
        <PalpebraLinha x={84} y={95} w={5} cor="#1C0F38" />
        <PalpebraLinha x={116} y={95} w={5} cor="#1C0F38" />
      </G>
    ),
    vida: { bob: 8, periodo: 4200, balanco: 1.5, respira: 0.03 },
  },
};

/** Sequência de tremulação da chama da lanterna do Nico (opacidade e duração de cada passo, em ms). */
const CHAMA = (() => {
  const passos = [0.95, 0.7, 1, 0.82, 0.9, 0.66, 1, 0.78];
  const duracoes = passos.map((_, i) => 70 + ((i * 53) % 110));
  const total = duracoes.reduce((a, b) => a + b, 0);
  const inputRange = [0];
  duracoes.forEach((d) => inputRange.push(inputRange[inputRange.length - 1] + d / total));
  inputRange[inputRange.length - 1] = 1;
  return { duracao: total, faixa: { inputRange, outputRange: [passos[passos.length - 1], ...passos] } };
})();

/** Chama da lanterna do Nico, tremulando. */
function ChamaLanterna({ largura, altura }: { largura: number; altura: number }) {
  const tamanho = largura * 0.62;
  return (
    <Movimento
      pointerEvents="none"
      duracao={CHAMA.duracao}
      trilhas={{ opacity: CHAMA.faixa }}
      style={{ position: 'absolute', width: tamanho, height: tamanho, left: (158 / 200) * largura - tamanho / 2, top: (188 / 260) * altura - tamanho / 2, opacity: 0.8 }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="chamaNico" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#FFE9B0" stopOpacity="0.85" />
            <Stop offset="0.3" stopColor="#FFB547" stopOpacity="0.35" />
            <Stop offset="1" stopColor="#FFB547" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="50" fill="url(#chamaNico)" />
      </Svg>
    </Movimento>
  );
}

/** O desenho em si. Separado e memorizado: só é refeito quando muda o que aparece nele. */
const Figura = memo(function Figura({ id, uid, viewBox, largura, altura, estagio, ferido, espelhar, palpebras }: { id: PersonagemId; uid: string; viewBox: string; largura: number; altura: number; estagio: number; ferido: boolean; espelhar: boolean; palpebras: boolean }) {
  const registro = PERSONAGENS[id];
  const [x0, , w] = viewBox.split(' ').map(Number);
  const conteudo = palpebras ? <registro.Palpebras /> : <registro.Desenho uid={uid} estagio={estagio} ferido={ferido} />;
  return (
    <Svg width={largura} height={altura} viewBox={viewBox} style={palpebras ? estilos.sobreposto : undefined}>
      {espelhar ? <G transform={`translate(${2 * x0 + w} 0) scale(-1 1)`}>{conteudo}</G> : conteudo}
    </Svg>
  );
});

/** Pontos do ciclo de piscar: cada personagem pisca num ritmo próprio, às vezes duas vezes seguidas. */
function trilhaPiscar(periodo: number, dupla: boolean): Faixa {
  const d = 130 / periodo;
  const e = 0.0005;
  const a = 0.18;
  const b = dupla ? a + d + 0.05 : 0.64;
  return { inputRange: [0, a, a + e, a + d, a + d + e, b, b + e, b + d, b + d + e, 1], outputRange: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0] };
}

const RITMO_PISCAR: Readonly<Record<PersonagemId, { periodo: number; dupla: boolean }>> = {
  nico: { periodo: 5200, dupla: false },
  iara: { periodo: 6100, dupla: true },
  ruido: { periodo: 3900, dupla: true },
  bento: { periodo: 6800, dupla: false },
  valvula: { periodo: 5600, dupla: true },
  patinha: { periodo: 4300, dupla: false },
  byte: { periodo: 4700, dupla: true },
  lumen: { periodo: 7400, dupla: false },
};

interface Props {
  readonly id: PersonagemId;
  /** Altura em pixels; a largura segue a proporção do desenho. */
  readonly altura: number;
  readonly retrato?: boolean;
  /** Estágio da memória da IAra (0 a 5). */
  readonly estagio?: number;
  readonly ferido?: boolean;
  /** Vira o personagem para o outro lado. */
  readonly espelhar?: boolean;
  /** Respira, balança e pisca sozinho. */
  readonly vivo?: boolean;
  /** Está falando agora: pula de leve no ritmo da fala. */
  readonly falando?: boolean;
}

/** Desenha qualquer personagem do jogo, de corpo inteiro ou só o rosto, parado ou vivo. */
export const Personagem = memo(function Personagem({ id, altura, retrato = false, estagio = 0, ferido = false, espelhar = false, vivo = false, falando = false }: Props) {
  const idUnico = useId();
  const uid = `${id}${idUnico.replace(/[^a-zA-Z0-9]/g, '')}`;
  const registro = PERSONAGENS[id];
  const viewBox = retrato ? registro.retrato : registro.viewBox;
  const [, , w, h] = viewBox.split(' ').map(Number);
  const largura = (altura * w) / h;
  const figura = <Figura id={id} uid={uid} viewBox={viewBox} largura={largura} altura={altura} estagio={estagio} ferido={ferido} espelhar={espelhar} palpebras={false} />;
  if (!vivo && !falando) return figura;

  const { bob, periodo, balanco, respira } = registro.vida;
  const fator = retrato ? 0.35 : 1;
  const origem = { transformOrigin: retrato ? 'center' : 'bottom' } as const;
  // Cada cópia do mesmo personagem começa num ponto diferente do ciclo, para não piscarem juntas.
  const fase = (uid.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 97) / 97;
  const ritmo = RITMO_PISCAR[id];
  return (
    <Movimento
      ativo={vivo}
      duracao={periodo}
      fase={fase}
      style={origem}
      trilhas={{ translateY: onda(-bob * fator), rotate: onda(balanco * fator, 1, 0.25), scaleY: onda(respira * fator, 1, 0.1, 1) }}
    >
      <Movimento
        ativo={falando}
        duracao={260}
        style={origem}
        trilhas={{ translateY: { inputRange: [0, 0.5, 1], outputRange: [0, retrato ? -2 : -4, 0] }, scaleY: { inputRange: [0, 0.5, 1], outputRange: [1, 1.03, 1] } }}
      >
        {figura}
        <Movimento pointerEvents="none" ativo={vivo} duracao={ritmo.periodo} fase={fase} trilhas={{ opacity: trilhaPiscar(ritmo.periodo, ritmo.dupla) }} style={[estilos.sobreposto, { opacity: 0 }]}>
          <Figura id={id} uid={uid} viewBox={viewBox} largura={largura} altura={altura} estagio={estagio} ferido={ferido} espelhar={espelhar} palpebras />
        </Movimento>
      </Movimento>
      {id === 'nico' && !retrato ? <ChamaLanterna largura={largura} altura={altura} /> : null}
    </Movimento>
  );
});

const estilos = StyleSheet.create({
  sobreposto: { position: 'absolute', left: 0, top: 0 },
});
