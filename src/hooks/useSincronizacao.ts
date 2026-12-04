import { useSyncExternalStore } from 'react';
import { analytics, type StatusSincronizacao } from '../services/analytics';

// status da fila de analytics para o indicador de "progresso salvo"
export function useSincronizacao(): StatusSincronizacao {
  return useSyncExternalStore(analytics.assinar, analytics.status, analytics.status);
}
