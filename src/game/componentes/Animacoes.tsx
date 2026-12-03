import { useCallback, useState, type ReactNode } from 'react';
import { Animated, Platform, type StyleProp, type ViewStyle } from 'react-native';
import { useConfiguracoes } from '../../configuracoes/ConfiguracoesContext';
import { Movimento } from './Movimento';

/** No navegador o driver nativo de animação não existe. */
export const DRIVER_NATIVO = Platform.OS !== 'web';

interface PropsAnimacao {
  readonly children: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
}

/** Sobe e desce devagar, como algo que respira ou flutua. */
export function Flutuar({ children, style, amplitude = 7, duracao = 2800, atraso = 0 }: PropsAnimacao & { amplitude?: number; duracao?: number; atraso?: number }) {
  return (
    <Movimento style={style} duracao={duracao} atraso={atraso} curva="suave" trilhas={{ translateY: { inputRange: [0, 0.5, 1], outputRange: [0, -amplitude, 0] } }}>
      {children}
    </Movimento>
  );
}

/** Pulsa o brilho e o tamanho, para chamar a atenção (objetos interativos, portais). Parado, fica um pouco apagado. */
export function Pulsar({ children, style, ativo = true, escala = 1.12, duracao = 1600 }: PropsAnimacao & { ativo?: boolean; escala?: number; duracao?: number }) {
  return (
    <Movimento
      style={[style, { opacity: 0.75 }]}
      ativo={ativo}
      duracao={duracao}
      curva="suave"
      trilhas={{ scale: { inputRange: [0, 0.5, 1], outputRange: [1, escala, 1] }, opacity: { inputRange: [0, 0.5, 1], outputRange: [0.75, 1, 0.75] } }}
    >
      {children}
    </Movimento>
  );
}

/** Aparece com um leve fade e deslize ao montar. */
export function Surgir({ children, style, atraso = 0, deslocamento = 14 }: PropsAnimacao & { atraso?: number; deslocamento?: number }) {
  return (
    <Movimento
      style={style}
      duracao={520}
      atraso={atraso}
      repetir={false}
      curva="saida"
      trilhas={{ opacity: { inputRange: [0, 1], outputRange: [0, 1] }, ...(deslocamento ? { translateY: { inputRange: [0, 1], outputRange: [deslocamento, 0] } } : null) }}
    >
      {children}
    </Movimento>
  );
}

/** Câmera lenta que se aproxima da cena (efeito "Ken Burns"), para ilustrações paradas ganharem movimento. */
export function Aproximar({ children, style, escala = 1.08, duracao = 16000, deslocamento = 0 }: PropsAnimacao & { escala?: number; duracao?: number; deslocamento?: number }) {
  return (
    <Movimento
      style={style}
      duracao={duracao}
      repetir={false}
      manter
      curva="saida"
      trilhas={{ scale: { inputRange: [0, 1], outputRange: [1, escala] }, translateX: { inputRange: [0, 1], outputRange: [0, deslocamento] } }}
    >
      {children}
    </Movimento>
  );
}

/** Tremor de impacto (golpes no duelo). Devolve o estilo animado e a função que dispara o tremor. */
export function useTremor(intensidade = 12) {
  const { config, sistemaReduzMovimento } = useConfiguracoes();
  const [valor] = useState(() => new Animated.Value(0));

  const tremer = useCallback(() => {
    if (config.reduzirAnimacoes || sistemaReduzMovimento) {
      return;
    }
    const passo = (toValue: number) => Animated.timing(valor, { toValue, duration: 45, useNativeDriver: DRIVER_NATIVO });
    Animated.sequence([passo(intensidade), passo(-intensidade), passo(intensidade * 0.6), passo(-intensidade * 0.6), passo(0)]).start();
  }, [valor, intensidade, config.reduzirAnimacoes, sistemaReduzMovimento]);

  return { estiloTremor: { transform: [{ translateX: valor }] }, tremer };
}

/** Clarão rápido (raio, golpe). Devolve a opacidade animada e a função que dispara o clarão. */
export function useClarao() {
  const { config, sistemaReduzMovimento } = useConfiguracoes();
  const [valor] = useState(() => new Animated.Value(0));

  const piscar = useCallback(
    (intensidade = 0.8) => {
      if (config.reduzirAnimacoes) {
        return;
      }
      const forca = sistemaReduzMovimento ? intensidade * 0.3 : intensidade;
      Animated.sequence([
        Animated.timing(valor, { toValue: forca, duration: 60, useNativeDriver: DRIVER_NATIVO }),
        Animated.timing(valor, { toValue: 0, duration: 380, useNativeDriver: DRIVER_NATIVO }),
      ]).start();
    },
    [valor, config.reduzirAnimacoes, sistemaReduzMovimento],
  );

  return { opacidadeClarao: valor, piscar };
}
