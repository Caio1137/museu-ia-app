import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MS_POR_LETRA, useConfiguracoes } from '../../configuracoes/ConfiguracoesContext';
import type { FalanteId, Linha } from '../../data/historia';
import { audio, type Efeito } from '../../services/audio';
import { narracao } from '../../services/narracao';
import { cores, espaco, fontes, raio } from '../../theme/tema';
import { PERSONAGENS, Personagem } from '../arte/Personagem';
import { Movimento } from './Movimento';

/** Retrato do personagem numa moldura redonda com a cor dele. Vivo: pisca e mexe ao falar. */
export function Retrato({ falante, tamanho = 84, estagioIAra = 0, falando = false }: { falante: Exclude<FalanteId, 'narrador'>; tamanho?: number; estagioIAra?: number; falando?: boolean }) {
  const cor = PERSONAGENS[falante].cor;
  return (
    <View style={[estilos.retrato, { width: tamanho, height: tamanho, borderColor: cor, shadowColor: cor }]}>
      <View style={[estilos.retratoFundo, { backgroundColor: `${cor}22` }]} />
      <Personagem id={falante} retrato altura={tamanho - 8} estagio={estagioIAra} vivo falando={falando} />
    </View>
  );
}

/** Texto que aparece letra por letra. Mostra tudo de uma vez quando `completo` é verdadeiro. */
function TextoDigitado({
  texto,
  msPorLetra,
  completo,
  aoCompletar,
  som,
  estilo,
}: {
  texto: string;
  msPorLetra: number;
  completo: boolean;
  aoCompletar: () => void;
  som: Efeito | null;
  estilo: object;
}) {
  const [letras, setLetras] = useState(msPorLetra === 0 ? texto.length : 0);
  const aoCompletarRef = useRef(aoCompletar);

  useEffect(() => {
    aoCompletarRef.current = aoCompletar;
  });

  useEffect(() => {
    if (completo || msPorLetra === 0) {
      const t = setTimeout(() => aoCompletarRef.current(), 0);
      return () => clearTimeout(t);
    }
    let n = 0;
    const intervalo = setInterval(() => {
      n += 1;
      setLetras(n);
      if (som && n % 3 === 0 && texto[n] !== ' ') audio.tocar(som);
      if (n >= texto.length) {
        clearInterval(intervalo);
        aoCompletarRef.current();
      }
    }, msPorLetra);
    return () => clearInterval(intervalo);
  }, [texto, msPorLetra, completo, som]);

  const visivel = completo ? texto : texto.slice(0, letras);
  return (
    <Text style={estilo}>
      {visivel}
      <Text style={estilos.invisivel}>{texto.slice(visivel.length)}</Text>
    </Text>
  );
}

function SetaContinuar({ visivel, cor }: { visivel: boolean; cor: string }) {
  return (
    <View style={{ opacity: visivel ? 1 : 0 }}>
      <Movimento duracao={900} curva="suave" trilhas={{ translateY: { inputRange: [0, 0.5, 1], outputRange: [0, 5, 0] } }} style={[estilos.seta, { borderTopColor: cor }]} />
    </View>
  );
}

interface Props {
  readonly linhas: readonly Linha[];
  readonly aoTerminar: () => void;
  /** Estágio da IAra para o retrato dela. */
  readonly estagioIAra?: number;
  /** Mostra o botão para pular a conversa inteira. */
  readonly aoPular?: () => void;
  /** Avisa quem está falando agora (para a cena animar o personagem certo). */
  readonly aoMudarFalante?: (falante: FalanteId | null) => void;
}

/**
 * Caixa de diálogo das cenas: retrato, nome, texto letra por letra e seta de continuar.
 * Toque, Espaço ou Enter: completa a fala; de novo, passa para a próxima.
 * Com a narração ligada, cada fala é lida em voz alta; com as legendas desligadas, o texto some.
 */
