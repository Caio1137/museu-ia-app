import { Pressable, StyleSheet, Text, View, type PressableStateCallbackType } from 'react-native';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { audio, type Efeito } from '../services/audio';
import { ALVO_TOQUE_MINIMO, cores, espaco, fontes, raio } from '../theme/tema';

type Variante = 'principal' | 'secundario' | 'perigo' | 'texto';

interface Props {
  readonly titulo: string;
  readonly onPress: () => void;
  readonly variante?: Variante;
  readonly desabilitado?: boolean;
  /** Explica a ação para leitores de tela. */
  readonly dica?: string;
  readonly larguraTotal?: boolean;
  /** Efeito sonoro ao tocar; null para silêncio. */
  readonly som?: Efeito | null;
  readonly compacto?: boolean;
}

type Estado = PressableStateCallbackType & { hovered?: boolean };

/**
 * Botão do jogo: placa escura com moldura de latão e losangos nas pontas.
 * Brilha ao passar o mouse, afunda ao tocar e toca um som.
 */
export function BotaoJogo({ titulo, onPress, variante = 'principal', desabilitado = false, dica, larguraTotal, som = 'clique', compacto }: Props) {
  const { escala } = useConfiguracoes();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: desabilitado }}
      accessibilityHint={dica}
      accessibilityLabel={titulo}
      disabled={desabilitado}
      onPress={() => {
        if (som) audio.tocar(som);
        onPress();
      }}
      style={(e) => {
        const estado = e as Estado;
        return [
          estilos.base,
          compacto ? estilos.compacto : null,
          estilos[variante],
          larguraTotal ? estilos.larguraTotal : null,
          estado.hovered && !desabilitado ? estilos[`hover_${variante}`] : null,
          estado.pressed && !desabilitado ? estilos.pressionado : null,
          desabilitado ? estilos.desabilitado : null,
        ];
      }}
    >
      {(e) => {
        const estado = e as Estado;
        const ativo = Boolean(estado.hovered || estado.pressed) && !desabilitado;
        return (
          <View style={estilos.linha}>
            {variante === 'principal' ? <View style={[estilos.losango, ativo ? estilos.losangoAtivo : null]} /> : null}
            <Text
              style={[
                estilos.rotulo,
                { fontSize: (compacto ? 15 : 17) * escala },
                estilos[`texto_${variante}`],
                ativo && variante !== 'texto' ? estilos.textoAtivo : null,
              ]}
            >
              {titulo}
            </Text>
            {variante === 'principal' ? <View style={[estilos.losango, ativo ? estilos.losangoAtivo : null]} /> : null}
          </View>
        );
      }}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    minHeight: ALVO_TOQUE_MINIMO + 4,
    paddingHorizontal: espaco.xl,
    paddingVertical: espaco.md,
    borderRadius: raio.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compacto: { minHeight: ALVO_TOQUE_MINIMO, paddingHorizontal: espaco.lg, paddingVertical: espaco.sm },
  larguraTotal: { alignSelf: 'stretch' },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.md },
  principal: { backgroundColor: '#241C12', borderWidth: 2, borderColor: cores.latao },
  secundario: { backgroundColor: 'rgba(20, 26, 46, 0.85)', borderWidth: 1.5, borderColor: cores.linha },
  perigo: { backgroundColor: 'rgba(58, 11, 22, 0.85)', borderWidth: 1.5, borderColor: cores.ruido },
  texto: { backgroundColor: 'transparent', paddingHorizontal: espaco.md },
  hover_principal: { backgroundColor: '#3A2C18', borderColor: cores.lataoClaro },
  hover_secundario: { borderColor: cores.latao, backgroundColor: 'rgba(35, 43, 72, 0.95)' },
  hover_perigo: { backgroundColor: 'rgba(90, 16, 32, 0.95)' },
  hover_texto: {},
  pressionado: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  desabilitado: { opacity: 0.4 },
  losango: { width: 7, height: 7, backgroundColor: cores.latao, transform: [{ rotate: '45deg' }] },
  losangoAtivo: { backgroundColor: cores.lanterna },
  rotulo: { fontFamily: fontes.titulo, letterSpacing: 1, textAlign: 'center' },
  texto_principal: { color: cores.lataoClaro },
  texto_secundario: { color: cores.texto },
  texto_perigo: { color: cores.erro },
  texto_texto: { color: cores.lataoClaro, textDecorationLine: 'underline', fontFamily: fontes.corpoMedio, letterSpacing: 0 },
  textoAtivo: { color: '#FFF6DE' },
});
