import { useWindowDimensions } from 'react-native';
import { espaco } from '../theme/tema';

/** Pontos de quebra do layout responsivo: celular, tablet e computador. */
export const BREAKPOINT_TABLET = 640;
export const BREAKPOINT_DESKTOP = 1024;

export function useLayout() {
  const { width } = useWindowDimensions();
  const colunas = width >= BREAKPOINT_DESKTOP ? 3 : width >= BREAKPOINT_TABLET ? 2 : 1;
  return {
    largura: width,
    colunas,
    telaLarga: width >= BREAKPOINT_TABLET,
    margem: width >= BREAKPOINT_TABLET ? espaco.xxl : espaco.lg,
  };
}
