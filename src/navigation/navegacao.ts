import { createNavigationContainerRef, StackActions } from '@react-navigation/native';
import type { RotasApp } from './rotas';

/** Referência global da navegação, para menus que ficam fora das telas (pausa, configurações). */
export const navegacao = createNavigationContainerRef<RotasApp>();

export function irParaMapa(): void {
  if (navegacao.isReady()) navegacao.dispatch(StackActions.popTo('Mapa'));
}

export function irParaTitulo(): void {
  if (navegacao.isReady()) navegacao.dispatch(StackActions.popToTop());
}

export function irPara(rota: 'Arquivo' | 'Creditos' | 'Painel'): void {
  if (navegacao.isReady()) navegacao.navigate(rota);
}
