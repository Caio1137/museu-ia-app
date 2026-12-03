import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Encaixar } from '../components/Encaixar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { BotaoJogo } from '../components/BotaoJogo';
import { Etiqueta } from '../components/Etiqueta';
import { IndicadorSincronizacao } from '../components/IndicadorSincronizacao';
import { Moldura } from '../components/Moldura';
import { Texto } from '../components/Texto';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { erasDo } from '../data/conteudo';
import { GUARDIAO_DA_ERA } from '../data/historia';
import { Emblema, type EmblemaId } from '../game/arte/Emblemas';
import { LAYOUT_MAPA, MapaMuseu } from '../game/arte/MapaMuseu';
import { Personagem } from '../game/arte/Personagem';
import { Flutuar, Pulsar, Surgir } from '../game/componentes/Animacoes';
import { Movimento, reta } from '../game/componentes/Movimento';
import { BarraVida } from '../game/componentes/BarraVida';
import { Retrato } from '../game/componentes/CaixaDialogo';
import { BotaoPausa } from '../game/componentes/Hud';
import { noPalco, Palco } from '../game/componentes/Palco';
import { Particulas } from '../game/componentes/Particulas';
import { useTransicao } from '../game/componentes/Transicao';
import { PERIODOS, type Periodo } from '../models/tipos';
import type { PropsTela } from '../navigation/rotas';
import { audio } from '../services/audio';
import { corDaEra, cores, espaco, fontes } from '../theme/tema';
import {
  eraConcluida,
  eraDesbloqueada,
  erasConcluidas,
  finalDesbloqueado,
  percentualMemoria,
  pontuacaoTotal,
} from '../viewmodels/progressoReducer';
import { useProgresso } from '../viewmodels/ProgressoContext';

type Parada = Periodo | 'nucleo';
type Situacao = 'bloqueada' | 'aberta' | 'concluida';

