import { useEffect, useMemo, useRef, useState } from 'react';
import { buscarEra } from '../data/conteudo';
import type { Periodo, Resultado } from '../models/tipos';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { analytics } from '../services/analytics';
import { resumirResultados } from '../utils/pontuacao';
import { useProgresso } from './ProgressoContext';

export type EtapaQuiz = 'respondendo' | 'feedback' | 'resumo';

/** ViewModel do checkpoint de uma era: controla pergunta atual, dica, resposta, feedback e resumo. */
export function useQuizViewModel(periodo: Periodo) {
  const { concluirEra } = useProgresso();
  const { config } = useConfiguracoes();
  const era = useMemo(() => buscarEra(periodo, config.idioma), [periodo, config.idioma]);
  const desafio = useMemo(() => era.criarDesafio(), [era]);
  const tela = desafio.telaAnalytics();

  const [indice, setIndice] = useState(0);
  const [selecionada, setSelecionada] = useState<number | null>(null);
  const [dicaVisivel, setDicaVisivel] = useState(false);
  const [resultadoAtual, setResultadoAtual] = useState<Resultado | null>(null);
  const [resultados, setResultados] = useState<readonly Resultado[]>([]);
  const [etapa, setEtapa] = useState<EtapaQuiz>('respondendo');
  /** Momento em que a pergunta atual apareceu, para medir o tempo de resposta. */
  const inicioDaPergunta = useRef(0);

  const pergunta = desafio.pergunta(indice);

  useEffect(() => {
    analytics.registrar({ tipoEvento: 'DESAFIO_INICIADO', tela, periodo, desafioId: desafio.id });
  }, [desafio, periodo, tela]);

  useEffect(() => {
    inicioDaPergunta.current = Date.now();
  }, [indice]);

  function selecionar(alternativa: number) {
    if (etapa === 'respondendo') {
      setSelecionada(alternativa);
    }
  }

  function usarDica() {
    if (etapa !== 'respondendo' || dicaVisivel) {
      return;
    }
    setDicaVisivel(true);
    analytics.registrar({ tipoEvento: 'DICA_USADA', tela, periodo, desafioId: desafio.id, conteudoId: pergunta.id });
  }

  /** Avalia a alternativa escolhida e devolve o resultado (ou null se não havia o que confirmar). */
  function confirmar(): Resultado | null {
    if (etapa !== 'respondendo' || selecionada === null) {
      return null;
    }
    const resultado = desafio.avaliar({ perguntaId: pergunta.id, alternativa: selecionada }, dicaVisivel ? 1 : 0);
    analytics.registrar({
      tipoEvento: 'RESPOSTA_ENVIADA',
      tela,
      periodo,
      desafioId: desafio.id,
      conteudoId: pergunta.id,
      resposta: String(selecionada),
      correta: resultado.acertou,
      pontuacao: resultado.pontos,
      duracaoMs: Date.now() - inicioDaPergunta.current,
    });
    setResultadoAtual(resultado);
    setResultados((anteriores) => [...anteriores, resultado]);
    setEtapa('feedback');
    return resultado;
  }

  function avancar() {
    if (etapa !== 'feedback') {
      return;
    }
    if (indice + 1 < desafio.totalItens) {
      setIndice(indice + 1);
      setSelecionada(null);
      setDicaVisivel(false);
      setResultadoAtual(null);
      setEtapa('respondendo');
      return;
    }
    const resumo = resumirResultados(resultados);
    analytics.registrar({
      tipoEvento: 'DESAFIO_CONCLUIDO',
      tela,
      periodo,
      desafioId: desafio.id,
      resposta: `${resumo.acertos}/${resumo.total}`,
      pontuacao: resumo.pontos,
    });
    concluirEra(periodo, { ...resumo, concluidaEm: new Date().toISOString() });
    setEtapa('resumo');
  }

  return {
    era,
    desafio,
    pergunta,
    indice,
    total: desafio.totalItens,
    selecionada,
    dicaVisivel,
    resultadoAtual,
    etapa,
    resumo: resumirResultados(resultados),
    selecionar,
    usarDica,
    confirmar,
    avancar,
  };
}
