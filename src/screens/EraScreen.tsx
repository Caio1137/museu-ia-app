import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg from 'react-native-svg';
import { BotaoJogo } from '../components/BotaoJogo';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import type { FalanteId, Linha } from '../data/historia';
import { CENA_DA_ERA, PONTOS_DE_MEMORIA } from '../game/arte/CenasEras';
import { Personagem, type PersonagemId } from '../game/arte/Personagem';
import { SombraNoChao, VidaEra } from '../game/arte/VidaEras';
import { Pulsar, Surgir } from '../game/componentes/Animacoes';
import { CaixaDialogo } from '../game/componentes/CaixaDialogo';
import { enquadrar, enquadrarPanorama, FOCO_SALA, naTela, type Camera } from '../game/componentes/Camera';
import { BotaoPausa, BotaoVoltar } from '../game/componentes/Hud';
import { ModalArtefato } from '../game/componentes/ModalArtefato';
import { Vinheta } from '../game/componentes/Palco';
import { Particulas } from '../game/componentes/Particulas';
import { useTransicao } from '../game/componentes/Transicao';
import type { Ficha } from '../models/tipos';
import type { PropsTela } from '../navigation/rotas';
import { analytics } from '../services/analytics';
import { audio, type Ambiente } from '../services/audio';
import { corDaEra, cores, espaco, fontes } from '../theme/tema';
import { erasConcluidas } from '../viewmodels/progressoReducer';
import { useProgresso } from '../viewmodels/ProgressoContext';
import { useEraViewModel } from '../viewmodels/useEraViewModel';

/** Onde cada personagem pisa no cenário (coordenadas do desenho; x é a borda esquerda). */
const GUARDIAO_X: Readonly<Record<number, number>> = { 1: 300, 2: 10, 3: 10, 4: 10, 5: 10 };
/** Onde a IAra flutua durante as conversas, entre o guardião e o Nico, longe dos objetos. */
const IARA_X: Readonly<Record<number, number>> = { 1: 620, 2: 640, 3: 560, 4: 560, 5: 720 };
const ALTURA_GUARDIAO = 330;
const ALTURA_NICO = 318;
const CHAO = 892;

/** Personagem de pé no cenário, com sombra no chão. `altura` em unidades do desenho. */
function NoCenario({ camera, x, altura, proporcao, base = CHAO, children }: { camera: Camera; x: number; altura: number; proporcao: number; base?: number; children: ReactNode }) {
  const pos = naTela(camera, x, base - altura);
  return (
    <>
      <SombraNoChao camera={camera} x={x + (altura * proporcao) / 2} y={CHAO} largura={altura * proporcao * 0.75} />
      <View pointerEvents="none" style={{ position: 'absolute', left: pos.left, top: pos.top }}>
        {children}
      </View>
    </>
  );
}