export function MapaScreen({ navigation }: PropsTela<'Mapa'>) {
  const { textos, historia, config } = useConfiguracoes();
  const { estado } = useProgresso();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const eras = erasDo(config.idioma);
  const concluidas = erasConcluidas(estado);
  const proxima: Parada = PERIODOS.find((p) => !eraConcluida(estado, p)) ?? 'nucleo';
  const [selecionada, setSelecionada] = useState<Parada>(proxima);
  const transicao = useTransicao();
  const [alturaHud, setAlturaHud] = useState(insets.top + 80);

  useFocusEffect(
    useCallback(() => {
      audio.ambiente('mapa');
    }, []),
  );

  const situacao = (p: Parada): Situacao => {
    if (p === 'nucleo') return estado.final ? 'concluida' : finalDesbloqueado(estado) ? 'aberta' : 'bloqueada';
    if (eraConcluida(estado, p)) return 'concluida';
    return eraDesbloqueada(estado, p) ? 'aberta' : 'bloqueada';
  };

  const deitado = width > height && width >= 760;
  const layout = deitado ? LAYOUT_MAPA.deitado : LAYOUT_MAPA.empe;
  const larguraPainel = deitado ? Math.min(380, width * 0.32) : width;
  const larguraMapa = deitado ? width - larguraPainel - espaco.lg * 3 : width - espaco.lg * 2;
  const alturaMapa = deitado ? height - alturaHud - espaco.lg * 2 - insets.bottom : larguraMapa * (layout.altura / layout.largura);
  const escala = Math.min(larguraMapa / layout.largura, alturaMapa / layout.altura);
  const tamanhoNo = Math.max(54, Math.min(96, 120 * escala * 1.4));
  const paradas: readonly Parada[] = [...PERIODOS, 'nucleo'];

  const entrar = (p: Parada) => {
    if (situacao(p) === 'bloqueada') return;
    if (p === 'nucleo') {
      transicao.executar('portal', () => navigation.navigate('Nucleo'), { cor: cores.ruido, titulo: textos.mapa.nucleo });
      return;
    }
    const era = eras[p - 1];
    transicao.executar('portal', () => navigation.navigate('Era', { periodo: p }), { cor: corDaEra[p].brilho, rotulo: `${textos.comum.era(p)} · ${era.anos}`, titulo: era.titulo });
  };

  const hud = (
    <View style={[estilos.hud, { paddingTop: insets.top + espaco.sm }]} onLayout={(e) => setAlturaHud(Math.ceil(e.nativeEvent.layout.height))}>
      <BotaoPausa />
      <View style={estilos.hudTitulo}>
        <Texto variante="subtitulo">{textos.mapa.titulo}</Texto>
        <Texto variante="pequeno">{textos.mapa.instrucao}</Texto>
      </View>
      <View style={estilos.hudMemoria}>
        <Personagem id="iara" altura={56} estagio={concluidas} vivo />
        <View style={estilos.hudBarra}>
          <BarraVida rotulo={`${textos.mapa.memoria} ${percentualMemoria(estado)}%`} valor={percentualMemoria(estado) / 100} cor={cores.memoria} segmentos={6} />
          <Text style={estilos.pontos}>{textos.mapa.pontuacao(pontuacaoTotal(estado))}</Text>
        </View>
      </View>
    </View>
  );

  const mapa = (
    <Palco largura={larguraMapa} altura={alturaMapa} baseLargura={layout.largura} baseAltura={layout.altura}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${layout.largura} ${layout.altura}`}>
        <MapaMuseu empe={!deitado} concluidas={concluidas} />
      </Svg>
      {paradas.map((p, i) => {
        const ponto = layout.pontos[i];
        const s = situacao(p);
        const cor = p === 'nucleo' ? cores.ruido : corDaEra[p].principal;
        const ativo = selecionada === p;
        const atual = p === proxima;
        return (
          <View key={String(p)} style={[estilos.parada, noPalco(ponto.x, ponto.y, layout.largura, layout.altura)]}>
            {atual ? (
              <Flutuar amplitude={8} style={[estilos.marcador, { bottom: tamanhoNo / 2 + 4 }]}>
                <Personagem id="nico" altura={tamanhoNo * 0.85} vivo />
              </Flutuar>
            ) : null}
            {s !== 'bloqueada' ? (
              <Movimento
                pointerEvents="none"
                duracao={14000}
                trilhas={{ rotate: reta(0, s === 'aberta' ? 360 : -180) }}
                style={[estilos.anel, { width: tamanhoNo * 1.55, height: tamanhoNo * 1.55, left: -tamanhoNo * 0.775, top: -tamanhoNo * 0.775 }]}
              >
                <Svg width="100%" height="100%" viewBox="0 0 100 100">
                  <Circle cx="50" cy="50" r="46" fill="none" stroke={s === 'aberta' ? cor : cores.latao} strokeWidth="2" strokeDasharray="10 6" opacity="0.8" />
                  <Circle cx="50" cy="50" r="40" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="1 5" opacity="0.6" />
                </Svg>
              </Movimento>
            ) : (
              <Movimento
                pointerEvents="none"
                duracao={14000}
                trilhas={{ translateX: { inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 10, 0, -10, 0] } }}
                style={[estilos.nevoaExterna, { width: tamanhoNo * 1.7, height: tamanhoNo * 0.9, left: -tamanhoNo * 0.85, top: -tamanhoNo * 0.2 }]}
              />
            )}
            <Pulsar ativo={s === 'aberta'} escala={1.08} style={{ marginTop: -tamanhoNo / 2 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={p === 'nucleo' ? textos.mapa.nucleo : `${textos.comum.era(p)}: ${eras[p - 1].titulo}`}
                accessibilityState={{ selected: ativo, disabled: s === 'bloqueada' }}
                onPress={() => {
                  audio.tocar('selecionar');
                  setSelecionada(p);
                }}
                style={[
                  estilos.no,
                  {
                    width: tamanhoNo,
                    height: tamanhoNo,
                    borderColor: s === 'bloqueada' ? cores.linha : cor,
                    shadowColor: cor,
                  },
                  ativo ? estilos.noAtivo : null,
                ]}
              >
                <Emblema id={p as EmblemaId} cor={s === 'bloqueada' ? cores.linha : cor} tamanho={tamanhoNo * 0.6} />
                {s === 'bloqueada' ? <View style={estilos.nevoa} /> : null}
                {s === 'concluida' ? (
                  <View style={estilos.selo}>
                    <Text style={estilos.seloTexto}>✓</Text>
                  </View>
                ) : null}
              </Pressable>
            </Pulsar>
            <View style={[estilos.placa, { top: tamanhoNo / 2 + 6, borderColor: ativo ? cores.lataoClaro : cores.lataoEscuro }]}>
              <Text style={[estilos.placaTexto, { color: s === 'bloqueada' ? cores.textoSuave : cores.lataoClaro }]}>
                {p === 'nucleo' ? textos.mapa.nucleo : `${textos.mapa.numerais[p - 1]} · ${textos.mapa.nomesCurtos[p - 1]}`}
              </Text>
            </View>
          </View>
        );
      })}
    </Palco>
  );

  return (
    <View style={estilos.raiz}>
      {hud}
      <Encaixar centralizar={false}>
        <View style={[estilos.corpo, deitado ? estilos.corpoDeitado : null, { paddingBottom: insets.bottom + espaco.lg }]}>
          <View style={estilos.areaMapa}>
            {mapa}
            <Particulas cor="#F0D59A" quantidade={14} semente={5} />
          </View>
          <View style={{ width: deitado ? larguraPainel : '100%', gap: espaco.md }}>
            <Surgir key={String(selecionada)}>
              {detalhesDe(selecionada, situacao(selecionada))}
            </Surgir>
            <IndicadorSincronizacao />
          </View>
        </View>
      </Encaixar>
    </View>
  );

  function detalhesDe(parada: Parada, s: Situacao) {
    const aoEntrar = () => entrar(parada);
    if (parada === 'nucleo') {
      return (
        <Moldura tom="erro" corCanto={cores.ruido}>
          <Texto variante="rotulo" cor={cores.ruido}>
            {textos.mapa.nucleo}
          </Texto>
          <Texto>{textos.mapa.nucleoResumo}</Texto>
          {s === 'bloqueada' ? <Texto variante="pequeno">{textos.mapa.abraNucleo}</Texto> : null}
          <BotaoJogo titulo={textos.mapa.entrar} variante="perigo" larguraTotal som={null} desabilitado={s === 'bloqueada'} onPress={aoEntrar} />
        </Moldura>
      );
    }
    const era = eras[parada - 1];
    const guardiao = GUARDIAO_DA_ERA[parada];
    const cor = corDaEra[parada].principal;
    const resultado = estado.eras[parada];
    return (
      <Moldura corCanto={cor} style={{ borderColor: cor }}>
        <View style={estilos.cabecalhoDetalhe}>
          <Texto variante="rotulo" cor={cor}>
            {textos.comum.era(parada)} · {era.anos}
          </Texto>
          <Etiqueta
            texto={s === 'concluida' ? textos.mapa.restaurada : s === 'aberta' ? textos.mapa.aberto : textos.mapa.selado}
            tipo={s === 'concluida' ? 'concluida' : s === 'aberta' ? 'neutra' : 'bloqueada'}
          />
        </View>
        <Texto variante="titulo">{era.titulo}</Texto>
        <Texto>{era.resumo}</Texto>
        {resultado ? <Texto variante="pequeno">{textos.mapa.resultado(resultado.acertos, resultado.total, resultado.pontos)}</Texto> : null}
        <View style={estilos.guardiao}>
          <Retrato falante={guardiao} tamanho={60} />
          <View style={estilos.guardiaoTexto}>
            <Texto variante="destaque" cor={cor}>
              {historia.nomes[guardiao]}
            </Texto>
            <Texto variante="pequeno">{historia.titulos[guardiao]}</Texto>
          </View>
        </View>
        {s === 'bloqueada' ? <Texto variante="pequeno">{textos.mapa.abraEra(parada - 1)}</Texto> : null}
        <BotaoJogo titulo={textos.mapa.entrar} larguraTotal som={null} desabilitado={s === 'bloqueada'} onPress={aoEntrar} />
      </Moldura>
    );
  }
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#070A16' },
  hud: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    paddingHorizontal: espaco.lg,
    paddingBottom: espaco.sm,
    borderBottomWidth: 1,
    borderBottomColor: cores.lataoEscuro,
    backgroundColor: 'rgba(8,10,22,0.95)',
    flexWrap: 'wrap',
  },
  hudTitulo: { flex: 1, minWidth: 140 },
  hudMemoria: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  hudBarra: { gap: 2 },
  pontos: { fontFamily: fontes.corpoForte, fontSize: 12, color: cores.lataoClaro },
  corpo: { padding: espaco.lg, gap: espaco.lg, alignItems: 'center' },
  corpoDeitado: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center' },
  areaMapa: { borderWidth: 1.5, borderColor: cores.lataoEscuro, borderRadius: 6, overflow: 'hidden' },
  parada: { position: 'absolute', width: 0, height: 0, alignItems: 'center' },
  anel: { position: 'absolute' },
  nevoaExterna: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(120,130,170,0.28)' },
  marcador: { position: 'absolute', alignItems: 'center', width: 120, left: -60 },
  no: {
    borderRadius: 999,
    borderWidth: 3,
    backgroundColor: 'rgba(8,10,22,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.9,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
  },
  noAtivo: { borderWidth: 4, transform: [{ scale: 1.08 }] },
  nevoa: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 999, backgroundColor: 'rgba(40,46,74,0.55)' },
  selo: {
    position: 'absolute',
    right: -4,
    top: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: cores.sucesso,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: cores.noite,
  },
  seloTexto: { color: cores.noite, fontFamily: fontes.corpoForte, fontSize: 14 },
  placa: {
    position: 'absolute',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    backgroundColor: 'rgba(8,10,22,0.88)',
    width: 170,
    marginLeft: -85,
    left: 0,
  },
  placaTexto: { fontFamily: fontes.titulo, fontSize: 13, textAlign: 'center', letterSpacing: 0.5 },
  cabecalhoDetalhe: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: espaco.sm },
  guardiao: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: espaco.sm },
  guardiaoTexto: { flex: 1 },
});
