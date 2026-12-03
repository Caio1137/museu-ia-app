import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useConfiguracoes } from '../../configuracoes/ConfiguracoesContext';
import { audio, type Efeito } from '../../services/audio';
import { cores, fontes } from '../../theme/tema';
import { aleatorioComSemente } from '../arte/formas';
import { estiloInterpolado, NA_WEB, propriedadesEm, quadrosAmostrados, type Trilhas } from './Movimento';

export type TipoTransicao = 'portal' | 'duelo' | 'suave';

export interface OpcoesTransicao {
  /** Cor do portal. */
  readonly cor?: string;
  /** Linha pequena acima do título (por exemplo, "Era II · 1950 a 1970"). */
  readonly rotulo?: string;
  readonly titulo?: string;
}

interface ValorTransicao {
  /** Cobre a tela com a animação, chama `aoCobrir` (troca de tela) e revela a tela nova. */
  executar(tipo: TipoTransicao, aoCobrir: () => void, opcoes?: OpcoesTransicao): void;
}

/** Duração de cada fase (ms). O progresso vai de 0 a 1 (cobrir), 1 a 2 (segurar) e 2 a 3 (revelar). */
const TEMPOS: Readonly<Record<TipoTransicao, Tempos>> = {
  portal: { cobrir: 950, segurar: 1050, revelar: 750 },
  duelo: { cobrir: 650, segurar: 950, revelar: 550 },
  suave: { cobrir: 300, segurar: 60, revelar: 380 },
};

interface Tempos {
  readonly cobrir: number;
  readonly segurar: number;
  readonly revelar: number;
}

const SOM: Readonly<Record<TipoTransicao, Efeito>> = { portal: 'portal', duelo: 'duelo', suave: 'transicao' };

interface Ativa {
  readonly id: number;
  readonly tipo: TipoTransicao;
  readonly opcoes: OpcoesTransicao;
  readonly aoCobrir: () => void;
}

const Contexto = createContext<ValorTransicao | null>(null);

/** Transições animadas entre telas: portal das eras, entrada do duelo e fade simples. */
export function TransicaoProvider({ children }: { children: ReactNode }) {
  const { config } = useConfiguracoes();
  const [ativa, setAtiva] = useState<Ativa | null>(null);
  const ocupada = useRef(false);
  const contador = useRef(0);

  const executar = useCallback(
    (tipo: TipoTransicao, aoCobrir: () => void, opcoes: OpcoesTransicao = {}) => {
      if (ocupada.current) return;
      ocupada.current = true;
      contador.current += 1;
      audio.tocar(SOM[tipo]);
      setAtiva({ id: contador.current, tipo: config.reduzirAnimacoes ? 'suave' : tipo, opcoes, aoCobrir });
    },
    [config.reduzirAnimacoes],
  );

  const terminar = useCallback(() => {
    setAtiva(null);
    ocupada.current = false;
  }, []);

  const valor = useMemo(() => ({ executar }), [executar]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      {ativa ? <Sobreposicao key={ativa.id} ativa={ativa} aoTerminar={terminar} /> : null}
    </Contexto.Provider>
  );
}

export function useTransicao(): ValorTransicao {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useTransicao precisa estar dentro de <TransicaoProvider>');
  return valor;
}

// ---------------------------------------------------------------- motor das camadas

interface Registro {
  readonly elemento: HTMLElement;
  readonly trilhas: Trilhas;
}

interface Controle {
  /** Navegador: cada camada se registra e o motor anima todas juntas. Devolve a função que desfaz o registro. */
  registrar(registro: Registro): () => void;
  /** Celular: progresso de 0 a 3 que as camadas interpolam. */
  readonly progresso: Animated.Value;
}

const ControleContexto = createContext<Controle | null>(null);

/**
 * Roda a transição. No navegador: a ida (cobrir + segurar) é uma animação só, que a GPU toca
 * mesmo enquanto a tela nova está sendo montada; a volta só começa depois que a tela nova
 * já foi desenhada, então nunca aparece a tela antiga nem um quadro vazio.
 */
