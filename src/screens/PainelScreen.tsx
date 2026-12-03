import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BotaoJogo } from '../components/BotaoJogo';
import { EstadoCarregando, EstadoErro } from '../components/Estados';
import { Grade } from '../components/Grade';
import { Moldura } from '../components/Moldura';
import { Tela } from '../components/Tela';
import { Texto } from '../components/Texto';
import { API_URL } from '../config/ambiente';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { useConsultaApi } from '../hooks/useConsultaApi';
import { useRegistrarVisita } from '../hooks/useRegistrarVisita';
import type { Textos } from '../i18n/textos';
import type { PropsTela } from '../navigation/rotas';
import { api, type InteracaoApi, type ResumoApi } from '../services/api';
import { cores, espaco, fontes } from '../theme/tema';

/**
 * Painel de demonstração: lê da API o que foi gravado no banco.
 * Serve para a apresentação (mostrar as interações registradas) e é o embrião do painel do professor.
 */
export function PainelScreen({ navigation }: PropsTela<'Painel'>) {
  useRegistrarVisita('PAINEL');
  const { textos, config } = useConfiguracoes();
  const [atualizacao, setAtualizacao] = useState(0);
  const resumo = useConsultaApi(`resumo-${atualizacao}`, api.resumo);
  const recentes = useConsultaApi(`recentes-${atualizacao}`, () => api.interacoesRecentes(15));
  const t = textos.painel;

  return (
    <Tela
      titulo={t.titulo}
      rotuloVoltar={textos.comum.voltar}
      aoVoltar={() => navigation.goBack()}
      rodape={<BotaoJogo titulo={t.atualizar} larguraTotal onPress={() => setAtualizacao((n) => n + 1)} />}
    >
      <Texto>{t.descricao(API_URL)}</Texto>

      {resumo.carregando && !resumo.dados ? <EstadoCarregando mensagem={t.buscando} /> : null}
      {resumo.erro ? <EstadoErro mensagem={resumo.erro} aoTentarDeNovo={resumo.recarregar} /> : null}
      {resumo.dados ? <Indicadores resumo={resumo.dados} t={t} /> : null}

      <Texto variante="subtitulo">{t.ultimas}</Texto>
      {recentes.carregando && !recentes.dados ? <EstadoCarregando mensagem={t.buscando} /> : null}
      {recentes.erro ? <EstadoErro mensagem={recentes.erro} aoTentarDeNovo={recentes.recarregar} /> : null}
      {recentes.dados ? <ListaInteracoes itens={recentes.dados} t={t} local={config.idioma === 'pt' ? 'pt-BR' : 'en-US'} /> : null}
    </Tela>
  );
}

function Indicadores({ resumo, t }: { readonly resumo: ResumoApi; readonly t: Textos['painel'] }) {
  return (
    <>
      <Grade maxColunas={2}>
        <Numero valor={resumo.totalSessoes} rotulo={t.sessoes} />
        <Numero valor={resumo.totalInteracoes} rotulo={t.interacoes} />
      </Grade>

      <Texto variante="subtitulo">{t.porEra}</Texto>
      <Moldura>
        <Linha celulas={[t.colunaEra, t.colunaAcessos, t.colunaRespostas, t.colunaAcerto]} cabecalho />
        {resumo.periodos.map((p) => (
          <Linha key={p.periodo} celulas={[`${t.colunaEra} ${p.periodo}`, String(p.acessos), String(p.respostas), `${p.taxaAcerto}%`]} />
        ))}
      </Moldura>

      {resumo.desafios.length > 0 ? (
        <>
          <Texto variante="subtitulo">{t.porDesafio}</Texto>
          <Moldura>
            <Linha celulas={[t.colunaDesafio, t.colunaRespostas, t.colunaAcerto]} cabecalho />
            {resumo.desafios.map((d) => (
              <Linha key={d.desafioId} celulas={[d.desafioId, String(d.respostas), `${d.taxaAcerto}%`]} />
            ))}
          </Moldura>
        </>
      ) : null}
    </>
  );
}

function Numero({ valor, rotulo }: { readonly valor: number; readonly rotulo: string }) {
  return (
    <Moldura>
      <Text style={estilos.numero}>{valor}</Text>
      <Texto variante="pequeno">{rotulo}</Texto>
    </Moldura>
  );
}

function Linha({ celulas, cabecalho }: { readonly celulas: readonly string[]; readonly cabecalho?: boolean }) {
  return (
    <View style={[estilos.linha, cabecalho ? estilos.linhaCabecalho : null]}>
      {celulas.map((c, i) => (
        <Text key={i} style={[estilos.celula, i === 0 ? estilos.primeiraCelula : null, cabecalho ? estilos.textoCabecalho : null]}>
          {c}
        </Text>
      ))}
    </View>
  );
}

function ListaInteracoes({ itens, t, local }: { readonly itens: readonly InteracaoApi[]; readonly t: Textos['painel']; readonly local: string }) {
  if (itens.length === 0) {
    return <Texto variante="pequeno">{t.nenhuma}</Texto>;
  }
  return (
    <Moldura>
      {itens.map((i) => (
        <View key={i.id} style={estilos.interacao}>
          <Text style={estilos.interacaoTipo}>{i.tipoEvento}</Text>
          <Text style={estilos.interacaoDetalhe}>
            {i.tela}
            {i.periodo ? ` · era ${i.periodo}` : ''}
            {i.correta === null ? '' : i.correta ? ` · ${t.acertou}` : ` · ${t.errou}`}
          </Text>
          <Text style={estilos.interacaoHora}>
            {new Date(i.ocorridoEm).toLocaleTimeString(local)} · {t.sessao} {i.sessaoId.slice(0, 8)}
          </Text>
        </View>
      ))}
    </Moldura>
  );
}

const estilos = StyleSheet.create({
  numero: { fontFamily: fontes.tituloPesado, fontSize: 38, color: cores.memoria },
  linha: { flexDirection: 'row', paddingVertical: espaco.sm, borderBottomWidth: 1, borderBottomColor: cores.nevoa },
  linhaCabecalho: { borderBottomColor: cores.latao, borderBottomWidth: 2 },
  celula: { flex: 1, fontFamily: fontes.corpo, fontSize: 14, color: cores.texto, textAlign: 'right' },
  primeiraCelula: { flex: 1.6, textAlign: 'left' },
  textoCabecalho: { fontFamily: fontes.corpoForte, color: cores.lataoClaro },
  interacao: { paddingVertical: espaco.sm, borderBottomWidth: 1, borderBottomColor: cores.nevoa, gap: 2 },
  interacaoTipo: { fontFamily: fontes.corpoForte, fontSize: 14, color: cores.memoria },
  interacaoDetalhe: { fontFamily: fontes.corpo, fontSize: 14, color: cores.texto },
  interacaoHora: { fontFamily: fontes.corpo, fontSize: 13, color: cores.textoSuave },
});
