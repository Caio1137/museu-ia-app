import { StyleSheet, Text, View } from 'react-native';
import { cores, espaco, fontes, raio } from '../theme/tema';

type Tipo = 'brasil' | 'concluida' | 'bloqueada' | 'neutra' | 'era';

/** Selo curto de status. Sempre com texto, para não depender só da cor. */
export function Etiqueta({ texto, tipo = 'neutra', cor }: { readonly texto: string; readonly tipo?: Tipo; readonly cor?: string }) {
  if (tipo === 'brasil') {
    return (
      <View style={estilos.brasil}>
        <View style={estilos.losangoBrasil} />
        <Text style={[estilos.texto, { color: cores.brasilOuro }]}>{texto}</Text>
      </View>
    );
  }
  return (
    <View style={[estilos.base, estilos[tipo], cor ? { borderColor: cor } : null]}>
      <Text style={[estilos.texto, estilos[`texto_${tipo}`], cor ? { color: cor } : null]}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  base: { alignSelf: 'flex-start', borderRadius: raio.total, paddingHorizontal: espaco.md, paddingVertical: 3, borderWidth: 1 },
  brasil: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: raio.total,
    paddingHorizontal: espaco.md,
    paddingVertical: 3,
    backgroundColor: 'rgba(20, 70, 44, 0.9)',
    borderWidth: 1,
    borderColor: cores.brasil,
  },
  losangoBrasil: { width: 8, height: 8, backgroundColor: cores.brasilOuro, transform: [{ rotate: '45deg' }] },
  concluida: { borderColor: cores.sucesso, backgroundColor: 'rgba(18, 52, 36, 0.8)' },
  bloqueada: { borderColor: cores.linha, backgroundColor: 'rgba(20, 26, 46, 0.8)' },
  neutra: { borderColor: cores.lataoEscuro, backgroundColor: 'rgba(36, 28, 18, 0.8)' },
  era: { borderColor: cores.latao, backgroundColor: 'rgba(11, 14, 26, 0.8)' },
  texto: { fontFamily: fontes.corpoForte, fontSize: 12.5, letterSpacing: 0.6 },
  texto_concluida: { color: cores.sucesso },
  texto_bloqueada: { color: cores.textoSuave },
  texto_neutra: { color: cores.lataoClaro },
  texto_era: { color: cores.lataoClaro },
});
