import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { cores, espaco } from '../theme/tema';
import { BotaoJogo } from './BotaoJogo';
import { Moldura } from './Moldura';
import { Texto } from './Texto';

export function EstadoCarregando({ mensagem }: { readonly mensagem?: string }) {
  const { textos } = useConfiguracoes();
  return (
    <View style={estilos.centro} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={cores.memoria} />
      <Texto variante="pequeno">{mensagem ?? textos.comum.carregando}</Texto>
    </View>
  );
}

export function EstadoErro({ mensagem, aoTentarDeNovo }: { readonly mensagem: string; readonly aoTentarDeNovo: () => void }) {
  const { textos } = useConfiguracoes();
  return (
    <Moldura tom="erro">
      <Texto variante="destaque" cor={cores.erro}>
        {textos.comum.naoCarregou}
      </Texto>
      <Texto>{mensagem}</Texto>
      <View style={estilos.acao}>
        <BotaoJogo titulo={textos.comum.tentarDeNovo} variante="secundario" compacto onPress={aoTentarDeNovo} />
      </View>
    </Moldura>
  );
}

const estilos = StyleSheet.create({
  centro: { alignItems: 'center', justifyContent: 'center', gap: espaco.md, paddingVertical: espaco.xxl },
  acao: { flexDirection: 'row' },
});
