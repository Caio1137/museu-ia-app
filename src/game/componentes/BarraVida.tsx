import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { cores, fontes } from '../../theme/tema';

/** Barra de vida/luz animada, com segmentos. `valor` vai de 0 a 1. */
export function BarraVida({ rotulo, valor, cor, segmentos = 3 }: { rotulo: string; valor: number; cor: string; segmentos?: number }) {
  const [animado] = useState(() => new Animated.Value(valor));

  useEffect(() => {
    Animated.timing(animado, { toValue: valor, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [animado, valor]);

  const largura = animado.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View
      style={estilos.raiz}
      accessibilityRole="progressbar"
      accessibilityLabel={rotulo}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(valor * 100) }}
    >
      <Text style={[estilos.rotulo, { color: cor }]}>{rotulo}</Text>
      <View style={[estilos.trilho, { borderColor: cor }]}>
        <Animated.View style={[estilos.preenchimento, { width: largura, backgroundColor: cor }]} />
        {Array.from({ length: segmentos - 1 }, (_, i) => (
          <View key={i} style={[estilos.divisao, { left: `${((i + 1) / segmentos) * 100}%` }]} />
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { gap: 4, minWidth: 150 },
  rotulo: { fontFamily: fontes.corpoForte, fontSize: 12, letterSpacing: 1.4, textTransform: 'uppercase' },
  trilho: { height: 14, borderWidth: 1.5, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.55)', overflow: 'hidden' },
  preenchimento: { height: '100%' },
  divisao: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: cores.noite },
});
