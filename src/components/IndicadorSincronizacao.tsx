import { StyleSheet, Text, View } from 'react-native';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { useSincronizacao } from '../hooks/useSincronizacao';
import { cores, espaco, fontes } from '../theme/tema';

/** Mostra se as interações já chegaram ao servidor (heurística de Nielsen: visibilidade do status). */
export function IndicadorSincronizacao() {
  const { textos } = useConfiguracoes();
  const { pendentes, enviando, ultimoErro } = useSincronizacao();

  let texto = textos.sincronizacao.salvo;
  let cor: string = cores.sucesso;
  if (pendentes > 0 && ultimoErro && !enviando) {
    texto = textos.sincronizacao.semConexao(pendentes);
    cor = cores.aviso;
  } else if (enviando || pendentes > 0) {
    texto = textos.sincronizacao.salvando;
    cor = cores.textoSuave;
  }

  return (
    <View style={estilos.linha} accessibilityLiveRegion="polite">
      <View style={[estilos.ponto, { backgroundColor: cor }]} />
      <Text style={[estilos.texto, { color: cor }]}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  ponto: { width: 8, height: 8, borderRadius: 4 },
  texto: { fontFamily: fontes.corpo, fontSize: 13, flexShrink: 1 },
});
