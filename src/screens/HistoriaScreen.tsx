import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import type { CenaHistoria, FalanteId, GuardiaoId } from '../data/historia';
import { CenaDaHistoria } from '../game/arte/CenasHistoria';
import { Personagem } from '../game/arte/Personagem';
import { Aproximar, Flutuar, Surgir, useClarao } from '../game/componentes/Animacoes';
import { CaixaDialogo } from '../game/componentes/CaixaDialogo';
import { CenaSvg, Vinheta } from '../game/componentes/Palco';
import { Particulas } from '../game/componentes/Particulas';
import { useTransicao } from '../game/componentes/Transicao';
import { useRegistrarVisita } from '../hooks/useRegistrarVisita';
import type { PropsTela } from '../navigation/rotas';
import { audio, type Efeito } from '../services/audio';
import { cores, espaco, fontes, LARGURA_MAXIMA } from '../theme/tema';

const SOM_DA_CENA: Partial<Record<CenaHistoria, Efeito>> = {
  apagao: 'glitch',
  ruido: 'glitch',
  portais: 'portal',
  nucleo: 'vitoria',
};

const PARTICULAS_DA_CENA: Readonly<Record<CenaHistoria, string>> = {
  tempestade: '#9FC3FF',
  apagao: '#FF3B5C',
  encontro: '#5CF2E8',
  ruido: '#FF3B5C',
  portais: '#F0D59A',
  nucleo: '#5CF2E8',
  amanhecer: '#FFD08A',
};

const GUARDIOES: readonly GuardiaoId[] = ['bento', 'valvula', 'patinha', 'byte', 'lumen'];

/** Quem aparece em cada cena da história. */
function Elenco({ cena, altura, falante }: { cena: CenaHistoria; altura: number; falante: FalanteId | null }) {
  const h = altura;
  const f = (id: FalanteId) => falante === id;
  const blocos: Record<CenaHistoria, ReactNode> = {
    tempestade: null,
    apagao: (
      <Flutuar amplitude={3}>
        <Personagem id="nico" altura={h * 0.9} vivo falando={f('nico')} />
      </Flutuar>
    ),
    encontro: (
      <>
        <Personagem id="nico" altura={h * 0.85} vivo falando={f('nico')} />
        <Flutuar amplitude={12}>
          <Personagem id="iara" altura={h} estagio={0} espelhar vivo falando={f('iara')} />
        </Flutuar>
      </>
    ),
    ruido: (
      <>
        <Personagem id="nico" altura={h * 0.6} vivo falando={f('nico')} />
        <Flutuar amplitude={10} duracao={1800}>
          <Personagem id="ruido" altura={h * 1.15} vivo falando={f('ruido')} />
        </Flutuar>
      </>
    ),
    portais: (
      <>
        <Personagem id="nico" altura={h * 0.7} vivo falando={f('nico')} />
        <Flutuar amplitude={10}>
          <Personagem id="iara" altura={h * 0.8} estagio={0} espelhar vivo falando={f('iara')} />
        </Flutuar>
      </>
    ),
    nucleo: (
      <>
        <Personagem id="nico" altura={h * 0.75} vivo falando={f('nico')} />
        <Flutuar amplitude={12}>
          <Personagem id="iara" altura={h * 1.05} estagio={5} espelhar vivo falando={f('iara')} />
        </Flutuar>
      </>
    ),
    amanhecer: (
      <View style={estilos.colunaElenco}>
        <View style={estilos.linhaElenco}>
          <Personagem id="nico" altura={h * 0.7} vivo falando={f('nico')} />
          <Flutuar amplitude={10}>
            <Personagem id="iara" altura={h * 0.8} estagio={5} espelhar vivo falando={f('iara')} />
          </Flutuar>
        </View>
        <View style={estilos.linhaElenco}>
          {GUARDIOES.map((g, i) => (
            <Flutuar key={g} amplitude={4} atraso={i * 300}>
              <Personagem id={g} altura={h * 0.32} vivo />
            </Flutuar>
          ))}
        </View>
      </View>
    ),
  };
  return <View style={estilos.linhaElenco}>{blocos[cena]}</View>;
}

