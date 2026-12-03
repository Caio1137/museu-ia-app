import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Acesso ao armazenamento local (AsyncStorage no celular, localStorage na web).
 * Nunca lança erro: se o armazenamento falhar (modo anônimo do navegador, por exemplo),
 * o jogo continua funcionando, só não lembra do progresso.
 */
export const CHAVES = {
  sessao: '@museu-ia/sessao-id',
  progresso: '@museu-ia/progresso',
  filaEventos: '@museu-ia/fila-eventos',
  configuracoes: '@museu-ia/configuracoes',
} as const;

export async function lerJson<T>(chave: string): Promise<T | null> {
  try {
    const valor = await AsyncStorage.getItem(chave);
    return valor ? (JSON.parse(valor) as T) : null;
  } catch {
    return null;
  }
}

export async function gravarJson(chave: string, valor: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // sem armazenamento local: segue sem persistir
  }
}

export async function remover(chave: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(chave);
  } catch {
    // ignora
  }
}
