import * as Crypto from 'expo-crypto';
import { CHAVES, gravarJson, lerJson, remover } from './armazenamento';

// sessão anônima: só um UUID guardado no aparelho, sem dado pessoal (LGPD)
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
