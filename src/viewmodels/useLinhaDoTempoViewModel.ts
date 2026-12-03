import { useEffect, useMemo, useRef, useState } from 'react';
import { criarDesafioFinal } from '../data/conteudo';
import type { ItemLinhaDoTempo, Resultado } from '../models/tipos';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { analytics } from '../services/analytics';
import { moverItem, sementeDeTexto } from '../utils/listas';
import { finalDesbloqueado, pontuacaoTotal } from './progressoReducer';
import { useProgresso } from './ProgressoContext';

/** ViewModel do desafio final: ordenar as cartas da linha do tempo. */
export function useLinhaDoTempoViewModel() {
  const { estado, concluirFinal } = useProgresso();
  const { config } = useConfiguracoes();
  const desafio = useMemo(() => criarDesafioFinal(config.idioma), [config.idioma]);
  const tela = desafio.telaAnalytics();
  const desbloqueado = finalDesbloqueado(estado);

  const [cartas, setCartas] = useState<readonly ItemLinhaDoTempo[]>(() =>
    desafio.cartasEmbaralhadas(sementeDeTexto(estado.sessaoId ?? 'museu-ia')),
  );
  const [resultado, setResultado] = useState<Resultado | null>(null);
  /** Momento em que o desafio começou, para medir a duração (registrado num efeito, fora da renderização). */
  const inicio = useRef(0);

  useEffect(() => {
    if (desbloqueado) {
      inicio.current = Date.now();
      analytics.registrar({ tipoEvento: 'DESAFIO_INICIADO', tela, desafioId: desafio.id });
    }
  }, [desbloqueado, desafio, tela]);

  function mover(indice: number, direcao: -1 | 1) {
    if (!resultado) {
      setCartas((atuais) => moverItem(atuais, indice, indice + direcao));
    }
  }

  function confirmar() {
    if (resultado) {
      return;
    }
    const ids = cartas.map((c) => c.id);
    const avaliado = desafio.avaliar(ids, 0);
    analytics.registrar({
      tipoEvento: 'RESPOSTA_ENVIADA',
      tela,
      desafioId: desafio.id,
      resposta: ids.join(','),
      correta: avaliado.acertou,
      pontuacao: avaliado.pontos,
      duracaoMs: Date.now() - inicio.current,
    });
    analytics.registrar({
      tipoEvento: 'DESAFIO_CONCLUIDO',
      tela,
      desafioId: desafio.id,
      resposta: `${avaliado.acertos}/${avaliado.total}`,
      pontuacao: avaliado.pontos,
    });
    analytics.registrar({
      tipoEvento: 'JOGO_CONCLUIDO',
      tela: 'FINAL',
      pontuacao: pontuacaoTotal(estado) + avaliado.pontos,
    });
    concluirFinal({
      acertos: avaliado.acertos,
      total: avaliado.total,
      pontos: avaliado.pontos,
      concluidaEm: new Date().toISOString(),
    });
    setResultado(avaliado);
  }

  function tentarDeNovo() {
    setResultado(null);
    setCartas(desafio.cartasEmbaralhadas(Date.now()));
    inicio.current = Date.now();
    analytics.registrar({ tipoEvento: 'DESAFIO_INICIADO', tela, desafioId: desafio.id });
  }

  return {
    desafio,
    desbloqueado,
    cartas,
    resultado,
    ordemCorreta: desafio.ordemCorreta(),
    mover,
    confirmar,
    tentarDeNovo,
  };
}