export function CaixaDialogo({ linhas, aoTerminar, estagioIAra = 0, aoPular, aoMudarFalante }: Props) {
  const { config, historia, textos } = useConfiguracoes();
  const [indice, setIndice] = useState(0);
  const [completa, setCompleta] = useState(false);
  const [narracaoTerminou, setNarracaoTerminou] = useState(-1);
  const linha = linhas[Math.min(indice, linhas.length - 1)];
  const narrador = linha.falante === 'narrador';
  const cor = narrador ? cores.latao : PERSONAGENS[linha.falante].cor;
  const mostrarTexto = !config.narracao || config.legendas;
  const { width } = useWindowDimensions();
  const tamanhoRetrato = width < 520 ? 58 : 84;

  useEffect(() => {
    if (config.narracao) {
      narracao.falar(linha.texto, config.idioma, linha.falante, () => setNarracaoTerminou(indice));
    }
  }, [linha, indice, config.narracao, config.idioma]);

  const aoMudarFalanteRef = useRef(aoMudarFalante);
  useEffect(() => {
    aoMudarFalanteRef.current = aoMudarFalante;
  });
  useEffect(() => {
    aoMudarFalanteRef.current?.(linha.falante);
  }, [linha.falante]);

  useEffect(
    () => () => {
      narracao.parar();
      aoMudarFalanteRef.current?.(null);
    },
    [],
  );
  const falandoAgora = !completa || (config.narracao && narracaoTerminou !== indice);

  const avancar = useCallback(() => {
    if (!completa) {
      setCompleta(true);
      return;
    }
    if (indice + 1 < linhas.length) {
      audio.tocar('pagina');
      setIndice(indice + 1);
      setCompleta(false);
      return;
    }
    narracao.parar();
    aoTerminar();
  }, [completa, indice, linhas.length, aoTerminar]);

  const avancarRef = useRef(avancar);
  useEffect(() => {
    avancarRef.current = avancar;
  });

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        avancarRef.current();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  return (
    <View>
    <Pressable
      onPress={avancar}
      accessibilityRole="button"
      accessibilityLabel={`${narrador ? '' : `${historia.nomes[linha.falante]}: `}${linha.texto}`}
      accessibilityHint={textos.comum.toqueParaContinuar}
      style={[estilos.caixa, { borderColor: cor }]}
    >
      <View style={[estilos.brilhoTopo, { backgroundColor: cor }]} />
      {!narrador ? <Retrato falante={linha.falante as Exclude<FalanteId, 'narrador'>} estagioIAra={estagioIAra} tamanho={tamanhoRetrato} falando={falandoAgora} /> : null}
      <View style={estilos.conteudo}>
        {!narrador ? (
          <View style={[estilos.placaNome, { borderColor: cor }]}>
            <Text style={[estilos.nome, { color: cor }]}>{historia.nomes[linha.falante]}</Text>
          </View>
        ) : null}
        {mostrarTexto ? (
          <TextoDigitado
            key={`${indice}-${linha.texto}`}
            texto={linha.texto}
            msPorLetra={MS_POR_LETRA[config.velocidadeTexto]}
            completo={completa}
            aoCompletar={() => setCompleta(true)}
            som={config.narracao ? null : (`fala-${linha.falante}` as Efeito)}
            estilo={[estilos.texto, narrador ? estilos.textoNarrador : null, linha.falante === 'ruido' ? estilos.textoRuido : null]}
          />
        ) : (
          <Text style={estilos.semLegenda}>♪ ♪ ♪</Text>
        )}
        <View style={estilos.rodape}>
          <Text style={estilos.contador}>
            {indice + 1}/{linhas.length}
          </Text>
          <SetaContinuar visivel={completa} cor={cor} />
        </View>
      </View>
    </Pressable>
    {aoPular ? (
      <Pressable onPress={aoPular} accessibilityRole="button" hitSlop={10} style={estilos.pular}>
        <Text style={estilos.pularTexto}>{textos.comum.pular} ▸▸</Text>
      </Pressable>
    ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: {
    flexDirection: 'row',
    gap: espaco.lg,
    padding: espaco.lg,
    paddingTop: espaco.lg + 4,
    backgroundColor: 'rgba(8, 10, 22, 0.94)',
    borderWidth: 2,
    borderRadius: raio.md,
    minHeight: 132,
    overflow: 'hidden',
  },
  brilhoTopo: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, opacity: 0.8 },
  retrato: {
    borderRadius: 999,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  retratoFundo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  conteudo: { flex: 1, gap: espaco.sm },
  placaNome: { alignSelf: 'flex-start', borderBottomWidth: 1.5, paddingBottom: 2 },
  nome: { fontFamily: fontes.titulo, fontSize: 17, letterSpacing: 1.5 },
  texto: { fontFamily: fontes.corpo, fontSize: 17, lineHeight: 26, color: cores.texto },
  textoNarrador: { fontStyle: 'italic', color: '#D9D2C2' },
  textoRuido: { fontFamily: fontes.corpoForte, color: '#FF8CA0', letterSpacing: 1 },
  invisivel: { opacity: 0 },
  semLegenda: { fontFamily: fontes.corpo, fontSize: 18, color: cores.textoSuave },
  rodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: espaco.lg, marginTop: 'auto' },
  contador: { fontFamily: fontes.corpo, fontSize: 12, color: cores.textoSuave, marginRight: 'auto' },
  pular: { position: 'absolute', right: 44, bottom: 8, paddingVertical: 6, paddingHorizontal: 10 },
  pularTexto: { fontFamily: fontes.corpoForte, fontSize: 13, color: cores.textoSuave, letterSpacing: 1 },
  seta: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 11,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
