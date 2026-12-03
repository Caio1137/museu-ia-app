import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Ellipse } from 'react-native-svg';
import { BotaoJogo } from '../components/BotaoJogo';
import { Encaixar } from '../components/Encaixar';
import { Etiqueta } from '../components/Etiqueta';
import { Moldura } from '../components/Moldura';
import { Texto } from '../components/Texto';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import type { FalanteId } from '../data/historia';
import { CenaNucleo } from '../game/arte/CenasHistoria';
import { Personagem } from '../game/arte/Personagem';
import { Surgir } from '../game/componentes/Animacoes';
import { Movimento, reta } from '../game/componentes/Movimento';
import { CaixaDialogo } from '../game/componentes/CaixaDialogo';
import { BotaoPausa } from '../game/componentes/Hud';
import { CenaSvg, Vinheta } from '../game/componentes/Palco';
import { Particulas } from '../game/componentes/Particulas';
import { useTransicao } from '../game/componentes/Transicao';
import type { ItemLinhaDoTempo } from '../models/tipos';
import type { PropsTela } from '../navigation/rotas';
import { audio } from '../services/audio';
import { ALVO_TOQUE_MINIMO, cores, espaco, fontes, raio } from '../theme/tema';
import { useLinhaDoTempoViewModel } from '../viewmodels/useLinhaDoTempoViewModel';

type Fase = 'chegada' | 'montagem' | 'desfecho';

/** Anéis do vórtice girando devagar atrás de tudo. */
function Vortice({ cor }: { cor: string }) {
  const { width, height } = useWindowDimensions();
  const d = Math.hypot(width, height);
  const caixa = { position: 'absolute' as const, width: d, height: d, left: (width - d) / 2, top: (height - d) / 2 };
  return (
    <>
      {[1, -1].map((sentido) => (
        <Movimento key={sentido} pointerEvents="none" duracao={40000} trilhas={{ rotate: reta(0, sentido * 360) }} style={[caixa, { opacity: 0.55 }]}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100">
            {[0, 1, 2, 3, 4].map((k) => (
              <Ellipse
                key={k}
                cx="50"
                cy="50"
                rx={10 + k * 9 + (sentido > 0 ? 0 : 4)}
                ry={6 + k * 5.4}
                fill="none"
                stroke={cor}
                strokeWidth={0.35 - k * 0.04}
                strokeDasharray={`${2 + k} ${1.5 + k}`}
                opacity={0.7 - k * 0.1}
                transform={`rotate(${-12 + k * 9} 50 50)`}
              />
            ))}
          </Svg>
        </Movimento>
      ))}
    </>
  );
}

