import { Cinzel_700Bold, Cinzel_900Black, useFonts as useCinzel } from '@expo-google-fonts/cinzel';
import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold, useFonts as useInter } from '@expo-google-fonts/inter';
import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ConfiguracoesProvider } from './src/configuracoes/ConfiguracoesContext';
import { MenuSistemaProvider } from './src/game/componentes/MenuSistema';
import { TransicaoProvider } from './src/game/componentes/Transicao';
import { AppNavigator } from './src/navigation/AppNavigator';
import { navegacao } from './src/navigation/navegacao';
import { aplicarEstiloWeb } from './src/theme/estiloWeb';
import { cores } from './src/theme/tema';
import { ProgressoProvider } from './src/viewmodels/ProgressoContext';

aplicarEstiloWeb();

const TEMA: Theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: cores.noite, card: cores.noite, primary: cores.latao, text: cores.texto },
};

/** Raiz do jogo: fontes, configurações, progresso, menus do sistema e navegação. */
export default function App() {
  const [cinzel] = useCinzel({ Cinzel_700Bold, Cinzel_900Black });
  const [inter] = useInter({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });

  if (!cinzel || !inter) {
    return (
      <View style={{ flex: 1, backgroundColor: cores.noite, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={cores.memoria} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ConfiguracoesProvider>
        <ProgressoProvider>
          <NavigationContainer ref={navegacao} theme={TEMA} documentTitle={{ formatter: (opcoes) => `${opcoes?.title ?? 'IAra'} · IAra` }}>
            <TransicaoProvider>
              <MenuSistemaProvider>
                <AppNavigator />
              </MenuSistemaProvider>
            </TransicaoProvider>
          </NavigationContainer>
          <StatusBar style="light" />
        </ProgressoProvider>
      </ConfiguracoesProvider>
    </SafeAreaProvider>
  );
}
