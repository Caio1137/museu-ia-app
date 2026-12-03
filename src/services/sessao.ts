import * as Crypto from 'expo-crypto';
import { CHAVES, gravarJson, lerJson, remover } from './armazenamento';

/**
 * Sessão anônima do visitante (LGPD): só um identificador aleatório guardado no aparelho.
 * O id é gerado aqui, e não no servidor, para que o jogo funcione mesmo sem conexão.
 */
export async function lerSessaoSalva(): Promise<string | null> {
  return lerJson<string>(CHAVES.sessao);
}

export async function criarSessao(): Promise<string> {
  const id = Crypto.randomUUID();
  await gravarJson(CHAVES.sessao, id);
  return id;
}

export async function apagarSessao(): Promise<void> {
  await remover(CHAVES.sessao);
}
