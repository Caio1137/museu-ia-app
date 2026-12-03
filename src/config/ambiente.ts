import { Platform } from 'react-native';

/**
 * Endereço da API Spring Boot.
 * - Web e iOS no simulador: localhost funciona.
 * - Emulador Android: 10.0.2.2 é o "localhost" do computador.
 * - Celular físico: crie um arquivo .env com EXPO_PUBLIC_API_URL=http://IP-DO-COMPUTADOR:8080
 */
const urlPadrao = Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? urlPadrao).replace(/\/$/, '');

export const VERSAO_APP = '0.1.0';

/** Eixo temático deste jogo dentro do Museu Interativo da Computação. */
export const EIXO = 'IA' as const;
