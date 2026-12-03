import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';
import { EstadoCarregando } from '../components/Estados';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { ArquivoScreen } from '../screens/ArquivoScreen';
import { CertificadoScreen } from '../screens/CertificadoScreen';
import { CreditosScreen } from '../screens/CreditosScreen';
import { DueloScreen } from '../screens/DueloScreen';
import { EraScreen } from '../screens/EraScreen';
import { HistoriaScreen } from '../screens/HistoriaScreen';
import { MapaScreen } from '../screens/MapaScreen';
import { NucleoScreen } from '../screens/NucleoScreen';
import { PainelScreen } from '../screens/PainelScreen';
import { TituloScreen } from '../screens/TituloScreen';
import { cores } from '../theme/tema';
import { useProgresso } from '../viewmodels/ProgressoContext';
import type { RotasApp } from './rotas';

const Pilha = createNativeStackNavigator<RotasApp>();

export function AppNavigator() {
  const progresso = useProgresso();
  const configuracoes = useConfiguracoes();

  if (!progresso.carregado || !configuracoes.carregado) {
    return (
      <View style={estilos.carregando}>
        <EstadoCarregando />
      </View>
    );
  }

  const t = configuracoes.textos;
  return (
    <Pilha.Navigator
      initialRouteName="Titulo"
      screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: cores.noite } }}
    >
      <Pilha.Screen name="Titulo" component={TituloScreen} options={{ title: t.titulo.nome }} />
      <Pilha.Screen name="Historia" component={HistoriaScreen} options={{ title: t.titulo.subtitulo }} />
      <Pilha.Screen name="Mapa" component={MapaScreen} options={{ title: t.mapa.titulo }} />
      <Pilha.Screen name="Era" component={EraScreen} options={({ route }) => ({ title: t.comum.era(route.params.periodo) })} />
      <Pilha.Screen name="Duelo" component={DueloScreen} options={{ title: t.duelo.ruido }} />
      <Pilha.Screen name="Nucleo" component={NucleoScreen} options={{ title: t.final.titulo }} />
      <Pilha.Screen name="Certificado" component={CertificadoScreen} options={{ title: t.final.certificado }} />
      <Pilha.Screen name="Arquivo" component={ArquivoScreen} options={{ title: t.arquivo.titulo }} />
      <Pilha.Screen name="Creditos" component={CreditosScreen} options={{ title: t.creditos.titulo }} />
      <Pilha.Screen name="Painel" component={PainelScreen} options={{ title: t.painel.titulo }} />
    </Pilha.Navigator>
  );
}

const estilos = StyleSheet.create({
  carregando: { flex: 1, backgroundColor: cores.noite, justifyContent: 'center' },
});