function Sobreposicao({ ativa, aoTerminar }: { ativa: Ativa; aoTerminar: () => void }) {
  const [progresso] = useState(() => new Animated.Value(0));
  const registros = useRef<Registro[]>([]);
  const controle = useMemo<Controle>(
    () => ({
      registrar: (registro) => {
        registros.current.push(registro);
        return () => {
          registros.current = registros.current.filter((r) => r !== registro);
        };
      },
      progresso,
    }),
    [progresso],
  );

  useLayoutEffect(() => {
    const tempos = TEMPOS[ativa.tipo];
    return NA_WEB ? rodarNoNavegador(registros.current, tempos, ativa.aoCobrir, aoTerminar) : rodarNoCelular(progresso, tempos, ativa.aoCobrir, aoTerminar);
  }, [ativa, aoTerminar, progresso]);

  return (
    <ControleContexto.Provider value={controle}>
      <View style={StyleSheet.absoluteFill} pointerEvents="auto">
        {ativa.tipo === 'portal' ? <CamadaPortal opcoes={ativa.opcoes} /> : null}
        {ativa.tipo === 'duelo' ? <CamadaDuelo opcoes={ativa.opcoes} /> : null}
        {ativa.tipo === 'suave' ? <Camada trilhas={{ opacity: { inputRange: [0, 1, 2, 3], outputRange: [0, 1, 1, 0] } }} style={[StyleSheet.absoluteFill, { backgroundColor: '#03040A' }]} /> : null}
      </View>
    </ControleContexto.Provider>
  );
}

function rodarNoNavegador(registros: readonly Registro[], t: Tempos, aoCobrir: () => void, aoTerminar: () => void): () => void {
  const ida = t.cobrir + t.segurar;
  // Cobrir acelera (cúbica de entrada); segurar anda em ritmo constante.
  const progressoIda = (u: number) => {
    const ms = u * ida;
    return ms < t.cobrir ? (ms / t.cobrir) ** 3 : 1 + (ms - t.cobrir) / t.segurar;
  };
  // Revelar desacelera (cúbica de saída).
  const progressoVolta = (u: number) => 2 + (1 - (1 - u) ** 3);
  const animacoesIda = registros.map((r) => r.elemento.animate(quadrosAmostrados(r.trilhas, progressoIda, ida), { duration: ida, fill: 'forwards' }));
  let animacoesVolta: Animation[] = [];
  let viva = true;
  let quadro = 0;

  const cobriu = setTimeout(() => {
    aoCobrir();
    // A tela nova já foi montada e pintada por baixo quando os quadros voltam a sair no ritmo
    // normal (3 seguidos com menos de 30 ms): a GPU terminou de desenhá-la. Espera no máximo 900 ms.
    const pintou = new Promise<void>((pronto) => {
      const inicio = performance.now();
      let anterior = inicio;
      let lisos = 0;
      const passo = (agora: number) => {
        lisos = agora - anterior < 30 ? lisos + 1 : 0;
        anterior = agora;
        if (lisos >= 3 || agora - inicio > 900) pronto();
        else quadro = requestAnimationFrame(passo);
      };
      quadro = requestAnimationFrame(passo);
    });
    Promise.all([pintou, ...animacoesIda.map((a) => a.finished.catch(() => undefined))]).then(() => {
      if (!viva) return;
      animacoesVolta = registros.map((r) => r.elemento.animate(quadrosAmostrados(r.trilhas, progressoVolta, t.revelar), { duration: t.revelar, fill: 'forwards' }));
      if (animacoesVolta.length === 0) {
        aoTerminar();
        return;
      }
      animacoesVolta[0].finished.then(() => viva && aoTerminar()).catch(() => undefined);
    });
  }, t.cobrir);

  return () => {
    viva = false;
    clearTimeout(cobriu);
    cancelAnimationFrame(quadro);
    animacoesIda.forEach((a) => a.cancel());
    animacoesVolta.forEach((a) => a.cancel());
  };
}

function rodarNoCelular(progresso: Animated.Value, t: Tempos, aoCobrir: () => void, aoTerminar: () => void): () => void {
  const etapa = (ate: number, duration: number, easing: (v: number) => number) => Animated.timing(progresso, { toValue: ate, duration, easing, useNativeDriver: true });
  let viva = true;
  progresso.setValue(0);
  etapa(1, t.cobrir, Easing.in(Easing.cubic)).start(() => {
    if (!viva) return;
    aoCobrir();
    Animated.sequence([etapa(2, t.segurar, Easing.linear), etapa(3, t.revelar, Easing.out(Easing.cubic))]).start(() => viva && aoTerminar());
  });
  return () => {
    viva = false;
    progresso.stopAnimation();
  };
}

