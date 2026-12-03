import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { BotaoJogo } from '../../components/BotaoJogo';
import { Moldura } from '../../components/Moldura';
import { Texto } from '../../components/Texto';
import { useConfiguracoes, type Configuracoes } from '../../configuracoes/ConfiguracoesContext';
import { irPara, irParaMapa, irParaTitulo } from '../../navigation/navegacao';
import { analytics } from '../../services/analytics';
import { audio } from '../../services/audio';
import { ALVO_TOQUE_MINIMO, cores, espaco, fontes, raio } from '../../theme/tema';
import { useProgresso } from '../../viewmodels/ProgressoContext';

interface ValorMenu {
  abrirPausa(): void;
  abrirConfiguracoes(): void;
}

const Contexto = createContext<ValorMenu | null>(null);

type Aberto = 'nenhum' | 'pausa' | 'configuracoes';

/** Menus que podem abrir de qualquer tela: pausa e configurações. */
export function MenuSistemaProvider({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState<Aberto>('nenhum');
  const [voltarParaPausa, setVoltarParaPausa] = useState(false);

  const abrirPausa = useCallback(() => {
    audio.tocar('selecionar');
    setAberto('pausa');
  }, []);
  const abrirConfiguracoes = useCallback(() => {
    analytics.registrar({ tipoEvento: 'TELA_VISITADA', tela: 'CONFIGURACOES' });
    setVoltarParaPausa(false);
    setAberto('configuracoes');
  }, []);

  const valor = useMemo(() => ({ abrirPausa, abrirConfiguracoes }), [abrirPausa, abrirConfiguracoes]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      <Modal transparent animationType="fade" visible={aberto !== 'nenhum'} onRequestClose={() => setAberto('nenhum')}>
        <View style={estilos.veu}>
          {aberto === 'pausa' ? (
            <MenuPausa
              aoFechar={() => setAberto('nenhum')}
              aoConfigurar={() => {
                analytics.registrar({ tipoEvento: 'TELA_VISITADA', tela: 'CONFIGURACOES' });
                setVoltarParaPausa(true);
                setAberto('configuracoes');
              }}
            />
          ) : null}
          {aberto === 'configuracoes' ? <PainelConfiguracoes aoFechar={() => setAberto(voltarParaPausa ? 'pausa' : 'nenhum')} /> : null}
        </View>
      </Modal>
    </Contexto.Provider>
  );
}

export function useMenuSistema(): ValorMenu {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useMenuSistema precisa estar dentro de <MenuSistemaProvider>');
  return valor;
}

function MenuPausa({ aoFechar, aoConfigurar }: { aoFechar: () => void; aoConfigurar: () => void }) {
  const { textos } = useConfiguracoes();
  const [vista, setVista] = useState<'menu' | 'comoJogar'>('menu');
  if (vista === 'comoJogar') {
    return (
      <Moldura style={estilos.janelaComoJogar}>
        <ScrollView contentContainerStyle={estilos.colunaPausa} showsVerticalScrollIndicator={false}>
          <Texto variante="titulo" centralizado>
            {textos.pausa.comoJogar}
          </Texto>
          <View style={estilos.dicas}>
            {textos.comoJogar.map((dica, i) => (
              <View key={i} style={estilos.dica}>
                <Text style={estilos.numeroDica}>{i + 1}</Text>
                <Texto variante="pequeno" style={estilos.textoDica} cor={cores.texto}>
                  {dica}
                </Texto>
              </View>
            ))}
          </View>
          <BotaoJogo titulo={textos.comum.voltar} variante="secundario" larguraTotal onPress={() => setVista('menu')} />
        </ScrollView>
      </Moldura>
    );
  }
  return (
    <Moldura style={estilos.janela}>
      <ScrollView contentContainerStyle={estilos.colunaPausa} showsVerticalScrollIndicator={false}>
        <Texto variante="titulo" centralizado>
          {textos.pausa.titulo}
        </Texto>
        <BotaoJogo titulo={textos.pausa.retomar} larguraTotal onPress={aoFechar} />
        <BotaoJogo titulo={textos.pausa.comoJogar} variante="secundario" larguraTotal onPress={() => setVista('comoJogar')} />
        <BotaoJogo titulo={textos.pausa.arquivo} variante="secundario" larguraTotal onPress={() => { aoFechar(); irPara('Arquivo'); }} />
        <BotaoJogo titulo={textos.pausa.configuracoes} variante="secundario" larguraTotal onPress={aoConfigurar} />
        <BotaoJogo titulo={textos.pausa.mapa} variante="secundario" larguraTotal onPress={() => { aoFechar(); irParaMapa(); }} />
        <BotaoJogo titulo={textos.pausa.menu} variante="secundario" larguraTotal onPress={() => { aoFechar(); irParaTitulo(); }} />
      </ScrollView>
    </Moldura>
  );
}

function Alternador({ rotulo, dica, valor, aoMudar }: { rotulo: string; dica?: string; valor: boolean; aoMudar: (v: boolean) => void }) {
  const { textos } = useConfiguracoes();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: valor }}
      accessibilityLabel={rotulo}
      accessibilityHint={dica}
      onPress={() => {
        audio.tocar('selecionar');
        aoMudar(!valor);
      }}
      style={estilos.linhaOpcao}
    >
      <View style={estilos.textoOpcao}>
        <Texto variante="destaque">{rotulo}</Texto>
        {dica ? <Texto variante="pequeno">{dica}</Texto> : null}
      </View>
      <View style={estilos.alternadorArea}>
        <Text style={[estilos.estadoTexto, { color: valor ? cores.memoria : cores.textoSuave }]}>
          {valor ? textos.config.ligado : textos.config.desligado}
        </Text>
        <View style={[estilos.trilho, valor ? estilos.trilhoLigado : null]}>
          <View style={[estilos.botaoTrilho, valor ? estilos.botaoLigado : null]} />
        </View>
      </View>
    </Pressable>
  );
}