/** Prólogo e epílogo: cenas ilustradas em tela cheia com diálogo. */
export function HistoriaScreen({ navigation, route }: PropsTela<'Historia'>) {
  const { parte } = route.params;
  const { historia, textos } = useConfiguracoes();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const paineis = parte === 'prologo' ? historia.prologo : historia.epilogo;
  const [indice, setIndice] = useState(0);
  const painel = paineis[Math.min(indice, paineis.length - 1)];
  const { opacidadeClarao, piscar } = useClarao();
  const transicao = useTransicao();
  const [falante, setFalante] = useState<FalanteId | null>(null);
  useRegistrarVisita(parte === 'prologo' ? 'PROLOGO' : 'EPILOGO');

  useFocusEffect(
    useCallback(() => {
      audio.ambiente(parte === 'prologo' ? 'historia' : 'final');
    }, [parte]),
  );

  useEffect(() => {
    const som = SOM_DA_CENA[painel.cena];
    if (som) audio.tocar(som);
    if (painel.cena === 'tempestade' || painel.cena === 'apagao') piscar(0.7);
  }, [painel, piscar]);

  function terminar() {
    if (parte === 'prologo') transicao.executar('portal', () => navigation.replace('Mapa'), { cor: cores.memoria, titulo: textos.mapa.titulo, rotulo: textos.titulo.museu });
    else transicao.executar('suave', () => navigation.replace('Certificado'));
  }

  function proximoPainel() {
    if (indice + 1 < paineis.length) setIndice(indice + 1);
    else terminar();
  }

  const alturaElenco = Math.min(height * 0.42, 360);
  const caixaLargura = Math.min(width - espaco.lg * 2, LARGURA_MAXIMA - 120);

  return (
    <View style={estilos.raiz}>
      <Surgir key={indice} style={StyleSheet.absoluteFill} deslocamento={0}>
        <Aproximar style={StyleSheet.absoluteFill} escala={1.1} duracao={18000} deslocamento={indice % 2 ? -14 : 14}>
          <CenaSvg>
            <CenaDaHistoria cena={painel.cena} />
          </CenaSvg>
        </Aproximar>
      </Surgir>
      <Particulas cor={PARTICULAS_DA_CENA[painel.cena]} quantidade={18} semente={indice + 3} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#E9F0FF', opacity: opacidadeClarao }]} />
      <Vinheta forca={0.8} />

      <View pointerEvents="none" style={[estilos.palcoElenco, { bottom: 190 + insets.bottom }]}>
        <Surgir key={`elenco-${indice}`} atraso={150}>
          <Elenco cena={painel.cena} altura={alturaElenco} falante={falante} />
        </Surgir>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={terminar}
        style={[estilos.pularTudo, { top: insets.top + espaco.md }]}
        hitSlop={10}
      >
        <Text style={estilos.pularTexto}>{parte === 'prologo' ? textos.prologo.pular : textos.comum.pular} ▸▸</Text>
      </Pressable>

      <View style={[estilos.caixa, { paddingBottom: insets.bottom + espaco.lg }]}>
        <View style={{ width: caixaLargura }}>
          <CaixaDialogo key={indice} linhas={painel.linhas} aoTerminar={proximoPainel} estagioIAra={parte === 'epilogo' ? 5 : 0} aoMudarFalante={setFalante} />
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.noite },
  palcoElenco: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  colunaElenco: { alignItems: 'center', gap: espaco.sm },
  linhaElenco: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: espaco.md },
  pularTudo: {
    position: 'absolute',
    right: espaco.lg,
    paddingVertical: espaco.sm,
    paddingHorizontal: espaco.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: cores.lataoEscuro,
    backgroundColor: 'rgba(8,10,22,0.7)',
  },
  pularTexto: { fontFamily: fontes.corpoForte, color: cores.lataoClaro, fontSize: 14, letterSpacing: 1 },
  caixa: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: espaco.lg },
});
