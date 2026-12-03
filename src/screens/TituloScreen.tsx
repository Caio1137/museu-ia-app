import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoJogo } from '../components/BotaoJogo';
import { Encaixar } from '../components/Encaixar';
import { Moldura } from '../components/Moldura';
import { Texto } from '../components/Texto';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { CenaMuseu } from '../game/arte/CenasHistoria';
import { Personagem } from '../game/arte/Personagem';
import { Flutuar, Pulsar, Surgir, useClarao } from '../game/componentes/Animacoes';
import { useMenuSistema } from '../game/componentes/MenuSistema';
import { useTransicao } from '../game/componentes/Transicao';
import { CenaSvg, Vinheta } from '../game/componentes/Palco';
import { Particulas } from '../game/componentes/Particulas';
import type { PropsTela } from '../navigation/rotas';
import { audio } from '../services/audio';
import { cores, espaco } from '../theme/tema';
import { erasConcluidas } from '../viewmodels/progressoReducer';
import { useProgresso } from '../viewmodels/ProgressoContext';

export function TituloScreen({ navigation }: PropsTela<'Titulo'>) {
  const { textos, config } = useConfiguracoes();
  const { estado, reiniciar } = useProgresso();
  const { abrirConfiguracoes } = useMenuSistema();
  const transicao = useTransicao();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [iniciado, setIniciado] = useState(() => audio.estaLiberado());
  const [confirmarNovo, setConfirmarNovo] = useState(false);
  const { opacidadeClarao, piscar } = useClarao();
  const temProgresso = erasConcluidas(estado) > 0 || estado.fichasAbertas.length > 0 || estado.final !== null;
  const largo = width >= 760;

  useFocusEffect(
    useCallback(() => {
      audio.ambiente('titulo');
    }, []),
  );

  useEffect(() => {
    if (config.reduzirAnimacoes) return;
    const id = setInterval(() => piscar(0.4), 6500);
    return () => clearInterval(id);
  }, [piscar, config.reduzirAnimacoes]);

  const comecar = useCallback(() => {
    audio.liberar();
    audio.ambiente('titulo');
    audio.tocar('abrir');
    piscar(0.6);
    setIniciado(true);
  }, [piscar]);

  useEffect(() => {
    if (iniciado || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const tecla = () => comecar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [iniciado, comecar]);

  async function novoJogo() {
    if (temProgresso && !confirmarNovo) {
      setConfirmarNovo(true);
      return;
    }
    if (temProgresso) await reiniciar();
    setConfirmarNovo(false);
    transicao.executar('suave', () => navigation.navigate('Historia', { parte: 'prologo' }));
  }

  return (
    <View style={estilos.raiz}>
      <CenaSvg>
        <CenaMuseu letreiro={false} />
      </CenaSvg>
      <Particulas cor="#9FC3FF" quantidade={20} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#E9F0FF', opacity: opacidadeClarao }]} />
      <Vinheta forca={0.85} />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(5,7,15,0)', 'rgba(5,7,15,0.55)', 'rgba(5,7,15,0.96)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Sem rolagem: em telas baixas, o conjunto inteiro diminui até caber. */}
      <Encaixar>
        <View style={[estilos.conteudo, { paddingTop: insets.top + espaco.xl, paddingBottom: insets.bottom + espaco.xl }]}>
          <Surgir>
            <Texto variante="rotulo" centralizado>
              {textos.titulo.museu} · {textos.titulo.eixo}
            </Texto>
          </Surgir>

          <View style={[estilos.logo, largo ? estilos.logoLargo : null]}>
            <Flutuar amplitude={10} duracao={3600}>
              <Personagem id="iara" altura={largo ? 220 : 150} estagio={erasConcluidas(estado)} vivo />
            </Flutuar>
            <Surgir atraso={200} style={estilos.logoTextos}>
              <Texto variante="logo" style={largo ? estilos.logoGrande : null} centralizado={!largo}>
                <Text style={{ color: cores.memoria }}>{textos.titulo.nome.slice(0, 2)}</Text>
                {textos.titulo.nome.slice(2)}
              </Texto>
              <Texto variante="subtitulo" centralizado={!largo} style={estilos.subtitulo}>
                {textos.titulo.subtitulo}
              </Texto>
            </Surgir>
          </View>

          {!iniciado ? (
            <Pulsar escala={1.04} style={estilos.toque}>
              <Pressable accessibilityRole="button" onPress={comecar} style={estilos.toqueArea}>
                <Texto variante="destaque" centralizado cor={cores.lataoClaro}>
                  {textos.titulo.toqueParaComecar}
                </Texto>
              </Pressable>
            </Pulsar>
          ) : (
            <Surgir style={estilos.menu}>
              {temProgresso ? <BotaoJogo titulo={textos.titulo.continuar} larguraTotal som={null} onPress={() => transicao.executar('portal', () => navigation.navigate('Mapa'), { titulo: textos.mapa.titulo, rotulo: textos.titulo.museu })} /> : null}
              <BotaoJogo titulo={textos.titulo.novoJogo} variante={temProgresso ? 'secundario' : 'principal'} larguraTotal onPress={() => void novoJogo()} />
              {confirmarNovo ? (
                <Moldura tom="aviso">
                  <Texto>{textos.titulo.confirmarNovo}</Texto>
                  <View style={estilos.linhaBotoes}>
                    <BotaoJogo titulo={textos.comum.sim} compacto onPress={() => void novoJogo()} />
                    <BotaoJogo titulo={textos.comum.cancelar} variante="secundario" compacto onPress={() => setConfirmarNovo(false)} />
                  </View>
                </Moldura>
              ) : null}
              <BotaoJogo titulo={textos.titulo.arquivo} variante="secundario" larguraTotal onPress={() => navigation.navigate('Arquivo')} />
              <BotaoJogo titulo={textos.titulo.configuracoes} variante="secundario" larguraTotal onPress={abrirConfiguracoes} />
              <BotaoJogo titulo={textos.titulo.creditos} variante="secundario" larguraTotal onPress={() => navigation.navigate('Creditos')} />
              <BotaoJogo titulo={textos.titulo.painel} variante="texto" compacto onPress={() => navigation.navigate('Painel')} />
              <Texto variante="pequeno" centralizado style={estilos.privacidade}>
                {textos.titulo.privacidade}
              </Texto>
            </Surgir>
          )}
        </View>
      </Encaixar>

      {!iniciado ? <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={comecar} /> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.noite },
  conteudo: { alignItems: 'center', justifyContent: 'center', gap: espaco.xl, paddingHorizontal: espaco.lg },
  logo: { alignItems: 'center', gap: espaco.sm },
  logoLargo: { flexDirection: 'row', gap: espaco.xl },
  logoTextos: { gap: espaco.xs },
  logoGrande: { fontSize: 96, lineHeight: 104 },
  subtitulo: { letterSpacing: 3 },
  toque: { marginTop: espaco.xl },
  toqueArea: { paddingVertical: espaco.lg, paddingHorizontal: espaco.xl },
  menu: { width: '100%', maxWidth: 360, gap: espaco.md, alignItems: 'center' },
  linhaBotoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md },
  privacidade: { maxWidth: 340, marginTop: espaco.sm },
});