function Seletor<T extends string>({ rotulo, opcoes, valor, aoMudar }: { rotulo: string; opcoes: readonly { valor: T; texto: string }[]; valor: T; aoMudar: (v: T) => void }) {
  return (
    <View style={estilos.blocoSeletor}>
      <Texto variante="destaque">{rotulo}</Texto>
      <View style={estilos.opcoes} accessibilityRole="radiogroup">
        {opcoes.map((o) => {
          const ativo = o.valor === valor;
          return (
            <Pressable
              key={o.valor}
              accessibilityRole="radio"
              accessibilityState={{ checked: ativo }}
              onPress={() => {
                audio.tocar('selecionar');
                aoMudar(o.valor);
              }}
              style={[estilos.opcao, ativo ? estilos.opcaoAtiva : null]}
            >
              <Text style={[estilos.opcaoTexto, ativo ? estilos.opcaoTextoAtivo : null]}>{o.texto}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function PainelConfiguracoes({ aoFechar }: { aoFechar: () => void }) {
  const { config, alterar, textos } = useConfiguracoes();
  const { reiniciar } = useProgresso();
  const { width } = useWindowDimensions();
  const [confirmando, setConfirmando] = useState(false);
  const t = textos.config;
  const largo = width >= 760;
  const alt = <K extends keyof Configuracoes>(chave: K) => (v: Configuracoes[K]) => alterar(chave, v);

  const grupoTexto = (
    <View style={estilos.grupo}>
      <Text style={estilos.tituloGrupo}>{t.grupos.texto}</Text>
      <Seletor
        rotulo={t.idioma}
        valor={config.idioma}
        aoMudar={alt('idioma')}
        opcoes={[
          { valor: 'pt', texto: t.portugues },
          { valor: 'en', texto: t.ingles },
        ]}
      />
      <Alternador rotulo={t.legendas} dica={t.legendasDica} valor={config.legendas} aoMudar={alt('legendas')} />
      <Seletor
        rotulo={t.velocidade}
        valor={config.velocidadeTexto}
        aoMudar={alt('velocidadeTexto')}
        opcoes={(['lenta', 'normal', 'rapida', 'instantanea'] as const).map((v) => ({ valor: v, texto: t.velocidades[v] }))}
      />
      <Seletor
        rotulo={t.tamanhoTexto}
        valor={config.tamanhoTexto}
        aoMudar={alt('tamanhoTexto')}
        opcoes={(['normal', 'grande'] as const).map((v) => ({ valor: v, texto: t.tamanhos[v] }))}
      />
    </View>
  );

  const grupoSom = (
    <View style={estilos.grupo}>
      <Text style={estilos.tituloGrupo}>{t.grupos.som}</Text>
      <Alternador rotulo={t.narracao} dica={t.narracaoDica} valor={config.narracao} aoMudar={alt('narracao')} />
      <Alternador rotulo={t.musica} valor={config.musica} aoMudar={alt('musica')} />
      <Alternador rotulo={t.efeitos} valor={config.efeitos} aoMudar={alt('efeitos')} />
      <Text style={estilos.tituloGrupo}>{t.grupos.acessibilidade}</Text>
      <Alternador rotulo={t.reduzirAnimacoes} dica={t.reduzirDica} valor={config.reduzirAnimacoes} aoMudar={alt('reduzirAnimacoes')} />
      <Text style={estilos.tituloGrupo}>{t.grupos.progresso}</Text>
      {confirmando ? (
        <Moldura tom="erro">
          <Texto>{t.apagarConfirma}</Texto>
          <View style={estilos.linhaBotoes}>
            <BotaoJogo
              titulo={textos.comum.sim}
              variante="perigo"
              compacto
              onPress={() => {
                setConfirmando(false);
                void reiniciar();
                aoFechar();
                irParaTitulo();
              }}
            />
            <BotaoJogo titulo={textos.comum.cancelar} variante="secundario" compacto onPress={() => setConfirmando(false)} />
          </View>
        </Moldura>
      ) : (
        <BotaoJogo titulo={t.apagarProgresso} variante="perigo" compacto onPress={() => setConfirmando(true)} />
      )}
    </View>
  );

  return (
    <Moldura style={[estilos.janelaConfig, largo ? estilos.janelaConfigLarga : null]}>
      <Texto variante="titulo" centralizado>
        {t.titulo}
      </Texto>
      <ScrollView contentContainerStyle={[estilos.colunaConfig, largo ? estilos.duasColunas : null]} showsVerticalScrollIndicator={false}>
        {grupoTexto}
        {largo ? <View style={estilos.divisoria} /> : null}
        {grupoSom}
      </ScrollView>
      <BotaoJogo titulo={textos.comum.fechar} larguraTotal onPress={aoFechar} />
    </Moldura>
  );
}

const estilos = StyleSheet.create({
  veu: { flex: 1, backgroundColor: cores.veu, alignItems: 'center', justifyContent: 'center', padding: espaco.lg },
  janela: { width: '100%', maxWidth: 440, maxHeight: '92%' },
  janelaComoJogar: { width: '100%', maxWidth: 560, maxHeight: '94%' },
  janelaConfig: { width: '100%', maxWidth: 560, maxHeight: '94%', gap: espaco.md },
  janelaConfigLarga: { maxWidth: 940 },
  duasColunas: { flexDirection: 'row', alignItems: 'flex-start', gap: espaco.xl },
  divisoria: { width: 1, alignSelf: 'stretch', backgroundColor: cores.linha },
  grupo: { flex: 1, gap: espaco.md },
  tituloGrupo: { fontFamily: fontes.corpoForte, fontSize: 12, letterSpacing: 2, color: cores.latao, textTransform: 'uppercase', marginTop: espaco.xs },
  colunaPausa: { gap: espaco.md, paddingVertical: espaco.sm },
  colunaConfig: { gap: espaco.lg, paddingVertical: espaco.sm },
  dicas: { gap: espaco.sm, paddingHorizontal: espaco.xs },
  dica: { flexDirection: 'row', gap: espaco.sm, alignItems: 'flex-start' },
  numeroDica: { fontFamily: fontes.titulo, color: cores.latao, fontSize: 15, width: 18 },
  textoDica: { flex: 1 },
  linhaOpcao: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, minHeight: ALVO_TOQUE_MINIMO },
  textoOpcao: { flex: 1, gap: 2 },
  alternadorArea: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  estadoTexto: { fontFamily: fontes.corpoForte, fontSize: 13, minWidth: 64, textAlign: 'right' },
  trilho: { width: 52, height: 28, borderRadius: 14, backgroundColor: cores.nevoa, borderWidth: 1.5, borderColor: cores.linha, padding: 3 },
  trilhoLigado: { backgroundColor: 'rgba(92, 242, 232, 0.25)', borderColor: cores.memoria },
  botaoTrilho: { width: 20, height: 20, borderRadius: 10, backgroundColor: cores.textoSuave },
  botaoLigado: { backgroundColor: cores.memoria, transform: [{ translateX: 24 }] },
  blocoSeletor: { gap: espaco.sm },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm },
  opcao: {
    minHeight: 42,
    paddingHorizontal: espaco.lg,
    justifyContent: 'center',
    borderRadius: raio.sm,
    borderWidth: 1.5,
    borderColor: cores.linha,
    backgroundColor: 'rgba(20,26,46,0.8)',
  },
  opcaoAtiva: { borderColor: cores.lataoClaro, backgroundColor: '#3A2C18' },
  opcaoTexto: { fontFamily: fontes.corpoMedio, fontSize: 15, color: cores.textoSuave },
  opcaoTextoAtivo: { color: cores.lataoClaro },
  separador: { height: 1, backgroundColor: cores.linha, marginVertical: espaco.xs },
  linhaBotoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md },
});