export function EraScreen({ navigation, route }: PropsTela<'Era'>) {
  const { periodo } = route.params;
  const vm = useEraViewModel(periodo);
  const { textos, historia } = useConfiguracoes();
  const { estado, abrirFicha } = useProgresso();
  const transicao = useTransicao();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const roteiro = historia.eras[periodo];
  const paleta = corDaEra[periodo];
  const Cena = CENA_DA_ERA[periodo];
  const estagio = erasConcluidas(estado);
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);

  const [dialogo, setDialogo] = useState<readonly Linha[] | null>(() => (vm.concluida ? null : roteiro.chegada));
  const [prontoMostrado, setProntoMostrado] = useState(() => vm.checkpointLiberado);
  const [ficha, setFicha] = useState<Ficha | null>(null);
  const [falante, setFalante] = useState<FalanteId | null>(null);

  useFocusEffect(
    useCallback(() => {
      audio.ambiente(`era${periodo}` as Ambiente);
    }, [periodo]),
  );

  function abrirArtefato(f: Ficha) {
    audio.tocar('abrir');
    abrirFicha(f.id);
    analytics.registrar({ tipoEvento: 'FICHA_ABERTA', tela: `ERA_${periodo}_SALA`, periodo, conteudoId: f.id });
    setFicha(f);
  }

  function fecharArtefato() {
    setFicha(null);
    if (vm.checkpointLiberado && !prontoMostrado && !vm.concluida) {
      setProntoMostrado(true);
      setDialogo(roteiro.pronto);
    }
  }

  function enfrentar() {
    transicao.executar('duelo', () => navigation.navigate('Duelo', { periodo }), { titulo: textos.transicao.ataca, rotulo: vm.era.titulo });
  }

  function voltarAoMapa() {
    transicao.executar('suave', () => navigation.popTo('Mapa'));
  }

  // ---- enquadramento: a sala preenche a tela; o foco cabe entre o HUD e o painel de baixo
  const largo = width >= 720 && width > height;
  const alturaHud = 58 + insets.top;
  const reservaBase = (largo ? 150 : 184) + insets.bottom;
  const areaUtil = height - alturaHud - reservaBase;
  const panorama = !largo && width / FOCO_SALA.largura < 0.62 * (areaUtil / FOCO_SALA.altura);
  const enquadramento = panorama ? enquadrarPanorama(width, height, { topo: alturaHud, base: reservaBase, zoomMaximo: 1.55 }) : { camera: enquadrar(width, height, { topo: alturaHud, base: reservaBase }), largura: width };
  const { camera, largura: larguraCena } = enquadramento;
  const s = camera.escala;
  const tamanhoPonto = Math.max(38, Math.min(74, 80 * s));
  const mostrarAnos = s >= 0.5;
  const faltam = Math.max(vm.minimo - vm.abertas, 0);

  const proporcao = (id: PersonagemId) => (id === 'ruido' ? 1 : 200 / 260);
  const guardiaoX = GUARDIAO_X[periodo];
  const nicoX = 1192 - ALTURA_NICO * proporcao('nico');

  // No celular em pé, a sala vira um panorama: a câmera começa no centro e acompanha quem está falando.
  useEffect(() => {
    if (!panorama) return;
    const alvo = falante === roteiro.guardiao ? guardiaoX + 125 : falante === 'nico' ? nicoX + 120 : falante === 'iara' ? IARA_X[periodo] + 96 : 600;
    const x = (alvo - camera.vx) * camera.escala - width / 2;
    const t = setTimeout(() => rolagem.current?.scrollTo({ x: Math.max(0, Math.min(larguraCena - width, x)), animated: true }), 40);
    return () => clearTimeout(t);
  }, [falante, panorama, roteiro.guardiao, guardiaoX, nicoX, periodo, camera.vx, camera.escala, width, larguraCena]);

  const cena = (
    <View style={{ width: larguraCena, height }}>
      <Svg width={larguraCena} height={height} viewBox={camera.viewBox} preserveAspectRatio="none">
        <Cena />
      </Svg>
      <VidaEra periodo={periodo} camera={camera} />
      <NoCenario camera={camera} x={guardiaoX} altura={ALTURA_GUARDIAO} proporcao={proporcao(roteiro.guardiao)}>
        <Personagem id={roteiro.guardiao} altura={ALTURA_GUARDIAO * s} vivo falando={falante === roteiro.guardiao} />
      </NoCenario>
      <NoCenario camera={camera} x={nicoX} altura={ALTURA_NICO} proporcao={proporcao('nico')}>
        <Personagem id="nico" altura={ALTURA_NICO * s} espelhar vivo falando={falante === 'nico'} />
      </NoCenario>
      {dialogo ? (
        <Surgir style={{ position: 'absolute', ...naTela(camera, IARA_X[periodo], 590) }}>
          <View style={{ opacity: 0.94 }}>
            <Personagem id="iara" altura={250 * s} estagio={estagio} vivo falando={falante === 'iara'} />
          </View>
        </Surgir>
      ) : null}
      {vm.fichas.map(({ ficha: f, aberta }) => {
        const ponto = PONTOS_DE_MEMORIA[f.id] ?? { x: 600, y: 450 };
        const pos = naTela(camera, ponto.x, ponto.y);
        const cor = f.brasil ? cores.brasilOuro : paleta.brilho;
        return (
          <View key={f.id} style={[estilos.ponto, pos]}>
            <Pulsar ativo={!aberta} escala={1.18} style={{ marginTop: -tamanhoPonto / 2 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${f.titulo}, ${f.ano}`}
                onPress={() => abrirArtefato(f)}
                style={[
                  estilos.orbe,
                  {
                    width: tamanhoPonto,
                    height: tamanhoPonto,
                    borderColor: aberta ? cores.linha : cor,
                    backgroundColor: aberta ? 'rgba(10,12,24,0.55)' : `${paleta.principal}66`,
                    shadowColor: cor,
                    shadowOpacity: aberta ? 0 : 1,
                  },
                ]}
              >
                <View style={[estilos.nucleoOrbe, { backgroundColor: aberta ? cores.linha : cor, width: tamanhoPonto * 0.3, height: tamanhoPonto * 0.3 }]} />
                {aberta ? <Text style={estilos.check}>✓</Text> : null}
              </Pressable>
            </Pulsar>
            {mostrarAnos ? (
              <View style={[estilos.anoPonto, { top: tamanhoPonto / 2 + 3 }]}>
                <Text style={[estilos.anoTexto, { color: aberta ? cores.textoSuave : '#FFFFFF' }]}>{f.ano}</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );

  const acoes = (
    <Surgir style={[estilos.acoes, largo ? estilos.acoesLargas : null, { borderColor: `${paleta.principal}88`, shadowColor: paleta.brilho }]}>
      <View style={estilos.progresso}>
        <View style={estilos.pontinhos}>
          {vm.fichas.map(({ ficha: f, aberta }) => (
            <View key={f.id} style={[estilos.pontinho, { backgroundColor: aberta ? paleta.brilho : 'transparent', borderColor: f.brasil ? cores.brasilOuro : paleta.principal }]} />
          ))}
        </View>
        <Text style={estilos.dica} numberOfLines={2}>
          {vm.checkpointLiberado ? (vm.concluida ? textos.era.restaurada : textos.era.instrucao) : textos.era.faltam(faltam)}
        </Text>
      </View>
      <View style={estilos.botoes}>
        <BotaoJogo titulo={textos.era.conversar} variante="secundario" compacto onPress={() => setDialogo(vm.checkpointLiberado ? roteiro.pronto : roteiro.chegada)} />
        <Pulsar ativo={vm.checkpointLiberado && !vm.concluida} escala={1.05}>
          <BotaoJogo titulo={vm.concluida ? textos.era.enfrentarDeNovo : textos.era.enfrentar} variante="perigo" compacto={!largo} som={null} desabilitado={!vm.checkpointLiberado} onPress={enfrentar} />
        </Pulsar>
      </View>
    </Surgir>
  );

  return (
    <View style={[estilos.raiz, { backgroundColor: paleta.fundo2 }]}>
      {panorama ? (
        <ScrollView ref={rolagem} horizontal showsHorizontalScrollIndicator={false} bounces={false} style={StyleSheet.absoluteFill}>
          {cena}
        </ScrollView>
      ) : (
        <View style={StyleSheet.absoluteFill}>{cena}</View>
      )}
      <Particulas cor={paleta.brilho} quantidade={14} semente={periodo * 7} />
      <Vinheta forca={0.75} />

      <LinearGradient pointerEvents="box-none" colors={['rgba(4,5,12,0.92)', 'rgba(4,5,12,0.55)', 'rgba(4,5,12,0)']} style={[estilos.hud, { paddingTop: insets.top + espaco.sm, height: alturaHud + 26 }]}>
        <BotaoPausa />
        <BotaoVoltar rotulo={textos.pausa.mapa} compacto={width < 640} onPress={voltarAoMapa} />
        <View style={estilos.hudTitulo}>
          <Text style={[estilos.hudRotulo, { color: paleta.principal }]} numberOfLines={1}>
            {textos.comum.era(periodo)} · {vm.era.anos}
          </Text>
          <Text style={estilos.hudNome} numberOfLines={1}>
            {vm.era.titulo}
          </Text>
        </View>
        <View style={estilos.hudMemorias}>
          <Personagem id="iara" altura={44} estagio={estagio} vivo />
          <Text style={[estilos.hudContador, { color: paleta.brilho }]}>{textos.era.memorias(vm.abertas, vm.fichas.length)}</Text>
        </View>
      </LinearGradient>

      <LinearGradient
        pointerEvents="box-none"
        colors={['rgba(3,4,10,0)', 'rgba(3,4,10,0.7)', 'rgba(3,4,10,0.92)']}
        style={[estilos.base, { paddingBottom: insets.bottom + espaco.sm, minHeight: reservaBase + 30 }]}
      >
        {panorama && !dialogo ? <Text style={estilos.arraste}>⟵ {textos.era.arraste} ⟶</Text> : null}
        <View style={estilos.painel}>
          {dialogo ? (
            <CaixaDialogo
              key={dialogo === roteiro.pronto ? 'pronto' : 'chegada'}
              linhas={dialogo}
              estagioIAra={estagio}
              aoTerminar={() => setDialogo(null)}
              aoPular={() => setDialogo(null)}
              aoMudarFalante={setFalante}
            />
          ) : (
            acoes
          )}
        </View>
      </LinearGradient>
      <ModalArtefato ficha={ficha} periodo={periodo} aoFechar={fecharArtefato} />
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, overflow: 'hidden' },
  hud: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espaco.sm,
    paddingHorizontal: espaco.md,
  },
  hudTitulo: { flex: 1, minWidth: 0, paddingTop: 2 },
  hudRotulo: { fontFamily: fontes.corpoForte, fontSize: 12, letterSpacing: 1.4, textTransform: 'uppercase' },
  hudNome: { fontFamily: fontes.titulo, fontSize: 18, color: cores.texto, textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 6 },
  hudMemorias: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hudContador: { fontFamily: fontes.corpoForte, fontSize: 13, textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 6 },
  base: { position: 'absolute', left: 0, right: 0, bottom: 0, justifyContent: 'flex-end', paddingHorizontal: espaco.md, paddingTop: espaco.xl },
  painel: { width: '100%', maxWidth: 1000, alignSelf: 'center' },
  arraste: { alignSelf: 'center', fontFamily: fontes.corpoForte, fontSize: 12, letterSpacing: 1, color: cores.textoSuave, marginBottom: espaco.sm },
  ponto: { position: 'absolute', width: 0, height: 0, alignItems: 'center' },
  orbe: {
    borderRadius: 999,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
  },
  nucleoOrbe: { borderRadius: 999 },
  check: { position: 'absolute', color: cores.sucesso, fontFamily: fontes.corpoForte, fontSize: 18 },
  anoPonto: { position: 'absolute', width: 120, marginLeft: -60, left: 0, alignItems: 'center' },
  anoTexto: {
    fontFamily: fontes.corpoForte,
    fontSize: 12,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(5,6,12,0.78)',
    overflow: 'hidden',
  },
  acoes: {
    gap: espaco.md,
    padding: espaco.md,
    borderRadius: 14,
    borderWidth: 1.5,
    backgroundColor: 'rgba(8,10,22,0.86)',
    shadowOpacity: 0.5,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
  },
  acoesLargas: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espaco.lg },
  progresso: { flexShrink: 1, gap: 6 },
  pontinhos: { flexDirection: 'row', gap: 6 },
  pontinho: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  dica: { fontFamily: fontes.corpo, fontSize: 15, color: cores.texto },
  botoes: { flexDirection: 'row', gap: espaco.sm, justifyContent: 'center' },
});
