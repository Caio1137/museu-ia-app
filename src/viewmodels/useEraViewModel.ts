import { useEffect, useMemo } from 'react';
import { buscarEra } from '../data/conteudo';
import type { Periodo } from '../models/tipos';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { analytics } from '../services/analytics';
import { eraConcluida } from './progressoReducer';
import { useProgresso } from './ProgressoContext';

/** Quantas fichas o visitante precisa abrir antes de liberar o checkpoint da era. */
export const FICHAS_PARA_LIBERAR_CHECKPOINT = 2;

/** ViewModel da sala de uma era: conteúdo, fichas já abertas e se o checkpoint está liberado. */
export function useEraViewModel(periodo: Periodo) {
  const { estado } = useProgresso();
  const { config } = useConfiguracoes();
  const era = useMemo(() => buscarEra(periodo, config.idioma), [periodo, config.idioma]);

  useEffect(() => {
    analytics.registrar({ tipoEvento: 'ERA_ACESSADA', tela: `ERA_${periodo}_SALA`, periodo });
  }, [periodo]);

  const fichas = useMemo(
    () => era.fichas.map((ficha) => ({ ficha, aberta: estado.fichasAbertas.includes(ficha.id) })),
    [era, estado.fichasAbertas],
  );

  const abertas = fichas.filter((f) => f.aberta).length;
  const minimo = Math.min(FICHAS_PARA_LIBERAR_CHECKPOINT, fichas.length);

  return {
    era,
    fichas,
    abertas,
    minimo,
    checkpointLiberado: abertas >= minimo,
    concluida: eraConcluida(estado, periodo),
    resultado: estado.eras[periodo] ?? null,
  };
}
