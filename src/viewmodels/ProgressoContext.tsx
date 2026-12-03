import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import type { Periodo } from '../models/tipos';
import { analytics } from '../services/analytics';
import { CHAVES, gravarJson, lerJson } from '../services/armazenamento';
import { apagarSessao, criarSessao, lerSessaoSalva } from '../services/sessao';
import {
  ESTADO_INICIAL,
  normalizarEstado,
  progressoReducer,
  type EstadoProgresso,
  type ResultadoEra,
} from './progressoReducer';

interface ValorProgresso {
  readonly estado: EstadoProgresso;
  readonly carregado: boolean;
  abrirFicha(fichaId: string): void;
  concluirEra(periodo: Periodo, resultado: ResultadoEra): void;
  concluirFinal(resultado: ResultadoEra): void;
  reiniciar(): Promise<void>;
}

const ContextoProgresso = createContext<ValorProgresso | null>(null);

/**
 * Estado global do jogo. Carrega o progresso salvo no aparelho, abre a sessão anônima
 * e grava cada mudança de volta. As telas leem e alteram o estado só por aqui.
 */
export function ProgressoProvider({ children }: { readonly children: ReactNode }) {
  const [estado, despachar] = useReducer(progressoReducer, ESTADO_INICIAL);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      const [salvo, sessaoSalva] = await Promise.all([lerJson<unknown>(CHAVES.progresso), lerSessaoSalva()]);
      const sessaoId = sessaoSalva ?? (await criarSessao());
      if (!ativo) {
        return;
      }
      despachar({ tipo: 'CARREGAR', estado: { ...normalizarEstado(salvo), sessaoId } });
      await analytics.iniciar(sessaoId);
      if (!sessaoSalva) {
        analytics.registrar({ tipoEvento: 'SESSAO_INICIADA', tela: 'INICIO' });
      }
      setCarregado(true);
    }
    void carregar();
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (carregado) {
      void gravarJson(CHAVES.progresso, estado);
    }
  }, [estado, carregado]);

  const abrirFicha = useCallback((fichaId: string) => despachar({ tipo: 'ABRIR_FICHA', fichaId }), []);

  const concluirEra = useCallback(
    (periodo: Periodo, resultado: ResultadoEra) => despachar({ tipo: 'CONCLUIR_ERA', periodo, resultado }),
    [],
  );

  const concluirFinal = useCallback((resultado: ResultadoEra) => despachar({ tipo: 'CONCLUIR_FINAL', resultado }), []);

  /** Apaga o progresso e começa uma sessão nova (outro visitante, por exemplo). */
  const reiniciar = useCallback(async () => {
    await apagarSessao();
    const novaSessao = await criarSessao();
    despachar({ tipo: 'REINICIAR', sessaoId: novaSessao });
    await analytics.iniciar(novaSessao);
    analytics.registrar({ tipoEvento: 'SESSAO_INICIADA', tela: 'INICIO' });
  }, []);

  const valor = useMemo<ValorProgresso>(
    () => ({ estado, carregado, abrirFicha, concluirEra, concluirFinal, reiniciar }),
    [estado, carregado, abrirFicha, concluirEra, concluirFinal, reiniciar],
  );

  return <ContextoProgresso.Provider value={valor}>{children}</ContextoProgresso.Provider>;
}

export function useProgresso(): ValorProgresso {
  const valor = useContext(ContextoProgresso);
  if (!valor) {
    throw new Error('useProgresso precisa estar dentro de <ProgressoProvider>');
  }
  return valor;
}
