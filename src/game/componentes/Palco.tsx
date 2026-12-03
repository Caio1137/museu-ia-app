import { memo, type ReactNode } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * Área de desenho com proporção fixa. Tudo o que fica por cima (personagens, objetos
 * interativos) usa coordenadas do desenho, então continua no lugar certo em qualquer tela.
 */
export function Palco({
  largura,
  altura,
  baseLargura,
  baseAltura,
  children,
}: {
  largura: number;
  altura: number;
  baseLargura: number;
  baseAltura: number;
  children: ReactNode;
}) {
  const escala = Math.min(largura / baseLargura, altura / baseAltura);
  return <View style={{ width: baseLargura * escala, height: baseAltura * escala, overflow: 'hidden' }}>{children}</View>;
}

/** Converte coordenadas do desenho em posição percentual sobre o palco. */
export function noPalco(x: number, y: number, baseLargura = 1200, baseAltura = 900): { left: DimensionValue; top: DimensionValue } {
  return { left: `${(x / baseLargura) * 100}%`, top: `${(y / baseAltura) * 100}%` };
}

/** Svg que preenche o contêiner. `recorte` (slice) cobre tudo cortando sobras; `encaixe` (meet) mostra tudo. */
export function CenaSvg({ children, viewBox = '0 0 1200 900', recorte = true }: { children: ReactNode; viewBox?: string; recorte?: boolean }) {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox={viewBox} preserveAspectRatio={`xMidYMid ${recorte ? 'slice' : 'meet'}`}>
      {children}
    </Svg>
  );
}

/** Escurece as bordas da tela, concentrando o olhar no centro. */
export const Vinheta = memo(function Vinheta({ forca = 0.75, cor = '#000000' }: { forca?: number; cor?: string }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id={`vinheta${cor.replace('#', '')}`} cx="0.5" cy="0.5" r="0.75">
            <Stop offset="0.45" stopColor={cor} stopOpacity="0" />
            <Stop offset="1" stopColor={cor} stopOpacity={forca} />
          </RadialGradient>
        </Defs>
        <Rect width="100" height="100" fill={`url(#vinheta${cor.replace('#', '')})`} />
      </Svg>
    </View>
  );
});