/** O Núcleo do Ruído: o desafio final de reordenar a linha do tempo da memória da IAra. */
export function NucleoScreen({ navigation }: PropsTela<'Nucleo'>) {
  const vm = useLinhaDoTempoViewModel();
  const { textos, historia } = useConfiguracoes();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const transicao = useTransicao();
  const [fase, setFase] = useState<Fase>('chegada');
  const [conversaDesfecho, setConversaDesfecho] = useState(true);
  const [falante, setFalante] = useState<FalanteId | null>(null);
  const restaurado = fase === 'desfecho' && vm.resultado?.acertou === true;
  const duasColunas = width >= 900;
  const alturaPersonagem = Math.max(110, Math.min(duasColunas && fase === 'montagem' ? 320 : 200, height * (duasColunas && fase === 'montagem' ? 0.38 : 0.22)));

  useFocusEffect(
    useCallback(() => {
      audio.ambiente('nucleo');
    }, []),
  );

  function restaurar() {
    vm.confirmar();
    audio.tocar('vitoria');
    setConversaDesfecho(true);
    setFase('desfecho');
  }

  function mover(indice: number, direcao: -1 | 1) {
    audio.tocar('selecionar');
    vm.mover(indice, direcao);
  }

  const cor = restaurado ? cores.memoria : cores.ruido;
  const fundo = (
    <>
      <CenaSvg>
        <CenaNucleo restaurado={restaurado} comAneis={false} comCentro={false} />
      </CenaSvg>
      <Vortice cor={cor} />
      <Particulas cor={cor} quantidade={24} semente={77} />
      <Vinheta forca={0.85} />
    </>
  );

  if (!vm.desbloqueado) {
    return (
      <View style={estilos.raiz}>
        {fundo}
        <View style={[estilos.centro, { paddingTop: insets.top + espaco.xl }]}>
          <Moldura tom="erro" style={estilos.bloqueado}>
            <Texto variante="titulo">{textos.final.titulo}</Texto>
            <Texto>{textos.final.bloqueado}</Texto>
            <BotaoJogo titulo={textos.duelo.voltarMapa} onPress={() => navigation.popTo('Mapa')} />
          </Moldura>
        </View>
      </View>
    );
  }

  const elenco = (
    <View style={estilos.elenco}>
      <Personagem id="nico" altura={alturaPersonagem * 0.78} vivo falando={falante === 'nico'} />
      {fase === 'desfecho' ? (
        <Personagem id="iara" altura={alturaPersonagem} estagio={5} vivo falando={falante === 'iara'} />
      ) : (
        <Personagem id="ruido" altura={alturaPersonagem} vivo falando={falante === 'ruido'} />
      )}
    </View>
  );

  const montagem = (
    <Surgir style={estilos.coluna}>
      <View style={estilos.cabecalho}>
        <Texto variante="subtitulo" cor={cores.memoria}>
          {vm.desafio.titulo}
        </Texto>
        <Texto variante="pequeno" cor={cores.texto}>
          {textos.final.instrucoes}
        </Texto>
      </View>
      <Text style={estilos.extremo}>▲ {textos.final.maisAntigo}</Text>
      <View style={estilos.lista}>
        {vm.cartas.map((carta, i) => (
          <Fragmento
            key={carta.id}
            carta={carta}
            posicao={i + 1}
            podeSubir={i > 0}
            podeDescer={i < vm.cartas.length - 1}
            aoSubir={() => mover(i, -1)}
            aoDescer={() => mover(i, 1)}
            rotuloSubir={textos.final.subir(carta.titulo)}
            rotuloDescer={textos.final.descer(carta.titulo)}
            rotuloBrasil={textos.comum.brasil}
          />
        ))}
      </View>
      <Text style={estilos.extremo}>▼ {textos.final.maisRecente}</Text>
      <BotaoJogo titulo={textos.final.restaurar} som={null} larguraTotal onPress={restaurar} />
    </Surgir>
  );

  const ordemCorreta = vm.resultado ? (
    <Surgir style={estilos.coluna}>
      <Texto variante="subtitulo">{textos.final.ordemCorreta}</Texto>
      <View style={estilos.lista}>
        {vm.ordemCorreta.map((item, i) => {
          const certo = vm.cartas[i]?.id === item.id;
          return (
            <View key={item.id} style={[estilos.linhaOrdem, { borderColor: certo ? cores.sucesso : cores.erro }]}>
              <Text style={estilos.ano}>{item.ano}</Text>
              <Text style={[estilos.tituloOrdem, estilos.tituloLinha]} numberOfLines={2}>
                {item.titulo}
              </Text>
              <Text style={[estilos.marca, { color: certo ? cores.sucesso : cores.erro }]}>{certo ? '✓' : '✗'}</Text>
            </View>
          );
        })}
      </View>
    </Surgir>
  ) : null;

  const desfecho = vm.resultado ? (
    <Surgir style={estilos.coluna}>
      <Text style={[estilos.manchete, { color: vm.resultado.acertou ? cores.memoria : cores.aviso }]}>
        {vm.resultado.acertou ? textos.final.completo : textos.final.parcial(vm.resultado.acertos, vm.resultado.total)}
      </Text>
      {conversaDesfecho ? (
        <CaixaDialogo
          linhas={vm.resultado.acertou ? historia.nucleo.vitoria : historia.nucleo.parcial}
          estagioIAra={5}
          aoTerminar={() => setConversaDesfecho(false)}
          aoMudarFalante={setFalante}
        />
      ) : null}
      <View style={estilos.botoes}>
        <BotaoJogo
          titulo={textos.final.verDesfecho}
          som={null}
          onPress={() => transicao.executar('portal', () => navigation.replace('Historia', { parte: 'epilogo' }), { cor: cores.memoria, titulo: textos.final.completo })}
        />
        <BotaoJogo
          titulo={textos.final.reorganizar}
          variante="secundario"
          onPress={() => {
            vm.tentarDeNovo();
            setFase('montagem');
          }}
        />
      </View>
    </Surgir>
  ) : null;

  const lateral =
    fase === 'chegada' ? (
      <CaixaDialogo linhas={historia.nucleo.chegada} estagioIAra={5} aoTerminar={() => setFase('montagem')} aoPular={() => setFase('montagem')} aoMudarFalante={setFalante} />
    ) : fase === 'desfecho' ? (
      desfecho
    ) : null;

  return (
    <View style={estilos.raiz}>
      {fundo}
      {/* Sem rolagem: se faltar altura, o desafio inteiro diminui até caber. */}
      <Encaixar centralizar={false} preencher>
        <View style={[estilos.rolagem, { paddingTop: insets.top + espaco.sm, paddingBottom: insets.bottom + espaco.lg }]}>
          <View style={estilos.topo}>
            <BotaoPausa />
            <Text style={estilos.titulo}>{textos.final.titulo}</Text>
          </View>
          {duasColunas ? (
            <View style={estilos.colunas}>
              <View style={estilos.colunaEsquerda}>
                {elenco}
                {lateral}
              </View>
              <View style={estilos.colunaDireita}>{fase === 'montagem' ? montagem : fase === 'desfecho' ? ordemCorreta : null}</View>
            </View>
          ) : (
            <View style={estilos.conteudo}>
              {elenco}
              {lateral}
              {fase === 'montagem' ? montagem : null}
              {fase === 'desfecho' ? ordemCorreta : null}
            </View>
          )}
        </View>
      </Encaixar>
    </View>
  );
}