/** Uma camada da transição. `trilhas` usam o progresso de 0 a 3 como eixo. */
function Camada({ trilhas, style, children }: { trilhas: Trilhas; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return NA_WEB ? (
    <CamadaWeb trilhas={trilhas} style={style}>
      {children}
    </CamadaWeb>
  ) : (
    <CamadaNativa trilhas={trilhas} style={style}>
      {children}
    </CamadaNativa>
  );
}

function CamadaWeb({ trilhas, style, children }: { trilhas: Trilhas; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const controle = useContext(ControleContexto);
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [trilhasIniciais] = useState(trilhas);
  useLayoutEffect(() => {
    const elemento = ref.current as unknown as HTMLElement | null;
    if (!controle || !elemento || typeof elemento.animate !== 'function') return;
    return controle.registrar({ elemento, trilhas: trilhasIniciais });
  }, [controle, trilhasIniciais]);
  // Estilo fixo = primeiro quadro, para nada aparecer antes da hora.
  const inicial = trilhas.opacity ? { opacity: propriedadesEm(trilhas, 0).opacity as number } : null;
  return (
    <View ref={ref} pointerEvents="none" style={[style, inicial]}>
      {children}
    </View>
  );
}

function CamadaNativa({ trilhas, style, children }: { trilhas: Trilhas; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const controle = useContext(ControleContexto);
  const animado = controle ? estiloInterpolado(controle.progresso, trilhas) : null;
  return (
    <Animated.View pointerEvents="none" style={[style, animado as Animated.WithAnimatedValue<StyleProp<ViewStyle>>]}>
      {children}
    </Animated.View>
  );
}

const faixa = (inputRange: number[], outputRange: number[]) => ({ inputRange, outputRange });

// ---------------------------------------------------------------- portal

const RAIOS = Array.from({ length: 40 }, (_, i) => {
  const rnd = aleatorioComSemente(900 + i);
  const a = (i / 40) * Math.PI * 2 + rnd() * 0.1;
  const r0 = 12 + rnd() * 18;
  return { x1: 50 + Math.cos(a) * r0, y1: 50 + Math.sin(a) * r0, x2: 50 + Math.cos(a) * (r0 + 14 + rnd() * 20), y2: 50 + Math.sin(a) * (r0 + 14 + rnd() * 20), w: 0.4 + rnd() * 0.8 };
});

function CamadaPortal({ opcoes }: { opcoes: OpcoesTransicao }) {
  const { width, height } = useWindowDimensions();
  const cor = opcoes.cor ?? cores.memoria;
  const d = Math.hypot(width, height) * 1.05;
  const centro = { position: 'absolute' as const, width: d, height: d, left: (width - d) / 2, top: (height - d) / 2 };
  const opacAneis = faixa([0, 0.25, 2.2, 3], [0, 1, 0.9, 0]);
  const escalaAneis = faixa([0, 1, 2, 3], [0.08, 0.95, 1.08, 3.2]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Camada trilhas={{ opacity: faixa([0, 0.5, 1, 2.2, 3], [0, 0.92, 1, 1, 0]) }} style={[StyleSheet.absoluteFill, { backgroundColor: '#04050C' }]} />
      <Camada trilhas={{ opacity: faixa([0, 0.3, 2, 3], [0, 1, 1, 0]), scale: faixa([0, 1, 2, 3], [0.04, 1.1, 1.25, 2.6]) }} style={centro}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="portalBrilho" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
              <Stop offset="0.18" stopColor={cor} stopOpacity="0.85" />
              <Stop offset="0.55" stopColor={cor} stopOpacity="0.25" />
              <Stop offset="1" stopColor={cor} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="50" fill="url(#portalBrilho)" />
        </Svg>
      </Camada>
      <Camada trilhas={{ opacity: opacAneis, rotate: faixa([0, 3], [0, 520]), scale: escalaAneis }} style={centro}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          {[14, 22, 31, 41].map((r, i) => (
            <Circle key={r} cx="50" cy="50" r={r} fill="none" stroke={i % 2 ? '#FFFFFF' : cor} strokeWidth={i === 0 ? 1.4 : 0.7} strokeDasharray={`${3 + i * 2} ${2 + i}`} opacity={0.85 - i * 0.12} />
          ))}
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <Path key={k} d="M50 50 Q62 40 66 26 Q70 12 84 8" stroke={cor} strokeWidth="0.9" fill="none" opacity="0.7" transform={`rotate(${k * 60} 50 50)`} />
          ))}
        </Svg>
      </Camada>
      <Camada trilhas={{ opacity: opacAneis, rotate: faixa([0, 3], [0, -380]), scale: escalaAneis }} style={centro}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Circle cx="50" cy="50" r="18" fill="none" stroke="#FFFFFF" strokeWidth="0.5" strokeDasharray="0.6 2.4" opacity="0.9" />
          <Circle cx="50" cy="50" r="36" fill="none" stroke={cor} strokeWidth="0.5" strokeDasharray="8 3 1 3" opacity="0.7" />
          {Array.from({ length: 12 }, (_, k) => (
            <Circle key={k} cx={50 + Math.cos((k / 12) * Math.PI * 2) * 27} cy={50 + Math.sin((k / 12) * Math.PI * 2) * 27} r="0.9" fill="#FFFFFF" />
          ))}
        </Svg>
      </Camada>
      <Camada trilhas={{ opacity: faixa([0, 0.4, 1, 1.3, 2.2, 2.6, 3], [0, 0.9, 0.7, 0.35, 0.35, 0.7, 0]), scale: faixa([0, 1, 2, 3], [0.4, 1.6, 1.9, 3.4]) }} style={centro}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          {RAIOS.map((r, i) => (
            <Line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke={i % 3 ? cor : '#FFFFFF'} strokeWidth={r.w} strokeLinecap="round" />
          ))}
        </Svg>
      </Camada>
      <Camada trilhas={{ opacity: faixa([0, 0.85, 1, 1.25, 3], [0, 0, 0.9, 0, 0]) }} style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF' }]} />
      {opcoes.titulo ? (
        <Camada trilhas={{ opacity: faixa([0, 1.05, 1.25, 2.05, 2.35, 3], [0, 0, 1, 1, 0, 0]), translateY: faixa([0, 1, 1.3, 3], [18, 18, 0, -6]) }} style={[StyleSheet.absoluteFill, estilos.cartao]}>
          <View style={estilos.faixaTitulo} />
          {opcoes.rotulo ? <Text style={estilos.rotulo}>{opcoes.rotulo}</Text> : null}
          <View style={[estilos.traco, { backgroundColor: cor }]} />
          <Text style={estilos.titulo}>{opcoes.titulo}</Text>
          <View style={[estilos.traco, { backgroundColor: cor }]} />
        </Camada>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------- duelo

const FAIXAS = 9;
const ESTATICA = (() => {
  const rnd = aleatorioComSemente(313);
  return Array.from({ length: 70 }, () => ({ x: rnd() * 100, y: rnd() * 100, w: 2 + rnd() * 14, h: 0.4 + rnd() * 1.2, c: rnd() > 0.7 ? '#FF3B5C' : rnd() > 0.5 ? '#38E8FF' : '#9C9CA8' }));
})();

function CamadaDuelo({ opcoes }: { opcoes: OpcoesTransicao }) {
  const { width, height } = useWindowDimensions();
  const alturaFaixa = height / FAIXAS + 1;
  const tamanhoOlho = Math.min(width, height) * 0.42;

  return (
    <View style={StyleSheet.absoluteFill}>
      {Array.from({ length: FAIXAS }, (_, i) => {
        const lado = i % 2 ? 1 : -1;
        const c0 = 0.001 + i * 0.045;
        const r0 = 2 + i * 0.045;
        return (
          <Camada
            key={i}
            trilhas={{ translateX: faixa([0, c0, c0 + 0.55, r0, r0 + 0.5, 3], [lado * width, lado * width, 0, 0, -lado * width, -lado * width]) }}
            style={[estilos.faixa, { top: i * (alturaFaixa - 1), height: alturaFaixa, backgroundColor: i % 2 ? '#1C030C' : '#120208' }]}
          >
            <View style={[estilos.fio, { backgroundColor: cores.ruido, top: 0 }]} />
            <View style={[estilos.fio, { backgroundColor: '#38E8FF', top: 3, opacity: 0.5, left: lado * 18 }]} />
          </Camada>
        );
      })}
      <Camada trilhas={{ opacity: faixa([0, 0.3, 0.5, 0.7, 0.9, 1.2, 1.6, 2, 2.4, 3], [0, 0.8, 0.2, 0.9, 0.3, 0.7, 0.25, 0.6, 0, 0]) }} style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          {ESTATICA.map((e, i) => (
            <Rect key={i} x={e.x} y={e.y} width={e.w} height={e.h} fill={e.c} opacity="0.5" />
          ))}
        </Svg>
      </Camada>
      <Camada trilhas={{ translateX: faixa([0, 1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 3], [0, 0, -9, 8, -6, 5, -3, 0, 0]) }} style={[StyleSheet.absoluteFill, estilos.cartao]}>
        <Camada
          trilhas={{
            opacity: faixa([0, 0.55, 0.75, 2.15, 2.45, 3], [0, 0, 1, 1, 0, 0]),
            scale: faixa([0, 0.55, 0.85, 1, 3], [0.2, 0.2, 1.18, 1, 1.05]),
            scaleY: faixa([0, 0.7, 1, 1.15, 1.25, 1.4, 3], [0.05, 0.05, 1, 1, 0.1, 1, 1]),
          }}
          style={{ width: tamanhoOlho, height: tamanhoOlho * 0.62 }}
        >
          <Svg width="100%" height="100%" viewBox="0 0 160 100">
            <Defs>
              <RadialGradient id="olhoDuelo" cx="0.5" cy="0.5" r="0.5">
                <Stop offset="0" stopColor="#FFE1E7" />
                <Stop offset="0.45" stopColor="#FF3B5C" />
                <Stop offset="1" stopColor="#5A0716" />
              </RadialGradient>
            </Defs>
            <Ellipse cx="80" cy="50" rx="78" ry="46" fill="#050208" stroke="#FF3B5C" strokeWidth="4" />
            <Ellipse cx="80" cy="50" rx="62" ry="38" fill="url(#olhoDuelo)" />
            <Ellipse cx="80" cy="50" rx="11" ry="34" fill="#050208" />
            <Ellipse cx="64" cy="36" rx="9" ry="6" fill="#FFFFFF" opacity="0.85" />
            <G opacity="0.6">
              <Ellipse cx="74" cy="50" rx="78" ry="46" fill="none" stroke="#38E8FF" strokeWidth="2" />
              <Ellipse cx="86" cy="50" rx="78" ry="46" fill="none" stroke="#FF2FD0" strokeWidth="2" />
            </G>
          </Svg>
        </Camada>
        <Camada trilhas={{ opacity: faixa([0, 0.8, 0.95, 2.1, 2.4, 3], [0, 0, 1, 1, 0, 0]), scale: faixa([0, 0.8, 1, 1.1, 3], [2.4, 2.4, 0.94, 1, 1.04]) }} style={{ marginTop: 18 }}>
          <Text style={[estilos.grito, estilos.gritoCiano]}>{opcoes.titulo}</Text>
          <Text style={[estilos.grito, estilos.gritoMagenta]}>{opcoes.titulo}</Text>
          <Text style={estilos.grito}>{opcoes.titulo}</Text>
          {opcoes.rotulo ? <Text style={estilos.subGrito}>{opcoes.rotulo}</Text> : null}
        </Camada>
      </Camada>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  rotulo: { fontFamily: fontes.corpoForte, fontSize: 14, letterSpacing: 4, textTransform: 'uppercase', textAlign: 'center', color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 8 },
  faixaTitulo: { position: 'absolute', left: 0, right: 0, top: '50%', height: 190, marginTop: -95, backgroundColor: 'rgba(3,4,10,0.62)' },
  traco: { width: 160, height: 2, marginVertical: 12, opacity: 0.8 },
  titulo: { fontFamily: fontes.tituloPesado, fontSize: 34, color: '#FFFFFF', textAlign: 'center', letterSpacing: 1.5, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 12 },
  faixa: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  fio: { position: 'absolute', left: 0, right: 0, height: 2 },
  grito: { fontFamily: fontes.tituloPesado, fontSize: 44, color: '#FFF1F4', letterSpacing: 3, textAlign: 'center' },
  gritoCiano: { position: 'absolute', left: -5, right: 5, color: '#38E8FF', opacity: 0.7 },
  gritoMagenta: { position: 'absolute', left: 5, right: -5, color: '#FF2FD0', opacity: 0.7 },
  subGrito: { fontFamily: fontes.corpoForte, fontSize: 15, color: '#FF9DB0', letterSpacing: 3, textAlign: 'center', marginTop: 8, textTransform: 'uppercase' },
});
