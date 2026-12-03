import { useCallback, useEffect, useRef, useState } from 'react';

export interface EstadoConsulta<T> {
  readonly dados: T | null;
  readonly carregando: boolean;
  readonly erro: string | null;
  recarregar(): void;
}

interface Resposta<T> {
  readonly id: string;
  readonly dados: T | null;
  readonly erro: string | null;
}

/**
 * Busca dados da API com estados de carregamento e erro.
 * `chave` identifica a consulta: quando muda, busca de novo; quando é null, não busca.
 * Enquanto recarrega, mantém os dados anteriores na tela.
 */
export function useConsultaApi<T>(chave: string | null, buscar: () => Promise<T>): EstadoConsulta<T> {
  const [tentativa, setTentativa] = useState(0);
  const [resposta, setResposta] = useState<Resposta<T> | null>(null);
  const buscarAtual = useRef(buscar);

  useEffect(() => {
    buscarAtual.current = buscar;
  });

  const id = chave === null ? null : `${chave}#${tentativa}`;

  useEffect(() => {
    if (id === null) {
      return;
    }
    let ativo = true;
    buscarAtual
      .current()
      .then((dados) => {
        if (ativo) {
          setResposta({ id, dados, erro: null });
        }
      })
      .catch((e: unknown) => {
        if (ativo) {
          setResposta({ id, dados: null, erro: e instanceof Error ? e.message : 'Erro inesperado' });
        }
      });
    return () => {
      ativo = false;
    };
  }, [id]);

  const recarregar = useCallback(() => setTentativa((t) => t + 1), []);
  const respostaAtual = resposta !== null && resposta.id === id;

  return {
    dados: resposta?.dados ?? null,
    carregando: id !== null && !respostaAtual,
    erro: respostaAtual ? resposta.erro : null,
    recarregar,
  };
}
