import { Pressable, StyleSheet, Text, View, type PressableStateCallbackType } from 'react-native';
import { useConfiguracoes } from '../../configuracoes/ConfiguracoesContext';
import { audio } from '../../services/audio';
import { cores, fontes } from '../../theme/tema';
import { useMenuSistema } from './MenuSistema';

type Estado = PressableStateCallbackType & { hovered?: boolean };

/** Botão redondo de latão com o ícone de pausa (três linhas). */
export function BotaoPausa() {
  const { abrirPausa } = useMenuSistema();
  const { textos } = useConfiguracoes();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={textos.comum.pausa}
      onPress={abrirPausa}
      hitSlop={8}
      style={(e) => [estilos.redondo, (e as Estado).hovered ? estilos.redondoHover : null, e.pressed ? estilos.pressionado : null]}
    >
      {[0, 1, 2].map((i) => (
        <View key={i} style={estilos.linhaIcone} />
      ))}
    </Pressable>
  );
}

/** Botão de voltar com seta, para telas de menu e para sair de uma era. */
export function BotaoVoltar({ rotulo, onPress, compacto = false }: { rotulo: string; onPress: () => void; compacto?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      onPress={() => {
        audio.tocar('clique');
        onPress();
      }}
      hitSlop={8}
      style={(e) => [estilos.voltar, (e as Estado).hovered ? estilos.redondoHover : null, e.pressed ? estilos.pressionado : null]}
    >
      <View style={estilos.setaVoltar} />
      {compacto ? null : <Text style={estilos.voltarTexto}>{rotulo}</Text>}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  redondo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: cores.latao,
    backgroundColor: 'rgba(12, 14, 28, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  redondoHover: { borderColor: cores.lataoClaro, backgroundColor: '#2A2216' },
  pressionado: { transform: [{ scale: 0.94 }] },
  linhaIcone: { width: 20, height: 3, borderRadius: 2, backgroundColor: cores.lataoClaro },
  voltar: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: cores.lataoEscuro,
    backgroundColor: 'rgba(12, 14, 28, 0.85)',
  },
  setaVoltar: {
    width: 0,
    height: 0,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderRightWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: cores.lataoClaro,
  },
  voltarTexto: { fontFamily: fontes.titulo, fontSize: 15, color: cores.lataoClaro, letterSpacing: 1 },
});
