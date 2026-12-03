import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BotaoJogo } from '../components/BotaoJogo';
import { EstadoCarregando, EstadoErro } from '../components/Estados';
import { IndicadorSincronizacao } from '../components/IndicadorSincronizacao';
import { Moldura } from '../components/Moldura';
import { Tela } from '../components/Tela';
import { Texto } from '../components/Texto';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { erasDo } from '../data/conteudo';
import { Personagem } from '../game/arte/Personagem';
import { Flutuar } from '../game/componentes/Animacoes';
import { useConsultaApi } from '../hooks/useConsultaApi';
import { useSincronizacao } from '../hooks/useSincronizacao';
import type { PropsTela } from '../navigation/rotas';
import { api } from '../services/api';
import { audio } from '../services/audio';
import { corDaEra, cores, espaco, fontes } from '../theme/tema';
import { pontuacaoTotal } from '../viewmodels/progressoReducer';
import { useProgresso } from '../viewmodels/ProgressoContext';

/** Certificado de conclusão, desempenho por era e confirmação do que a API registrou. */
export function CertificadoScreen({ navigation }: PropsTela<'Certificado'>) {
  const { textos, config } = useConfiguracoes();
  const { estado } = useProgresso();
  const { pendentes, ultimoEnvio } = useSincronizacao();
  const sessaoId = estado.sessaoId;
  const chave = sessaoId && pendentes === 0 ? `progresso-${sessaoId}-${ultimoEnvio ?? ''}` : null;
  const servidor = useConsultaApi(chave, () => api.progresso(sessaoId ?? ''));
  const data = estado.final ? new Date(estado.final.concluidaEm).toLocaleDateString(config.idioma === 'pt' ? 'pt-BR' : 'en-US') : '';

  useFocusEffect(
    useCallback(() => {
      audio.ambiente('final');
    }, []),
  );

  return (
    <Tela
      titulo={textos.final.certificado}
      rotuloVoltar={textos.final.menu}
      aoVoltar={() => navigation.popToTop()}
      rodape={
        <View style={estilos.botoes}>
          <BotaoJogo titulo={textos.final.creditos} variante="secundario" onPress={() => navigation.navigate('Creditos')} />
          <BotaoJogo titulo={textos.final.menu} onPress={() => navigation.popToTop()} />
        </View>
      }
    >
      <Moldura tom="pergaminho" style={estilos.certificado}>
        <Texto variante="rotulo" centralizado cor="#7A5A2A">
          {textos.titulo.museu} · {textos.titulo.eixo}
        </Texto>
        <View style={estilos.elenco}>
          <Personagem id="nico" altura={120} />
          <Flutuar amplitude={6}>
            <Personagem id="iara" altura={150} estagio={5} espelhar />
          </Flutuar>
        </View>
        <Texto variante="titulo" centralizado cor={cores.tintaPergaminho}>
          {textos.final.certificado}
        </Texto>
        <Texto centralizado cor={cores.tintaPergaminho}>
          {textos.final.certificadoTexto}
        </Texto>
        <Texto variante="destaque" centralizado cor="#7A5A2A">
          {textos.final.concluidoEm(pontuacaoTotal(estado), data)}
        </Texto>
      </Moldura>

      <Texto variante="subtitulo">{textos.final.desempenho}</Texto>
      <Moldura>
        {erasDo(config.idioma).map((era) => {
          const r = estado.eras[era.periodo];
          return (
            <View key={era.id} style={estilos.linha}>
              <Text style={[estilos.era, { color: corDaEra[era.periodo].principal }]}>{textos.comum.era(era.periodo)}</Text>
              <Text style={estilos.titulo}>{era.titulo}</Text>
              <Text style={estilos.valor}>{r ? `${r.acertos}/${r.total} · ${r.pontos}` : '-'}</Text>
            </View>
          );
        })}
      </Moldura>

      <Texto variante="subtitulo">{textos.final.servidor}</Texto>
      {chave === null ? (
        <IndicadorSincronizacao />
      ) : servidor.carregando ? (
        <EstadoCarregando />
      ) : servidor.erro ? (
        <EstadoErro mensagem={servidor.erro} aoTentarDeNovo={servidor.recarregar} />
      ) : servidor.dados ? (
        <Moldura tom="memoria">
          <Texto>{textos.final.servidorTexto(servidor.dados.erasConcluidas, servidor.dados.pontuacaoTotal, servidor.dados.jogoConcluido)}</Texto>
        </Moldura>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  certificado: { borderWidth: 3, paddingVertical: espaco.xl, gap: espaco.md, alignItems: 'center' },
  elenco: { flexDirection: 'row', alignItems: 'flex-end', gap: espaco.lg },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: espaco.sm, borderBottomWidth: 1, borderBottomColor: cores.nevoa, flexWrap: 'wrap' },
  era: { fontFamily: fontes.titulo, fontSize: 14, width: 60 },
  titulo: { flex: 1, minWidth: 160, fontFamily: fontes.corpo, fontSize: 15, color: cores.texto },
  valor: { fontFamily: fontes.corpoForte, fontSize: 15, color: cores.lataoClaro },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md, justifyContent: 'flex-end' },
});
