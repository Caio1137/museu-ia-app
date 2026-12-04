import { NavigationContext } from '@react-navigation/native';
import { useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useConfiguracoes } from '../../configuracoes/ConfiguracoesContext';
import { quadrosChave, type Curva, type Faixa, type Trilhas } from './trilhas';

export * from './trilhas';

// motor das animações em loop: Web Animations no navegador, Animated no celular
const CURVA_NATIVA: Readonly<Record<Curva, (t: number) => number>> = {
  linear: Easing.linear,
  suave: Easing.inOut(Easing.sin),
  saida: Easing.out(Easing.cubic),
  entrada: Easing.in(Easing.cubic),
};

export const NA_WEB = Platform.OS === 'web';

export function estiloInterpolado(motor: Animated.Value, trilhas: Trilhas, curva: Curva = 'linear'): Record<string, unknown> {
  const easing = CURVA_NATIVA[curva];
  const trilha = (f: Faixa) => motor.interpolate({ inputRange: [...f.inputRange], outputRange: [...f.outputRange], easing });
  const transform: Record<string, unknown>[] = [];
  if (trilhas.translateX) transform.push({ translateX: trilha(trilhas.translateX) });
  if (trilhas.translateY) transform.push({ translateY: trilha(trilhas.translateY) });
  if (trilhas.rotate) transform.push({ rotate: motor.interpolate({ inputRange: [...trilhas.rotate.inputRange], outputRange: trilhas.rotate.outputRange.map((g) => `${g}deg`), easing }) });
  if (trilhas.scale) transform.push({ scale: trilha(trilhas.scale) });
  if (trilhas.scaleX) transform.push({ scaleX: trilha(trilhas.scaleX) });
  if (trilhas.scaleY) transform.push({ scaleY: trilha(trilhas.scaleY) });
  return { ...(trilhas.opacity ? { opacity: trilha(trilhas.opacity) } : null), ...(transform.length ? { transform } : null) };
}

// quando animar

type Navegacao = { isFocused(): boolean; addListener(evento: 'focus' | 'blur', cb: () => void): () => void };
const lojas = new WeakMap<object, { inscrever: (cb: () => void) => () => void; ler: () => boolean }>();
const sempreSim = () => true;
const semInscricao = () => () => undefined;

function lojaDeFoco(navegacao: Navegacao) {
  let loja = lojas.get(navegacao);
  if (!loja) {
    loja = {
      inscrever: (cb) => {
        const a = navegacao.addListener('focus', cb);
        const b = navegacao.addListener('blur', cb);
        return () => {
          a();
          b();
        };
      },
      ler: () => navegacao.isFocused(),
    };
    lojas.set(navegacao, loja);
  }
  return loja;
}

export function useTelaEmFoco(): boolean {
  const navegacao = useContext(NavigationContext) as Navegacao | undefined;
  const loja = !NA_WEB && navegacao ? lojaDeFoco(navegacao) : null;
  return useSyncExternalStore(loja?.inscrever ?? semInscricao, loja?.ler ?? sempreSim, sempreSim);
}

export function useAnimacoesLigadas(): boolean {
  const { config } = useConfiguracoes();
  const emFoco = useTelaEmFoco();
  return !config.reduzirAnimacoes && emFoco;
}

// componente

export interface PropsMovimento extends Omit<ViewProps, 'style' | 'children'> {
  readonly trilhas: Trilhas;
  readonly duracao: number;
  readonly fase?: number;
  readonly atraso?: number;
  readonly repetir?: boolean;
  readonly manter?: boolean;
  readonly curva?: Curva;
  readonly ativo?: boolean;
  readonly style?: StyleProp<ViewStyle>;
  readonly children?: ReactNode;
}

interface Parametros {
  readonly trilhas: Trilhas;
  readonly duracao: number;
  readonly fase: number;
  readonly atraso: number;
  readonly repetir: boolean;
  readonly manter: boolean;
  readonly curva: Curva;
}

