import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLayout } from '../hooks/useLayout';
import { espaco } from '../theme/tema';

/** Grade responsiva: 1 coluna no celular, 2 no tablet e 3 no computador. */
export function Grade({ children, maxColunas = 3 }: { readonly children: ReactNode; readonly maxColunas?: number }) {
  const { colunas } = useLayout();
  const n = Math.min(colunas, maxColunas);
  return (
    <View style={estilos.grade}>
      {Children.toArray(children).map((filho, i) => (
        <View key={i} style={[estilos.celula, { width: `${100 / n}%` }]}>
          {filho}
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -espaco.sm / 2 },
  celula: { padding: espaco.sm / 2 },
});
