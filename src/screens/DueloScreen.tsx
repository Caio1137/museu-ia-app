import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View, type LayoutChangeEvent, type PressableStateCallbackType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoJogo } from '../components/BotaoJogo';
import { Etiqueta } from '../components/Etiqueta';
import { Moldura } from '../components/Moldura';
import { Texto } from '../components/Texto';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { CENA_DA_ERA } from '../game/arte/CenasEras';
import { aleatorioComSemente } from '../game/arte/formas';
import { Personagem } from '../game/arte/Personagem';
import { DRIVER_NATIVO, Flutuar, Surgir, useClarao, useTremor } from '../game/componentes/Animacoes';
import { BarraVida } from '../game/componentes/BarraVida';
import { CaixaDialogo, Retrato } from '../game/componentes/CaixaDialogo';
import { BotaoPausa } from '../game/componentes/Hud';
import { CenaSvg, Vinheta } from '../game/componentes/Palco';
import { Particulas } from '../game/componentes/Particulas';
import { useTransicao } from '../game/componentes/Transicao';
import type { PropsTela } from '../navigation/rotas';
import { audio } from '../services/audio';
import { narracao } from '../services/narracao';
import { corDaEra, cores, espaco, fontes, LARGURA_MAXIMA, raio } from '../theme/tema';
import { erasConcluidas } from '../viewmodels/progressoReducer';
import { useProgresso } from '../viewmodels/ProgressoContext';
import { useQuizViewModel } from '../viewmodels/useQuizViewModel';

const NUMERAIS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/** Altura da barra de vida do Ruído, com o rótulo e o espaço até ele. */
const ALTURA_BARRA_RUIDO = 40;

/**
 * Tamanho do Ruído conforme o espaço que sobra na arena: grande quando a tela está folgada,
 * menor quando a pergunta, as cartas e a explicação ocupam mais altura.
 */
function tamanhoDoRuido(alturaArena: number, largo: boolean): number {
  const maximo = largo ? 230 : 160;
  if (alturaArena <= 0) return maximo;
  return Math.max(TAMANHO_MINIMO_RUIDO, Math.min(maximo, alturaArena - ALTURA_BARRA_RUIDO - 8));
}
const TAMANHO_MINIMO_RUIDO = 84;
/** Altura mínima da arena: abaixo disso, em vez de espremer o Ruído, a tela inteira diminui o zoom. */
const ARENA_MINIMA = ALTURA_BARRA_RUIDO + TAMANHO_MINIMO_RUIDO + 8;

type Estado = PressableStateCallbackType & { hovered?: boolean };

