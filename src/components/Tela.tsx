import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { pontosEspalhados } from '../game/arte/formas';
import { BotaoVoltar } from '../game/componentes/Hud';
import { Particulas } from '../game/componentes/Particulas';
import { Vinheta } from '../game/componentes/Palco';
import { useLayout } from '../hooks/useLayout';
import { cores, espaco, LARGURA_MAXIMA } from '../theme/tema';
import { Texto } from './Texto';

const ESTRELAS = pontosEspalhados(70, 99, { x: 0, y: 0, largura: 100, altura: 100 });

/** Céu noturno com estrelas e poeira dourada: o fundo das telas de menu. */
export function FundoNoturno({ cor = cores.lataoClaro }: { cor?: string }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="ceuMenu" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#05070F" />
            <Stop offset="1" stopColor="#161D3A" />
          </LinearGradient>
        </Defs>
        <Rect width="100" height="100" fill="url(#ceuMenu)" />
        {ESTRELAS.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={0.08 + p.t * 0.14} fill="#FFFFFF" opacity={0.2 + p.t * 0.6} />
        ))}
      </Svg>
      <Particulas cor={cor} quantidade={16} />
      <Vinheta forca={0.6} />
    </View>
  );
}

interface Props {
  readonly children: ReactNode;
  readonly titulo: string;
  readonly aoVoltar: () => void;
  readonly rotuloVoltar: string;
  /** Barra fixa no rodapé para a ação principal. */
  readonly rodape?: ReactNode;
}

/** Estrutura das telas de menu (arquivo, créditos, painel): fundo noturno, voltar, título e rolagem. */
export function Tela({ children, titulo, aoVoltar, rotuloVoltar, rodape }: Props) {
  const { margem } = useLayout();
  const insets = useSafeAreaInsets();
  return (
    <View style={estilos.raiz}>
      <FundoNoturno />
      <View style={[estilos.topo, { paddingTop: insets.top + espaco.md, paddingHorizontal: margem }]}>
        <BotaoVoltar rotulo={rotuloVoltar} onPress={aoVoltar} />
      </View>
      <ScrollView contentContainerStyle={[estilos.rolagem, { paddingHorizontal: margem, paddingBottom: espaco.xxl + (rodape ? 0 : insets.bottom) }]}>
        <View style={estilos.conteudo}>
          <Texto variante="titulo">{titulo}</Texto>
          {children}
        </View>
      </ScrollView>
      {rodape ? (
        <View style={[estilos.rodape, { paddingHorizontal: margem, paddingBottom: espaco.md + insets.bottom }]}>
          <View style={estilos.conteudo}>{rodape}</View>
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.noite },
  topo: { flexDirection: 'row', paddingBottom: espaco.sm },
  rolagem: { paddingTop: espaco.md },
  conteudo: { width: '100%', maxWidth: LARGURA_MAXIMA, alignSelf: 'center', gap: espaco.lg },
  rodape: { paddingTop: espaco.md, backgroundColor: 'rgba(8,10,22,0.92)', borderTopWidth: 1, borderTopColor: cores.lataoEscuro },
});
