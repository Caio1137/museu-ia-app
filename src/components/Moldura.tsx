import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { cores, espaco, raio } from '../theme/tema';

type Tom = 'escuro' | 'pergaminho' | 'sucesso' | 'erro' | 'aviso' | 'memoria';

interface Props {
  readonly children: ReactNode;
  readonly tom?: Tom;
  readonly style?: StyleProp<ViewStyle>;
  /** Cor dos losangos dos cantos. */
  readonly corCanto?: string;
}

/** Painel com moldura dupla e cantos em losango, como uma placa de museu. */
export function Moldura({ children, tom = 'escuro', style, corCanto }: Props) {
  const canto = corCanto ?? (tom === 'pergaminho' ? '#8C6B3A' : COR_CANTO[tom]);
  return (
    <View style={[estilos.base, estilos[tom], style]}>
      <View pointerEvents="none" style={[estilos.interna, { borderColor: canto }]} />
      {(['ne', 'no', 'se', 'so'] as const).map((p) => (
        <View key={p} pointerEvents="none" style={[estilos.canto, estilos[p], { backgroundColor: canto }]} />
      ))}
      {children}
    </View>
  );
}

const COR_CANTO: Readonly<Record<Tom, string>> = {
  escuro: cores.latao,
  pergaminho: '#8C6B3A',
  sucesso: cores.sucesso,
  erro: cores.erro,
  aviso: cores.aviso,
  memoria: cores.memoria,
};

const estilos = StyleSheet.create({
  base: { borderRadius: raio.sm, padding: espaco.lg + 4, gap: espaco.sm, borderWidth: 1.5 },
  interna: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderWidth: 1, borderRadius: 3, opacity: 0.35 },
  canto: { position: 'absolute', width: 9, height: 9, transform: [{ rotate: '45deg' }] },
  no: { top: -5, left: -5 },
  ne: { top: -5, right: -5 },
  so: { bottom: -5, left: -5 },
  se: { bottom: -5, right: -5 },
  escuro: { backgroundColor: cores.painel, borderColor: cores.lataoEscuro },
  pergaminho: { backgroundColor: cores.pergaminho, borderColor: '#8C6B3A' },
  sucesso: { backgroundColor: 'rgba(18, 52, 36, 0.92)', borderColor: cores.sucesso },
  erro: { backgroundColor: 'rgba(58, 12, 22, 0.92)', borderColor: cores.erro },
  aviso: { backgroundColor: 'rgba(58, 44, 10, 0.92)', borderColor: cores.aviso },
  memoria: { backgroundColor: 'rgba(8, 36, 40, 0.92)', borderColor: cores.memoria },
});
