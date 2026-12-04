import { useEffect } from 'react';
import { analytics } from '../services/analytics';

export function useRegistrarVisita(tela: string): void {
  useEffect(() => {
    analytics.registrar({ tipoEvento: 'TELA_VISITADA', tela });
  }, [tela]);
}
