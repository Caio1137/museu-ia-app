import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Periodo } from '../models/tipos';

/** Telas do jogo e os parâmetros que cada uma recebe. */
export type RotasApp = {
  Titulo: undefined;
  Historia: { parte: 'prologo' | 'epilogo' };
  Mapa: undefined;
  Era: { periodo: Periodo };
  Duelo: { periodo: Periodo };
  Nucleo: undefined;
  Certificado: undefined;
  Arquivo: undefined;
  Creditos: undefined;
  Painel: undefined;
};

export type PropsTela<Nome extends keyof RotasApp> = NativeStackScreenProps<RotasApp, Nome>;
