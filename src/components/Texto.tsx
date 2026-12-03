import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { cores, fontes, tamanho } from '../theme/tema';

type Variante = 'logo' | 'titulo' | 'subtitulo' | 'destaque' | 'corpo' | 'pequeno' | 'rotulo';

interface Props extends TextProps {
  readonly variante?: Variante;
  readonly cor?: string;
  readonly centralizado?: boolean;
}

const BASE: Readonly<Record<Variante, TextStyle & { fontSize: number; lineHeight: number }>> = {
  logo: { fontFamily: fontes.tituloPesado, fontSize: tamanho.logo, lineHeight: 74, color: cores.lataoClaro, letterSpacing: 6 },
  titulo: { fontFamily: fontes.titulo, fontSize: tamanho.titulo, lineHeight: 36, color: cores.texto, letterSpacing: 1 },
  subtitulo: { fontFamily: fontes.titulo, fontSize: tamanho.subtitulo, lineHeight: 28, color: cores.lataoClaro, letterSpacing: 0.5 },
  destaque: { fontFamily: fontes.corpoMedio, fontSize: tamanho.destaque, lineHeight: 27, color: cores.texto },
  corpo: { fontFamily: fontes.corpo, fontSize: tamanho.corpo, lineHeight: 25, color: cores.texto },
  pequeno: { fontFamily: fontes.corpo, fontSize: tamanho.pequeno, lineHeight: 20, color: cores.textoSuave },
  rotulo: { fontFamily: fontes.corpoForte, fontSize: 13, lineHeight: 18, color: cores.latao, letterSpacing: 1.6, textTransform: 'uppercase' },
};

/** Texto com a tipografia do jogo; respeita o tamanho de texto escolhido nas configurações. */
export function Texto({ variante = 'corpo', cor, centralizado, style, ...resto }: Props) {
  const { escala } = useConfiguracoes();
  const base = BASE[variante];
  const ehTitulo = variante === 'logo' || variante === 'titulo' || variante === 'subtitulo';
  return (
    <Text
      accessibilityRole={ehTitulo ? 'header' : undefined}
      style={[
        base,
        { fontSize: base.fontSize * escala, lineHeight: base.lineHeight * escala },
        cor ? { color: cor } : null,
        centralizado ? estilos.centro : null,
        style,
      ]}
      {...resto}
    />
  );
}

const estilos = StyleSheet.create({ centro: { textAlign: 'center' } });
