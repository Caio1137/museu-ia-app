import { Linking, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BotaoJogo } from '../../components/BotaoJogo';
import { Etiqueta } from '../../components/Etiqueta';
import { Moldura } from '../../components/Moldura';
import { Texto } from '../../components/Texto';
import { useConfiguracoes } from '../../configuracoes/ConfiguracoesContext';
import type { Ficha, Periodo } from '../../models/tipos';
import { corDaEra, cores, espaco, fontes } from '../../theme/tema';

/** Cartão de memória recuperada: a ficha do museu com texto, eixos e fonte. */
export function ModalArtefato({ ficha, periodo, aoFechar }: { ficha: Ficha | null; periodo: Periodo; aoFechar: () => void }) {
  const { textos, escala } = useConfiguracoes();
  const cor = corDaEra[periodo].principal;
  return (
    <Modal transparent animationType="fade" visible={ficha !== null} onRequestClose={aoFechar}>
      <View style={estilos.veu}>
        {ficha ? (
          <Moldura style={[estilos.janela, { borderColor: cor }]} corCanto={cor}>
            <ScrollView contentContainerStyle={estilos.coluna}>
              <Texto variante="rotulo" cor={cor}>
                {textos.artefato.titulo}
              </Texto>
              <Text style={[estilos.ano, { color: cor, fontSize: 44 * escala, lineHeight: 50 * escala }]}>{ficha.ano}</Text>
              <Texto variante="titulo">{ficha.titulo}</Texto>
              <View style={estilos.etiquetas}>
                {ficha.brasil ? <Etiqueta texto={textos.comum.brasil} tipo="brasil" /> : null}
                {ficha.eixos.map((e) => (
                  <Etiqueta key={e} texto={textos.eixos[e]} />
                ))}
              </View>
              <Texto variante="corpo" style={estilos.texto}>
                {ficha.texto}
              </Texto>
              <View style={estilos.fonte}>
                <Texto variante="rotulo">{textos.comum.fonte}</Texto>
                <Texto variante="pequeno">{ficha.fonte.titulo}</Texto>
                {ficha.fonte.url ? (
                  <View style={estilos.link}>
                    <BotaoJogo
                      titulo={textos.comum.abrirFonte}
                      variante="texto"
                      compacto
                      onPress={() => {
                        Linking.openURL(ficha.fonte.url ?? '').catch(() => undefined);
                      }}
                    />
                  </View>
                ) : null}
              </View>
            </ScrollView>
            <BotaoJogo titulo={textos.artefato.guardar} larguraTotal som="selecionar" onPress={aoFechar} />
          </Moldura>
        ) : null}
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  veu: { flex: 1, backgroundColor: cores.veu, alignItems: 'center', justifyContent: 'center', padding: espaco.lg },
  janela: { width: '100%', maxWidth: 620, maxHeight: '92%', gap: espaco.md, borderWidth: 2 },
  coluna: { gap: espaco.md, paddingBottom: espaco.sm },
  ano: { fontFamily: fontes.tituloPesado },
  etiquetas: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm },
  texto: { fontSize: 17, lineHeight: 27 },
  fonte: { gap: 4, borderTopWidth: 1, borderTopColor: cores.linha, paddingTop: espaco.md },
  link: { flexDirection: 'row', marginLeft: -espaco.md },
});