export function DueloScreen({ navigation, route }: PropsTela<'Duelo'>) {
  const { periodo } = route.params;
  const vm = useQuizViewModel(periodo);
  const { textos, historia, config } = useConfiguracoes();
  const { estado } = useProgresso();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const roteiro = historia.eras[periodo];
  const paleta = corDaEra[periodo];
  const Cena = CENA_DA_ERA[periodo];
  const largo = width >= 760;

  const { estiloTremor: tremorRuido, tremer: tremerRuido } = useTremor(16);
  const { estiloTremor: tremorTela, tremer: tremerTela } = useTremor(9);
  const { opacidadeClarao, piscar } = useClarao();
  const [projetil] = useState(() => new Animated.Value(0));
  const [sumico] = useState(() => new Animated.Value(0));
  const [ferido, setFerido] = useState(false);
  const [sorteio] = useState(() => aleatorioComSemente(periodo * 9973 + 17));
  const [fala, setFala] = useState(() => historia.ruido.provocacoes[periodo % historia.ruido.provocacoes.length]);
  const [conversaFinal, setConversaFinal] = useState(true);
  const [alturaArena, setAlturaArena] = useState(0);
  const [alturaTopo, setAlturaTopo] = useState(0);
  const [alturaBaixo, setAlturaBaixo] = useState(0);
  const transicao = useTransicao();
  const [abertura, setAbertura] = useState<'prepare' | 'lute' | null>(() => (config.reduzirAnimacoes ? null : 'prepare'));
  const [banner] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (config.reduzirAnimacoes) return;
    Animated.timing(banner, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(2)), useNativeDriver: DRIVER_NATIVO }).start();
    const lute = setTimeout(() => {
      setAbertura('lute');
      audio.tocar('lute');
      banner.setValue(0);
      Animated.timing(banner, { toValue: 1, duration: 260, easing: Easing.out(Easing.back(3)), useNativeDriver: DRIVER_NATIVO }).start();
    }, 1350);
    const fim = setTimeout(() => setAbertura(null), 2250);
    return () => {
      clearTimeout(lute);
      clearTimeout(fim);
    };
  }, [banner, config.reduzirAnimacoes]);

  useEffect(() => {
    if (abertura === null && config.narracao) narracao.falar(fala, config.idioma, 'ruido');
  }, [fala, abertura, config.narracao, config.idioma]);

  useEffect(() => {
    if (vm.dicaVisivel && config.narracao) narracao.falar(vm.pergunta.dica, config.idioma, roteiro.guardiao);
  }, [vm.dicaVisivel, vm.pergunta.dica, config.narracao, config.idioma, roteiro.guardiao]);

  useEffect(() => () => narracao.parar(), []);

  useFocusEffect(
    useCallback(() => {
      audio.ambiente('duelo', periodo % 2);
    }, [periodo]),
  );

  const respondidas = vm.resumo.total;
  const erros = respondidas - vm.resumo.acertos;
  const vidaRuido = 1 - vm.resumo.acertos / vm.total;
  const luz = 1 - erros / vm.total;
  const perfeito = vm.etapa === 'resumo' && vm.resumo.acertos === vm.resumo.total;

  useEffect(() => {
    if (vm.etapa !== 'resumo') return;
    Animated.timing(sumico, { toValue: 1, duration: 1400, easing: Easing.in(Easing.cubic), useNativeDriver: DRIVER_NATIVO }).start();
  }, [vm.etapa, sumico]);

  const sortear = (lista: readonly string[]) => lista[Math.floor(sorteio() * lista.length)];

  function lancar() {
    const resultado = vm.confirmar();
    if (!resultado) return;
    if (resultado.acertou) {
      audio.tocar('ataque');
      projetil.setValue(0);
      Animated.timing(projetil, { toValue: 1, duration: config.reduzirAnimacoes ? 1 : 520, easing: Easing.in(Easing.quad), useNativeDriver: DRIVER_NATIVO }).start(() => {
        projetil.setValue(0);
        audio.tocar('acerto');
        tremerRuido();
        piscar(0.25);
        setFerido(true);
        setTimeout(() => setFerido(false), 260);
        setFala(sortear(historia.ruido.atingido));
      });
    } else {
      audio.tocar('dano');
      setTimeout(() => audio.tocar('erro'), 180);
      tremerTela();
      setFala(sortear(historia.ruido.revide));
    }
  }

  function proximo() {
    const ultima = vm.indice + 1 >= vm.total;
    vm.avancar();
    if (ultima) {
      audio.tocar('vitoria');
    } else {
      audio.tocar('glitch');
      setFala(sortear(historia.ruido.provocacoes));
    }
  }

  // ---- encaixe na tela: nunca há rolagem. A arena do Ruído encolhe primeiro; se ainda faltar
  // altura (tela baixa, explicação longa), o duelo inteiro diminui de escala até caber.
  const margemVertical = insets.top + espaco.sm + insets.bottom + espaco.md;
  const necessario = margemVertical + alturaTopo + ARENA_MINIMA + alturaBaixo + espaco.md * 2;
  const escala = alturaBaixo > 0 ? Math.min(1, height / necessario) : 1;
  const tamanhoRuido = tamanhoDoRuido(alturaArena, largo);
  const medir = (definir: (v: number) => void) => (e: LayoutChangeEvent) => definir(Math.round(e.nativeEvent.layout.height));
  const escalaSumico = sumico.interpolate({ inputRange: [0, 1], outputRange: [1, perfeito ? 1.5 : 0.7] });
  const opacidadeSumico = sumico.interpolate({ inputRange: [0, 1], outputRange: [1, perfeito ? 0 : 0.25] });
  const subidaProjetil = projetil.interpolate({ inputRange: [0, 1], outputRange: [0, -(60 + Math.max(alturaArena, tamanhoRuido + ALTURA_BARRA_RUIDO) * 0.55)] });
  const opacidadeProjetil = projetil.interpolate({ inputRange: [0, 0.05, 0.9, 1], outputRange: [0, 1, 1, 0] });

  const arena = (
    <View style={estilos.arena} onLayout={medir(setAlturaArena)}>
      <View style={estilos.barrasTopo}>
        <BarraVida rotulo={textos.duelo.ruido} valor={vidaRuido} cor={cores.ruido} segmentos={vm.total} />
      </View>
      <View style={estilos.ruidoLinha}>
        <Animated.View style={[tremorRuido, { opacity: opacidadeSumico, transform: [...tremorRuido.transform, { scale: escalaSumico }] }]}>
          <Flutuar amplitude={8} duracao={1700}>
            <Personagem id="ruido" altura={tamanhoRuido} ferido={ferido} vivo />
          </Flutuar>
        </Animated.View>
        {vm.etapa !== 'resumo' ? (
          <Surgir key={fala} style={estilos.balaoRuido}>
            <Text style={estilos.falaRuido}>{fala}</Text>
          </Surgir>
        ) : null}
      </View>
      <Animated.View pointerEvents="none" style={[estilos.projetil, { backgroundColor: paleta.brilho, shadowColor: paleta.brilho, opacity: opacidadeProjetil, transform: [{ translateY: subidaProjetil }] }]} />
    </View>
  );

  const jogador = (
    <View style={estilos.jogador}>
      <Retrato falante="nico" tamanho={52} />
      <Retrato falante="iara" tamanho={52} estagioIAra={erasConcluidas(estado)} />
      <View style={{ flex: 1 }}>
        <BarraVida rotulo={textos.duelo.luz} valor={luz} cor={cores.lanterna} segmentos={vm.total} />
      </View>
    </View>
  );

  const pergunta = vm.pergunta;

  const conteudoRodada =
    vm.etapa === 'resumo' ? (
      <Surgir style={estilos.coluna}>
        <Text style={[estilos.manchete, { color: perfeito ? cores.memoria : cores.aviso }]}>{perfeito ? textos.duelo.vitoria : textos.duelo.parcial}</Text>
        <Texto variante="destaque" centralizado>
          {textos.duelo.placar(vm.resumo.acertos, vm.resumo.total)} · {textos.duelo.pontosDe(vm.resumo.pontos, vm.desafio.pontuacaoMaxima())}
        </Texto>
        <Texto variante="rotulo" centralizado cor={cores.memoria}>
          {textos.duelo.iaraEvolui}
        </Texto>
        <View style={estilos.iaraEvolui}>
          <Flutuar amplitude={10}>
            <Personagem id="iara" altura={largo ? 190 : 140} estagio={erasConcluidas(estado)} vivo />
          </Flutuar>
        </View>
        {conversaFinal ? (
          <CaixaDialogo
            linhas={[...(perfeito ? roteiro.vitoria : roteiro.parcial), { falante: 'iara', texto: roteiro.vozIAra }]}
            estagioIAra={erasConcluidas(estado)}
            aoTerminar={() => setConversaFinal(false)}
          />
        ) : null}
        <View style={estilos.botoesFinal}>
          {periodo === 5 ? (
            <BotaoJogo titulo={textos.duelo.irNucleo} som={null} onPress={() => transicao.executar('portal', () => navigation.replace('Nucleo'), { cor: cores.ruido, titulo: textos.final.titulo })} />
          ) : (
            <BotaoJogo titulo={textos.duelo.voltarMapa} onPress={() => transicao.executar('suave', () => navigation.popTo('Mapa'))} />
          )}
          {!perfeito ? (
            <BotaoJogo
              titulo={textos.duelo.revanche}
              variante="secundario"
              som={null}
              onPress={() => transicao.executar('duelo', () => navigation.replace('Duelo', { periodo }), { titulo: textos.transicao.ataca, rotulo: vm.desafio.titulo })}
            />
          ) : null}
          {periodo === 5 ? <BotaoJogo titulo={textos.duelo.voltarMapa} variante="secundario" onPress={() => transicao.executar('suave', () => navigation.popTo('Mapa'))} /> : null}
        </View>
      </Surgir>
    ) : (
      <View style={estilos.coluna}>
        <Moldura tom="pergaminho">
          <View style={estilos.cabecalhoPergunta}>
            <Texto variante="rotulo" cor="#7A5A2A">
              {textos.duelo.ataque(vm.indice + 1, vm.total)}
            </Texto>
            {pergunta.brasil ? <Etiqueta texto={textos.comum.brasil} tipo="brasil" /> : null}
          </View>
          <Texto variante="subtitulo" cor={cores.tintaPergaminho}>
            {pergunta.enunciado}
          </Texto>
        </Moldura>

        <View style={[estilos.cartas, largo ? estilos.cartasLargas : null]} accessibilityRole="radiogroup">
          {pergunta.alternativas.map((texto, i) => {
            const escolhida = vm.selecionada === i;
            const feedback = vm.etapa === 'feedback';
            const certa = feedback && i === pergunta.correta;
            const errada = feedback && escolhida && i !== pergunta.correta;
            const corBorda = certa ? cores.sucesso : errada ? cores.erro : escolhida ? paleta.brilho : cores.lataoEscuro;
            return (
              <Pressable
                key={i}
                accessibilityRole="radio"
                accessibilityState={{ checked: escolhida, disabled: feedback }}
                accessibilityLabel={`${NUMERAIS[i]}: ${texto}${certa ? `, ${textos.duelo.respostaCerta}` : ''}`}
                disabled={feedback}
                onPress={() => {
                  audio.tocar('selecionar');
                  vm.selecionar(i);
                }}
                style={(e) => [
                  estilos.carta,
                  largo ? estilos.cartaLarga : null,
                  { borderColor: corBorda },
                  (e as Estado).hovered && !feedback ? estilos.cartaHover : null,
                  escolhida && !feedback ? [estilos.cartaEscolhida, { shadowColor: paleta.brilho }] : null,
                  certa ? estilos.cartaCerta : null,
                  errada ? estilos.cartaErrada : null,
                  feedback && !certa && !errada ? estilos.cartaApagada : null,
                ]}
              >
                <View style={[estilos.selo, { borderColor: corBorda }]}>
                  <Text style={[estilos.seloTexto, { color: corBorda }]}>{certa ? '✓' : errada ? '✗' : NUMERAIS[i]}</Text>
                </View>
                <Text style={estilos.textoCarta}>{texto}</Text>
              </Pressable>
            );
          })}
        </View>

        {vm.dicaVisivel && vm.etapa === 'respondendo' ? (
          <Surgir>
            <Moldura tom="aviso" style={estilos.ajuda}>
              <Retrato falante={roteiro.guardiao} tamanho={56} />
              <View style={{ flex: 1, gap: 4 }}>
                <Texto variante="pequeno" cor={cores.aviso}>
                  {roteiro.ajuda}
                </Texto>
                <Texto>{pergunta.dica}</Texto>
              </View>
            </Moldura>
          </Surgir>
        ) : null}

        {vm.resultadoAtual ? (
          <Surgir>
            <Moldura tom={vm.resultadoAtual.acertou ? 'sucesso' : 'erro'} style={estilos.ajuda}>
              <Retrato falante={roteiro.guardiao} tamanho={56} />
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={[estilos.resultadoTitulo, { color: vm.resultadoAtual.acertou ? cores.sucesso : cores.erro }]}>
                  {vm.resultadoAtual.acertou ? `${textos.duelo.acerto} +${vm.resultadoAtual.pontos}` : textos.duelo.revidou}
                </Text>
                {!vm.resultadoAtual.acertou ? (
                  <Texto variante="destaque">
                    {textos.duelo.respostaCerta} {pergunta.alternativas[pergunta.correta]}
                  </Texto>
                ) : null}
                <Texto>{vm.resultadoAtual.explicacao}</Texto>
              </View>
            </Moldura>
          </Surgir>
        ) : null}

        <View style={estilos.botoesRodada}>
          {vm.etapa === 'respondendo' ? (
            <>
              <BotaoJogo
                titulo={vm.dicaVisivel ? textos.duelo.ajudaUsada : textos.duelo.ajuda(historia.nomes[roteiro.guardiao])}
                variante="secundario"
                compacto
                desabilitado={vm.dicaVisivel}
                som="selecionar"
                onPress={vm.usarDica}
              />
              <BotaoJogo titulo={textos.duelo.lancar} som={null} desabilitado={vm.selecionada === null} onPress={lancar} />
            </>
          ) : (
            <BotaoJogo titulo={vm.indice + 1 < vm.total ? textos.duelo.proximo : textos.duelo.resultado} som={null} onPress={proximo} />
          )}
        </View>
      </View>
    );

  return (
    <View style={estilos.raiz}>
      <View style={[StyleSheet.absoluteFill, estilos.cenaFundo]}>
        <CenaSvg>
          <Cena />
        </CenaSvg>
      </View>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,2,8,0.62)' }]} />
      <Particulas cor={cores.ruido} quantidade={18} semente={periodo + 40} />
      <Vinheta forca={0.9} cor="#3A0010" />
      <Animated.View style={[{ flex: 1 }, tremorTela]}>
        <View
          style={[
            estilos.palco,
            { height: height / escala, paddingTop: insets.top + espaco.sm, paddingBottom: insets.bottom + espaco.md, transform: [{ scale: escala }] },
          ]}
        >
          <View style={estilos.topo} onLayout={medir(setAlturaTopo)}>
            <BotaoPausa />
            <Text style={[estilos.tituloDuelo, { color: paleta.brilho }]}>
              {textos.comum.era(periodo)} · {vm.desafio.titulo}
            </Text>
          </View>
          <View style={estilos.conteudo}>
            {arena}
            <View style={estilos.baixo} onLayout={medir(setAlturaBaixo)}>
              {vm.etapa !== 'resumo' ? jogador : null}
              {conteudoRodada}
            </View>
          </View>
        </View>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF', opacity: opacidadeClarao }]} />
      {abertura ? (
        <View style={[StyleSheet.absoluteFill, estilos.abertura]}>
          <View style={estilos.faixaAbertura} />
          <Animated.Text
            style={[
              estilos.textoAbertura,
              abertura === 'lute' ? estilos.textoLute : null,
              { opacity: banner, transform: [{ scale: banner.interpolate({ inputRange: [0, 1], outputRange: [abertura === 'lute' ? 2.6 : 0.6, 1] }) }] },
            ]}
          >
            {abertura === 'lute' ? textos.transicao.lute : textos.transicao.prepare}
          </Animated.Text>
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#0A0208', overflow: 'hidden' },
  abertura: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(6,1,4,0.72)' },
  textoAbertura: { fontFamily: fontes.tituloPesado, fontSize: 40, color: '#FFE9EE', letterSpacing: 3, textAlign: 'center', textShadowColor: '#FF3B5C', textShadowRadius: 18, paddingHorizontal: 24 },
  textoLute: { fontSize: 78, color: '#FFFFFF', letterSpacing: 6 },
  faixaAbertura: { position: 'absolute', left: 0, right: 0, top: '50%', height: 150, marginTop: -75, backgroundColor: 'rgba(40,2,12,0.85)', borderTopWidth: 2, borderBottomWidth: 2, borderColor: cores.ruido },
  cenaFundo: { opacity: 0.5 },
  // O palco tem sempre a largura da tela; quando precisa diminuir, encolhe a partir do topo e fica centralizado.
  palco: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: espaco.lg, transformOrigin: 'top center' },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, marginBottom: espaco.md },
  tituloDuelo: { fontFamily: fontes.titulo, fontSize: 16, letterSpacing: 1, flex: 1 },
  conteudo: { flex: 1, width: '100%', maxWidth: LARGURA_MAXIMA, alignSelf: 'center', gap: espaco.md },
  arena: { flex: 1, minHeight: ARENA_MINIMA, alignItems: 'center', justifyContent: 'center', gap: espaco.sm },
  baixo: { flexShrink: 0, gap: espaco.md },
  barrasTopo: { width: '100%', maxWidth: 420 },
  ruidoLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: espaco.md },
  balaoRuido: {
    flexShrink: 1,
    maxWidth: 240,
    padding: espaco.md,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: cores.ruido,
    backgroundColor: 'rgba(30,4,12,0.92)',
  },
  falaRuido: { fontFamily: fontes.corpoForte, fontSize: 14, color: '#FF9DB0', letterSpacing: 1 },
  projetil: {
    position: 'absolute',
    bottom: -60,
    width: 26,
    height: 26,
    borderRadius: 13,
    shadowOpacity: 1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
  },
  jogador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    padding: espaco.sm,
    borderRadius: raio.md,
    backgroundColor: 'rgba(8,10,22,0.85)',
    borderWidth: 1,
    borderColor: cores.lataoEscuro,
  },
  coluna: { gap: espaco.md },
  cabecalhoPergunta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: espaco.sm },
  cartas: { gap: espaco.md },
  cartasLargas: { flexDirection: 'row', flexWrap: 'wrap' },
  carta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    minHeight: 64,
    padding: espaco.md,
    borderRadius: raio.md,
    borderWidth: 2,
    backgroundColor: 'rgba(16,14,24,0.95)',
  },
  cartaLarga: { width: '48.8%' },
  cartaHover: { backgroundColor: 'rgba(36,30,44,0.98)', transform: [{ translateY: -2 }] },
  cartaEscolhida: { backgroundColor: 'rgba(40,34,56,0.98)', shadowOpacity: 0.9, shadowRadius: 14, shadowOffset: { width: 0, height: 0 }, transform: [{ translateY: -3 }] },
  cartaCerta: { backgroundColor: 'rgba(18,52,36,0.95)' },
  cartaErrada: { backgroundColor: 'rgba(58,12,22,0.95)' },
  cartaApagada: { opacity: 0.45 },
  selo: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  seloTexto: { fontFamily: fontes.titulo, fontSize: 15 },
  textoCarta: { flex: 1, fontFamily: fontes.corpoMedio, fontSize: 16, lineHeight: 22, color: cores.texto },
  ajuda: { flexDirection: 'row', alignItems: 'flex-start', gap: espaco.md },
  resultadoTitulo: { fontFamily: fontes.titulo, fontSize: 20, letterSpacing: 1 },
  botoesRodada: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md, justifyContent: 'flex-end' },
  manchete: { fontFamily: fontes.tituloPesado, fontSize: 34, textAlign: 'center', letterSpacing: 2 },
  iaraEvolui: { alignItems: 'center' },
  botoesFinal: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md, justifyContent: 'center' },
});
