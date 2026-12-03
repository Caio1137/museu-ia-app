import { useEffect } from 'react';
import { analytics } from '../services/analytics';

/** Registra a visita a uma tela de apoio (tutorial, fontes, painel) uma vez, ao abrir. */
export function useRegistrarVisita(tela: string): void {
  useEffect(() => {
    analytics.registrar({ tipoEvento: 'TELA_VISITADA', tela });
  }, [tela]);
}