interface PropsFragmento {
  readonly carta: ItemLinhaDoTempo;
  readonly posicao: number;
  readonly podeSubir: boolean;
  readonly podeDescer: boolean;
  readonly aoSubir: () => void;
  readonly aoDescer: () => void;
  readonly rotuloSubir: string;
  readonly rotuloDescer: string;
  readonly rotuloBrasil: string;
}

/** Fragmento de memória da linha do tempo, com setas (alternativa acessível ao arrastar). */
function Fragmento({ carta, posicao, podeSubir, podeDescer, aoSubir, aoDescer, rotuloSubir, rotuloDescer, rotuloBrasil }: PropsFragmento) {
  return (
    <View style={estilos.fragmento}>
      <Text style={estilos.posicao}>{posicao}</Text>
      <View style={estilos.fragmentoTexto}>
        <Text style={estilos.tituloOrdem} numberOfLines={2}>
          {carta.titulo}
        </Text>
        {carta.brasil ? <Etiqueta texto={rotuloBrasil} tipo="brasil" /> : null}
      </View>
      <View style={estilos.setas}>
        <Seta simbolo="▲" rotulo={rotuloSubir} desabilitado={!podeSubir} onPress={aoSubir} />
        <Seta simbolo="▼" rotulo={rotuloDescer} desabilitado={!podeDescer} onPress={aoDescer} />
      </View>
    </View>
  );
}

function Seta({ simbolo, rotulo, desabilitado, onPress }: { simbolo: string; rotulo: string; desabilitado: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [estilos.seta, desabilitado ? estilos.setaDesabilitada : null, pressed ? estilos.setaPressionada : null]}
    >
      <Text style={estilos.setaTexto}>{simbolo}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#03040A' },
  centro: { flex: 1, alignItems: 'center', padding: espaco.lg },
  bloqueado: { maxWidth: 480, width: '100%' },
  rolagem: { flexGrow: 1, paddingHorizontal: espaco.lg },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, marginBottom: espaco.sm },
  titulo: { fontFamily: fontes.titulo, fontSize: 20, color: cores.lataoClaro, letterSpacing: 1.5 },
  colunas: { flex: 1, flexDirection: 'row', gap: espaco.xl, width: '100%', maxWidth: 1240, alignSelf: 'center', alignItems: 'center' },
  colunaEsquerda: { flex: 1, gap: espaco.lg, justifyContent: 'center' },
  colunaDireita: { flex: 1.05 },
  conteudo: { width: '100%', maxWidth: 760, alignSelf: 'center', gap: espaco.lg },
  elenco: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: espaco.xl },
  coluna: { gap: espaco.sm },
  cabecalho: {
    gap: 4,
    padding: espaco.md,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: 'rgba(92,242,232,0.6)',
    backgroundColor: 'rgba(4,20,24,0.82)',
  },
  lista: { gap: 6 },
  extremo: { fontFamily: fontes.corpoForte, fontSize: 12, color: cores.memoria, letterSpacing: 1.2, textAlign: 'center' },
  fragmento: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    paddingVertical: 4,
    paddingLeft: espaco.md,
    paddingRight: 4,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: cores.memoria,
    backgroundColor: 'rgba(6,26,30,0.9)',
  },
  posicao: { width: 22, fontFamily: fontes.tituloPesado, fontSize: 18, color: cores.memoria, textAlign: 'center' },
  fragmentoTexto: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: espaco.sm, flexWrap: 'wrap' },
  tituloOrdem: { flexShrink: 1, fontFamily: fontes.corpoMedio, fontSize: 15, lineHeight: 20, color: cores.texto },
  setas: { flexDirection: 'row', gap: 4 },
  seta: {
    width: ALVO_TOQUE_MINIMO - 4,
    height: ALVO_TOQUE_MINIMO - 4,
    borderRadius: raio.sm,
    borderWidth: 1.5,
    borderColor: cores.memoria,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(92,242,232,0.08)',
  },
  setaDesabilitada: { opacity: 0.3 },
  setaPressionada: { backgroundColor: 'rgba(92,242,232,0.3)' },
  setaTexto: { color: cores.memoria, fontSize: 16 },
  manchete: { fontFamily: fontes.tituloPesado, fontSize: 26, textAlign: 'center', letterSpacing: 1.5 },
  linhaOrdem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    paddingVertical: 8,
    paddingHorizontal: espaco.md,
    borderRadius: raio.md,
    borderWidth: 1.5,
    backgroundColor: 'rgba(8,10,22,0.88)',
  },
  tituloLinha: { flex: 1 },
  ano: { width: 50, fontFamily: fontes.titulo, fontSize: 16, color: cores.lataoClaro },
  marca: { fontFamily: fontes.corpoForte, fontSize: 18 },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md, justifyContent: 'center' },
});
