import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';

/**
 * Faz o conteúdo caber na altura disponível, sem rolagem: se ele for mais alto que a tela,
 * diminui a escala de tudo (como um zoom menor) e centraliza; se couber, só centraliza na vertical.
 * O conteúdo é medido sempre na largura cheia, então a escala nunca entra em ciclo.
 * Com `preencher`, o conteúdo ocupa pelo menos a tela toda (filhos com flex: 1 se esticam).
 */
export function Encaixar({ children, style, centralizar = true, preencher = false }: { children: ReactNode; style?: StyleProp<ViewStyle>; centralizar?: boolean; preencher?: boolean }) {
  const [area, setArea] = useState(0);
  const [natural, setNatural] = useState(0);
  const pronto = area > 0 && natural > 0;
  const escala = pronto ? Math.min(1, area / natural) : 1;
  const sobra = pronto && centralizar ? Math.max(0, (area - natural * escala) / 2) : 0;
  const medir = (definir: (v: number) => void) => (e: LayoutChangeEvent) => definir(Math.round(e.nativeEvent.layout.height));
  return (
    <View style={[estilos.area, style]} onLayout={medir(setArea)}>
      <View onLayout={medir(setNatural)} style={[estilos.conteudo, { top: sobra, transform: [{ scale: escala }] }, preencher && area > 0 ? { minHeight: area / escala } : null]}>
        {children}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  area: { flex: 1, overflow: 'hidden' },
  conteudo: { position: 'absolute', left: 0, right: 0, transformOrigin: 'top center' },
});