export function Movimento(props: PropsMovimento) {
  const { trilhas, duracao, fase = 0, atraso = 0, repetir = true, manter = false, curva = 'linear', ativo = true, style, children, ...resto } = props;
  const ligado = useAnimacoesLigadas() && ativo && duracao > 0;
  const chave = ligado ? JSON.stringify({ trilhas, duracao, fase, atraso, repetir, manter, curva } satisfies Parametros) : '';
  return NA_WEB ? (
    <MovimentoWeb chave={chave} style={style} resto={resto}>
      {children}
    </MovimentoWeb>
  ) : (
    <MovimentoNativo chave={chave} style={style} resto={resto}>
      {children}
    </MovimentoNativo>
  );
}

interface PropsInternas {
  readonly chave: string;
  readonly style?: StyleProp<ViewStyle>;
  readonly resto: Omit<ViewProps, 'style' | 'children'>;
  readonly children?: ReactNode;
}

function MovimentoWeb({ chave, style, resto, children }: PropsInternas) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  // web: Web Animations API, roda na GPU sem re-render do React
  useLayoutEffect(() => {
    const elemento = ref.current as unknown as HTMLElement | null;
    if (!chave || !elemento || typeof elemento.animate !== 'function') return;
    const p = JSON.parse(chave) as Parametros;
    const criar = () =>
      elemento.animate(quadrosChave(p.trilhas, p.curva), {
        duration: p.duracao,
        iterations: p.repetir ? Infinity : 1,
        // atraso negativo = começa no meio do ciclo (fase)
        delay: p.repetir ? p.atraso - p.fase * p.duracao : p.atraso,
        fill: p.repetir ? 'backwards' : p.manter ? 'both' : 'backwards',
      });
    if (!p.repetir || typeof IntersectionObserver === 'undefined') {
      const unica = criar();
      return () => unica.cancel();
    }
    // pausa o loop quando a peça sai da tela (fora de vista o navegador não usa a GPU e o jogo travava)
    let animacao: Animation | null = null;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas[entradas.length - 1].isIntersecting) {
          if (!animacao) {
            animacao = criar();
            animacao.startTime = 0; // mesmo relógio para todas, assim ficam sincronizadas
          } else if (animacao.playState === 'paused') {
            animacao.play();
          }
        } else if (animacao?.playState === 'running') {
          animacao.pause();
        }
      },
      { rootMargin: '160px' },
    );
    observador.observe(elemento);
    return () => {
      observador.disconnect();
      animacao?.cancel();
    };
  }, [chave]);
  return (
    <View ref={ref} style={style} {...resto}>
      {children}
    </View>
  );
}

function MovimentoNativo({ chave, style, resto, children }: PropsInternas) {
  const [valor] = useState(() => new Animated.Value(0));
  const p = chave ? (JSON.parse(chave) as Parametros) : null;

  useEffect(() => {
    if (!chave) return;
    const q = JSON.parse(chave) as Parametros;
    valor.setValue(0);
    const passo = Animated.timing(valor, { toValue: 1, duration: q.duracao, easing: Easing.linear, useNativeDriver: true });
    const animacao = q.repetir ? Animated.loop(passo) : passo;
    const espera = setTimeout(() => animacao.start(), Math.max(0, q.atraso));
    return () => {
      clearTimeout(espera);
      animacao.stop();
    };
  }, [chave, valor]);

  let animado: Record<string, unknown> | null = null;
  if (p) {
    // A fase desloca o ciclo: (valor + fase) mod 1, calculado no driver nativo.
    const motor = (p.repetir && p.fase ? Animated.modulo(Animated.add(valor, p.fase), 1) : valor) as unknown as Animated.Value;
    animado = estiloInterpolado(motor, p.trilhas, p.curva);
  }
  return (
    <Animated.View style={[style, animado as Animated.WithAnimatedValue<StyleProp<ViewStyle>>]} {...resto}>
      {children}
    </Animated.View>
  );
}
