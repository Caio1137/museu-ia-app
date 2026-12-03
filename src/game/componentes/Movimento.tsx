import { NavigationContext } from '@react-navigation/native';
import { useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useConfiguracoes } from '../../configuracoes/ConfiguracoesContext';
import { quadrosChave, type Curva, type Faixa, type Trilhas } from './trilhas';

export * from './trilhas';

/**
 * Motor das animações contínuas do jogo (respirar, girar, piscar, flutuar, cair...).
 *
 * No navegador, cada movimento vira uma animação da Web Animations API: o próprio navegador
 * anima transform e opacidade na GPU, sem rodar JavaScript nem redesenhar o React a cada quadro.
 * Por isso a tela continua lisa mesmo enquanto o jogo monta uma sala nova.
 * No celular, o mesmo movimento usa o Animated com driver nativo (roda na thread de interface).
 *
 * Um movimento é descrito por "trilhas": para cada propriedade, pontos de 0 a 1 do ciclo
 * (`inputRange`) e o valor em cada ponto (`outputRange`), como no `interpolate` do Animated.
 */

const CURVA_NATIVA: Readonly<Record<Curva, (t: number) => number>> = {
  linear: Easing.linear,
  suave: Easing.inOut(Easing.sin),
  saida: Easing.out(Easing.cubic),
  entrada: Easing.in(Easing.cubic),
};

export const NA_WEB = Platform.OS === 'web';

/** Estilo animado (celular): as mesmas trilhas aplicadas a um Animated.Value. */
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

// ---------------------------------------------------------------- quando animar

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

/**
 * A tela está na frente? No celular, telas que ficaram para trás na pilha param de animar
 * (o componente re-renderiza). No navegador quem cuida disso é o próprio MovimentoWeb,
 * que pausa a animação sem re-renderizar nada.
 */
export function useTelaEmFoco(): boolean {
  const navegacao = useContext(NavigationContext) as Navegacao | undefined;
  const loja = !NA_WEB && navegacao ? lojaDeFoco(navegacao) : null;
  return useSyncExternalStore(loja?.inscrever ?? semInscricao, loja?.ler ?? sempreSim, sempreSim);
}

/** As animações decorativas devem rodar agora? (respeita "Reduzir animações" e a tela em foco) */
export function useAnimacoesLigadas(): boolean {
  const { config } = useConfiguracoes();
  const emFoco = useTelaEmFoco();
  return !config.reduzirAnimacoes && emFoco;
}

// ---------------------------------------------------------------- componente

export interface PropsMovimento extends Omit<ViewProps, 'style' | 'children'> {
  readonly trilhas: Trilhas;
  /** Duração de um ciclo (ou da animação inteira, se não repetir), em ms. */
  readonly duracao: number;
  /** Ponto do ciclo onde a animação começa (0 a 1). Serve para dessincronizar peças iguais. */
  readonly fase?: number;
  /** Espera antes de começar, em ms. */
  readonly atraso?: number;
  /** Repete para sempre (padrão) ou toca uma vez. */
  readonly repetir?: boolean;
  /** Ao tocar uma vez: fica no último quadro (em vez de voltar ao estilo fixo). */
  readonly manter?: boolean;
  readonly curva?: Curva;
  /** Liga e desliga o movimento sem desmontar o conteúdo. */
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

/** View que se mexe sozinha conforme as trilhas. Sem movimento, fica no estilo fixo. */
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
  // useLayoutEffect: a animação começa antes da primeira pintura (nada "pisca" no lugar final).
  useLayoutEffect(() => {
    const elemento = ref.current as unknown as HTMLElement | null;
    if (!chave || !elemento || typeof elemento.animate !== 'function') return;
    const p = JSON.parse(chave) as Parametros;
    const criar = () =>
      elemento.animate(quadrosChave(p.trilhas, p.curva), {
        duration: p.duracao,
        iterations: p.repetir ? Infinity : 1,
        // Atraso negativo começa no meio do ciclo: é assim que a fase funciona no navegador.
        delay: p.repetir ? p.atraso - p.fase * p.duracao : p.atraso,
        fill: p.repetir ? 'backwards' : p.manter ? 'both' : 'backwards',
      });
    if (!p.repetir || typeof IntersectionObserver === 'undefined') {
      const unica = criar();
      return () => unica.cancel();
    }
    // Animações em loop só rodam com a peça na tela (ou quase). O navegador não consegue levar
    // para a GPU uma animação fora da tela ou numa tela escondida (display: none) e passaria
    // a recalcular estilos a cada quadro. Fora de vista, a animação pausa; de volta, continua.
    let animacao: Animation | null = null;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas[entradas.length - 1].isIntersecting) {
          if (!animacao) {
            animacao = criar();
            // Todas contam a partir do mesmo relógio: peças com o mesmo ritmo ficam sincronizadas.
            animacao.startTime = 0;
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
