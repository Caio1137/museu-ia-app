import { Platform } from 'react-native';

// emulador Android usa 10.0.2.2; no celular físico, coloque o IP do computador no .env
const urlPadrao =Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? urlPadrao).replace(/\/$/, '');

export const VERSAO_APP = '0.1.0';

export const EIXO = 'IA' as const;
