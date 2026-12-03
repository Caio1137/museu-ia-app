import { useSyncExternalStore } from 'react';
import { analytics, type StatusSincronizacao } from '../services/analytics';

/** Estado reativo da fila de eventos: a tela re-renderiza sozinha quando a fila muda. */
export function useSincronizacao(): StatusSincronizacao {
  return useSyncExternalStore(analytics.assinar, analytics.status, analytics.status);
}
