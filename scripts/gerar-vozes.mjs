/**
 * Grava as vozes dos personagens: uma fala em MP3 para cada linha da história, das dicas dos
 * guardiões e das provocações do Ruído, em português e em inglês.
 *
 * Como funciona:
 *  1. Voz neural Kokoro-82M (licença Apache 2.0), rodando no próprio computador, sem serviço online.
 *     O português passa pelo eSpeak-NG para virar fonemas; o inglês usa o fonetizador do kokoro-js.
 *  2. Cada personagem tem timbre, velocidade e tom próprios. Humanos (Nico, narrador) ficam naturais;
 *     robôs passam por efeitos (anel metálico, válvula, 8 bits, modem, eco de luz) feitos com
 *     scripts/lib/sintese.mjs. A voz da IAra começa cheia de falhas e fica limpa conforme as eras
 *     são restauradas.
 *  3. Gera src/data/vozesGeradas.ts, que liga cada fala ao arquivo de áudio.
 *
 * Só é preciso rodar de novo quando alguma fala mudar:
 *   npm install --no-save kokoro-js@1.2.1 @echogarden/espeak-ng-emscripten@0.3.5
 *   node scripts/gerar-vozes.mjs
 * (Na primeira vez o modelo, cerca de 330 MB, é baixado do Hugging Face.)
 * Se essas bibliotecas estiverem em outra pasta, aponte VOZES_MODULOS para ela.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HISTORIAS } from '../src/data/historia.ts';
import { biquad, coro, esmigalhar, gerador, reverberar, salvarMp3, saturar, tique } from './lib/sintese.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PASTA = join(RAIZ, 'assets', 'audio', 'vozes');
const TAXA = 24000;
const ERAS = {
  pt: JSON.parse(readFileSync(join(RAIZ, 'src', 'data', 'eras.json'), 'utf8')).eras,
  en: JSON.parse(readFileSync(join(RAIZ, 'src', 'data', 'eras.en.json'), 'utf8')).eras,
};

// ---------------------------------------------------------------- bibliotecas de voz

const base = process.env.VOZES_MODULOS ? pathToFileURL(join(process.env.VOZES_MODULOS, 'x.js')).href : import.meta.url;
const exigir = createRequire(base);

/** Pasta de um pacote instalado (sem depender do campo "exports" dele). */
function pastaDoPacote(pacote, de = exigir) {
  for (const pasta of de.resolve.paths(pacote) ?? []) {
    if (existsSync(join(pasta, pacote, 'package.json'))) return join(pasta, pacote);
  }
  throw new Error(`Pacote não encontrado: ${pacote}`);
}

/** Importa a versão ESM de um pacote resolvido a partir de `de`. */
async function importarEsm(pacote, de = exigir) {
  const caminhoPkg = join(pastaDoPacote(pacote, de), 'package.json');
  const pkg = JSON.parse(readFileSync(caminhoPkg, 'utf8'));
  const exp = pkg.exports?.['.'] ?? pkg.exports;
  const entrada = (typeof exp === 'string' ? exp : exp?.node?.import ?? exp?.import ?? exp?.default) ?? pkg.module ?? pkg.main;
  return import(pathToFileURL(join(dirname(caminhoPkg), typeof entrada === 'string' ? entrada : entrada.default)).href);
}

let kokoro;
let espeak;
try {
  kokoro = await importarEsm('kokoro-js');
  espeak = await importarEsm('@echogarden/espeak-ng-emscripten');
} catch (erro) {
  console.error(String(erro));
  console.error('Instale antes: npm install --no-save kokoro-js@1.2.1 @echogarden/espeak-ng-emscripten@0.3.5');
  process.exit(1);
}
const pastaKokoro = pastaDoPacote('kokoro-js');
const { Tensor } = await importarEsm('@huggingface/transformers', createRequire(join(pastaKokoro, 'package.json')));

console.log('Carregando o modelo Kokoro-82M...');
const tts = await kokoro.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
const motorEspeak = await espeak.default();
const fonetizador = new motorEspeak.eSpeakNGWorker();
fonetizador.set_voice('pt-br', 'pt-br');

/** Estilo de voz: um nome ou uma mistura { voz: peso }. Vetor de 510 x 256 valores. */
function estilo(voz) {
  const ler = (nome) => {
    const b = readFileSync(join(pastaKokoro, 'voices', `${nome}.bin`));
    return Float32Array.from(new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4));
  };
  if (typeof voz === 'string') return ler(voz);
  const total = Object.values(voz).reduce((s, p) => s + p, 0);
  let mistura = null;
  for (const [nome, peso] of Object.entries(voz)) {
    const v = ler(nome);
    mistura ??= new Float32Array(v.length);
    for (let i = 0; i < v.length; i++) mistura[i] += (v[i] * peso) / total;
  }
  return mistura;
}

/** Fonemas do português no formato que o Kokoro aprendeu (eSpeak com ligaduras convertidas). */
const LIGADURAS = { aɪ: 'I', aʊ: 'W', dz: 'ʣ', dʒ: 'ʤ', eɪ: 'A', oʊ: 'O', əʊ: 'Q', ts: 'ʦ', tʃ: 'ʧ', tɕ: 'ʨ', ɔɪ: 'Y', ss: 'S' };
const PONTUACAO = /(\s*[;:,.!?¡¿—…"«»“”()]+\s*)+/g;
function fonemasPt(texto) {
  const converter = (trecho) =>
    fonetizador
      .synthesize_ipa(trecho)
      .ipa.split(/\s+/)
      .filter(Boolean)
      .map((palavra) => palavra.split('_').map((u) => LIGADURAS[u] ?? u.replace(/ʲ/g, '')).join(''))
      .join(' ');
  let saida = '';
  let ultimo = 0;
  for (const m of texto.matchAll(PONTUACAO)) {
    const trecho = texto.slice(ultimo, m.index);
    if (trecho.trim()) saida += converter(trecho);
    saida += m[0].replace(/\s+/g, ' ');
    ultimo = m.index + m[0].length;
  }
  if (texto.slice(ultimo).trim()) saida += converter(texto.slice(ultimo));
  return saida.trim();
}

async function falarPt(texto, voz, velocidade) {
  const { input_ids } = tts.tokenizer(fonemasPt(texto), { truncation: true });
  const n = input_ids.dims.at(-1);
  const deslocamento = 256 * Math.min(Math.max(n - 2, 0), 509);
  const { waveform } = await tts.model({
    input_ids,
    style: new Tensor('float32', voz.slice(deslocamento, deslocamento + 256), [1, 256]),
    speed: new Tensor('float32', [velocidade], [1]),
  });
  return Float32Array.from(waveform.data);
}

async function falarEn(texto, voz, velocidade) {
  const audio = await tts.generate(texto, { voice: voz, speed: velocidade });
  return Float32Array.from(audio.audio);
}

// ---------------------------------------------------------------- texto falado

/** Ajustes de leitura: números por extenso, siglas e onomatopeias que o sintetizador leria mal. */
const LEITURA = {
  pt: [
    [/IAra/g, 'Iara'],
    [/23h58/g, 'vinte e três e cinquenta e oito'],
    [/97,3%/g, 'noventa e sete vírgula três por cento'],
    [/\b99%/g, 'noventa e nove por cento'],
    [/Só 97\?/g, 'Só noventa e sete?'],
    [/ERRO 404/gi, 'Erro quatrocentos e quatro'],
    [/REGRA 7/g, 'Regra sete'],
    [/REGRA 31/g, 'Regra trinta e um'],
    [/a USP/g, 'a Universidade de São Paulo'],
    [/GPUs/g, 'gê pê us'],
    [/AlphaGo/g, 'Alfa Gô'],
    [/Transformers/g, 'Trânsformers'],
    [/ELIZA/g, 'Elisa'],
    [/Kshhhh-piiii-dóóóim!/g, 'Kshhh... piiii... dóim!'],
    [/Bzzzt!/g, 'Bzzz!'],
    [/Quack-bip!/g, 'Quá, bip!'],
    [/Quack!/g, 'Quá!'],
    [/Bip-bip-hurra!/g, 'Bip, bip, hurra!'],
    [/KSSHH—!/g, 'Kssshhh!'],
    [/KSSSSHHH\.\.\./g, 'Kssshhh...'],
    [/HA-HA-HA\.\.\. SHHHHH\./g, 'Ha, ha, ha... Shhhh.'],
    [/V-VERDADEIRO/g, 'Ver... verdadeiro'],
    [/ SE /g, ' se '],
    [/ ENTÃO /g, ', então '],
    [/“|”/g, ''],
  ],
  en: [
    [/IAra/g, 'Eeyahra'],
    [/11:58 p\.m\./g, 'eleven fifty-eight p.m.'],
    [/97\.3%/g, 'ninety-seven point three percent'],
    [/\b99%/g, 'ninety-nine percent'],
    [/Only 97\?/g, 'Only ninety-seven?'],
    [/ERROR 404/gi, 'Error four oh four'],
    [/RULE 7/g, 'Rule seven'],
    [/RULE 31/g, 'Rule thirty-one'],
    [/1966/g, 'nineteen sixty-six'],
    [/1972/g, 'nineteen seventy-two'],
    [/1957/g, 'nineteen fifty-seven'],
    [/GPUs/g, 'G P Us'],
    [/AlphaGo/g, 'Alpha Go'],
    [/ELIZA/g, 'Eliza'],
    [/Kshhhh-peeee-doooing!/g, 'Kshhh... peeee... doing!'],
    [/Bzzzt!/g, 'Bzzz!'],
    [/Quack-beep!/g, 'Quack, beep!'],
    [/Beep-beep-hooray!/g, 'Beep, beep, hooray!'],
    [/KSSHH—!/g, 'Kssshhh!'],
    [/KSSSSHHH\.\.\./g, 'Kssshhh...'],
    [/HA-HA-HA\.\.\. SHHHHH\./g, 'Ha, ha, ha... Shhhh.'],
    [/T-TRUE/g, 'T... true'],
    [/ IF /g, ' if '],
    [/ THEN /g, ', then '],
    [/Patinho Feio/g, 'Pachinyo Fayo'],
    [/Goiânia/g, 'Goyania'],
    [/São Paulo/g, 'Sao Paulo'],
    [/“|”/g, ''],
  ],
};

function textoFalado(texto, idioma) {
  let t = texto;
  for (const [de, para] of LEITURA[idioma]) t = t.replace(de, para);
  // Palavras inteiras em maiúsculas (gritos do Ruído, a IAra robótica) viram minúsculas para não serem soletradas.
  t = t.replace(/(?<!\p{L})\p{Lu}{2,}(?!\p{L})/gu, (p) => p.toLowerCase());
  t = t.replace(/(^|[.!?…]\s+)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
  return t.replace(/\.\.\./g, '…');
}

// ---------------------------------------------------------------- efeitos de voz

function misturar(a, b, quanto) {
  const n = Math.max(a.length, b.length);
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) s[i] = (a[i] ?? 0) * (1 - quanto) + (b[i] ?? 0) * quanto;
  return s;
}

/** Reamostra: fator > 1 deixa mais agudo e curto; < 1, mais grave e longo. */
function reamostrar(buf, fator, comprimento = Math.floor(buf.length / fator)) {
  const passo = buf.length / comprimento;
  const fonte = passo > 1 ? biquad(Float32Array.from(buf), TAXA, 'lp', Math.min(11000, 10500 / passo)) : buf;
  const out = new Float32Array(comprimento);
  for (let i = 0; i < comprimento; i++) {
    const p = i * passo;
    const k = Math.floor(p);
    const fr = p - k;
    out[i] = (fonte[k] ?? 0) * (1 - fr) + (fonte[k + 1] ?? 0) * fr;
  }
  return out;
}

/** Modulação em anel: o brilho metálico clássico de robô. */
function anel(buf, f, quanto) {
  return buf.map((v, i) => v * (1 - quanto + quanto * Math.sin((2 * Math.PI * f * i) / TAXA)));
}

/** Filtro pente: ressonância de tubo de metal. */
function pente(buf, ms, realimentacao, quanto) {
  const d = Math.round((ms / 1000) * TAXA);
  const y = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) y[i] = buf[i] + (i >= d ? y[i - d] * realimentacao : 0);
  let max = 0;
  for (const v of y) max = Math.max(max, Math.abs(v));
  let maxX = 0;
  for (const v of buf) maxX = Math.max(maxX, Math.abs(v));
  const g = max ? maxX / max : 1;
  return misturar(buf, y.map((v) => v * g), quanto);
}

/** Faixa estreita (rádio, telefone) com saturação de válvula. */
function radio(buf, baixa, alta, drive, quanto = 1) {
  const x = Float32Array.from(buf);
  biquad(x, TAXA, 'hp', baixa, { q: 0.8 });
  biquad(x, TAXA, 'lp', alta, { q: 0.8 });
  biquad(x, TAXA, 'pico', 1400, { q: 1, ganhoDb: 4 });
  return misturar(buf, x.map((v) => saturar(v * 1.6, drive) * 0.7), quanto);
}

/** Vibrato por linha de atraso modulada (oscilação de válvula). */
function vibrato(buf, hz, ms) {
  const out = new Float32Array(buf.length);
  const prof = (ms / 1000) * TAXA;
  for (let i = 0; i < buf.length; i++) {
    const p = i - prof * (1 + Math.sin((2 * Math.PI * hz * i) / TAXA));
    const k = Math.floor(p);
    const fr = p - k;
    out[i] = k >= 0 ? buf[k] * (1 - fr) + (buf[k + 1] ?? 0) * fr : 0;
  }
  return out;
}

function tremolo(buf, hz, prof) {
  return buf.map((v, i) => v * (1 - prof * (0.5 + 0.5 * Math.sin((2 * Math.PI * hz * i) / TAXA))));
}

function eco(buf, sala, quanto) {
  const cauda = Math.round(sala * 0.9 * TAXA);
  const x = new Float32Array(buf.length + cauda);
  x.set(buf);
  const rv = reverberar(x, x, TAXA, { sala, amortecimento: 0.45, preAtraso: 0.012 });
  return x.map((v, i) => v + (rv.l[i] + rv.r[i]) * 1.5 * quanto);
}

/** Falhas digitais: gagueiras, cortes e trechos em 8 bits. `intensidade` de 0 a 1. */
function falhas(buf, intensidade, rnd) {
  const janela = Math.round(0.055 * TAXA);
  const partes = [];
  for (let i = 0; i < buf.length; i += janela) {
    const pedaco = buf.slice(i, i + janela);
    const sorte = rnd();
    const energia = pedaco.reduce((s, v) => s + v * v, 0) / pedaco.length;
    if (energia > 1e-4 && sorte < intensidade * 0.16) {
      partes.push(pedaco, pedaco.map((v) => v * 0.8));
      if (rnd() < intensidade * 0.5) partes.push(pedaco.map((v) => v * 0.6));
    } else if (energia > 1e-4 && sorte < intensidade * 0.24) {
      partes.push(esmigalhar(Float32Array.from(pedaco), TAXA, { bits: 4, taxaAlvo: 4000 }).map((v) => v * 0.8));
    } else if (sorte < intensidade * 0.29) {
      partes.push(pedaco.map((v, k) => (k < janela * 0.4 ? 0 : v)));
    } else {
      partes.push(pedaco);
    }
  }
  const total = partes.reduce((s, p) => s + p.length, 0);
  const out = new Float32Array(total);
  let pos = 0;
  for (const p of partes) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}

/** Corta o silêncio do começo e do fim, mantendo uma pequena folga. */
function aparar(buf) {
  const limiar = 0.01;
  let ini = buf.findIndex((v) => Math.abs(v) > limiar);
  let fim = buf.length - 1;
  while (fim > 0 && Math.abs(buf[fim]) <= limiar) fim--;
  if (ini < 0) return buf;
  ini = Math.max(0, ini - Math.round(0.03 * TAXA));
  fim = Math.min(buf.length, fim + Math.round(0.12 * TAXA));
  return buf.slice(ini, fim);
}

/** Volume médio de fala (-18 dBFS) sem passar de 0,95 de pico. */
function nivelar(buf, rmsDb = -18) {
  const rms = Math.sqrt(buf.reduce((s, v) => s + v * v, 0) / buf.length) || 1e-9;
  let pico = 0;
  for (const v of buf) pico = Math.max(pico, Math.abs(v));
  const g = Math.min(10 ** (rmsDb / 20) / rms, 0.95 / pico);
  const n = buf.length;
  const fade = Math.round(0.02 * TAXA);
  return buf.map((v, i) => v * g * Math.min(1, i / fade, (n - i) / fade));
}

// ---------------------------------------------------------------- personagens

/**
 * `voz`: estilo por idioma. `velocidade`: ritmo final da fala. `camadas`: cópias da mesma fala
 * em tons diferentes (a primeira define a duração). `efeitos`: cadeia de tratamento.
 */
const PERSONAGENS = {
  narrador: {
    voz: { pt: 'pm_santa', en: 'bm_george' },
    velocidade: 0.93,
    camadas: [{ tom: 0.98 }],
    efeitos: (b) => eco(b, 0.55, 0.1),
  },
  nico: {
    voz: { pt: 'pm_alex', en: 'am_michael' },
    velocidade: 1.04,
    camadas: [{ tom: 1 }],
    efeitos: (b) => eco(b, 0.3, 0.04),
  },
  iara: {
    voz: { pt: 'pf_dora', en: 'af_heart' },
    velocidade: 1,
    camadas: [{ tom: 1.02 }],
    efeitos: (b, { estagio, rnd }) => {
      const nivel = [0.85, 0.55, 0.32, 0.14, 0, 0][estagio];
      let x = b;
      if (nivel > 0) {
        x = falhas(x, nivel, rnd);
        x = misturar(x, esmigalhar(Float32Array.from(x), TAXA, { bits: 6, taxaAlvo: 6500 }), nivel * 0.4);
        x = anel(x, 62, nivel * 0.3);
      }
      x = coro(x, TAXA, { profundidade: 0.0018, velocidade: 0.5, mistura: 0.28, base: 0.007 });
      return eco(x, 0.75, 0.14);
    },
  },
  ruido: {
    voz: { pt: { pm_santa: 0.5, am_fenrir: 0.5 }, en: 'am_fenrir' },
    velocidade: 0.88,
    camadas: [{ tom: 0.72 }, { tom: 0.5, vol: 0.55 }, { tom: 1.18, vol: 0.18 }],
    efeitos: (b, { rnd }) => {
      let x = falhas(b, 0.45, rnd);
      x = x.map((v) => saturar(v * 2.2, 2.5) * 0.5);
      x = misturar(x, esmigalhar(Float32Array.from(x), TAXA, { bits: 5, taxaAlvo: 9000 }), 0.35);
      x = tremolo(x, 31, 0.35);
      biquad(x, TAXA, 'lp', 6500);
      return eco(x, 0.88, 0.32);
    },
  },
  bento: {
    voz: { pt: { pm_santa: 0.6, bm_fable: 0.4 }, en: 'bm_fable' },
    velocidade: 0.9,
    camadas: [{ tom: 0.9 }],
    efeitos: (b) => {
      let x = pente(b, 4.2, 0.62, 0.45);
      x = anel(x, 38, 0.14);
      const relogio = tique(TAXA, { f: 2600 });
      for (let t = Math.round(0.08 * TAXA); t < x.length; t += Math.round(0.32 * TAXA)) for (let i = 0; i < relogio.length && t + i < x.length; i++) x[t + i] += relogio[i] * 0.03;
      return eco(x, 0.45, 0.1);
    },
  },
  valvula: {
    voz: { pt: { pf_dora: 0.7, af_bella: 0.3 }, en: 'af_bella' },
    velocidade: 1.02,
    camadas: [{ tom: 0.98 }],
    efeitos: (b) => {
      let x = radio(b, 320, 3600, 1.8, 0.75);
      x = vibrato(x, 5.5, 0.55);
      x = x.map((v, i) => v + 0.006 * Math.sin((2 * Math.PI * 60 * i) / TAXA) + 0.003 * Math.sin((2 * Math.PI * 120 * i) / TAXA));
      return eco(x, 0.5, 0.1);
    },
  },
  patinha: {
    voz: { pt: { pf_dora: 0.6, af_sky: 0.4 }, en: 'af_sky' },
    velocidade: 1.1,
    camadas: [{ tom: 1.27 }],
    efeitos: (b) => {
      let x = misturar(b, esmigalhar(Float32Array.from(b), TAXA, { bits: 8, taxaAlvo: 11025 }), 0.35);
      x = pente(x, 1.6, 0.4, 0.25);
      return eco(x, 0.35, 0.06);
    },
  },
  byte: {
    voz: { pt: { pm_alex: 0.6, am_puck: 0.4 }, en: 'am_puck' },
    velocidade: 1.12,
    camadas: [{ tom: 1.12 }],
    efeitos: (b) => {
      let x = anel(b, 54, 0.22);
      x = radio(x, 420, 3200, 1.5, 0.45);
      x = misturar(x, esmigalhar(Float32Array.from(x), TAXA, { bits: 7, taxaAlvo: 8000 }), 0.15);
      return eco(x, 0.4, 0.06);
    },
  },
  lumen: {
    voz: { pt: { pf_dora: 0.6, af_nicole: 0.4 }, en: 'af_nicole' },
    velocidade: 0.9,
    camadas: [{ tom: 1.04 }, { tom: 1.5, vol: 0.12 }],
    efeitos: (b) => {
      const x = coro(b, TAXA, { profundidade: 0.004, velocidade: 0.35, mistura: 0.5, base: 0.012 });
      return eco(x, 0.9, 0.34);
    },
  },
};

// ---------------------------------------------------------------- falas do jogo

function coletarFalas(idioma) {
  const h = HISTORIAS[idioma];
  const falas = new Map();
  const add = (falante, texto, estagio = 5) => {
    const chave = `${idioma}|${falante}|${texto}`;
    if (!falas.has(chave)) falas.set(chave, { chave, idioma, falante, texto, estagio });
  };
  h.prologo.forEach((p) => p.linhas.forEach((l) => add(l.falante, l.texto, 0)));
  for (const n of [1, 2, 3, 4, 5]) {
    const r = h.eras[n];
    [...r.chegada, ...r.pronto].forEach((l) => add(l.falante, l.texto, n - 1));
    [...r.vitoria, ...r.parcial].forEach((l) => add(l.falante, l.texto, n));
    add('iara', r.vozIAra, n);
    ERAS[idioma][n - 1].desafio.perguntas.forEach((p) => add(r.guardiao, p.dica));
  }
  [...h.ruido.provocacoes, ...h.ruido.atingido, ...h.ruido.revide].forEach((t) => add('ruido', t));
  [...h.nucleo.chegada, ...h.nucleo.vitoria, ...h.nucleo.parcial].forEach((l) => add(l.falante, l.texto, 5));
  h.epilogo.forEach((p) => p.linhas.forEach((l) => add(l.falante, l.texto, 5)));
  return [...falas.values()];
}

async function gravar(fala, estilos) {
  const perfil = PERSONAGENS[fala.falante];
  const texto = textoFalado(fala.texto, fala.idioma);
  const voz = perfil.voz[fala.idioma];
  let principal = null;
  let mistura = null;
  for (const { tom, vol = 1 } of perfil.camadas) {
    const velocidade = Math.min(1.9, Math.max(0.5, perfil.velocidade / tom));
    const bruto = fala.idioma === 'pt' ? await falarPt(texto, estilos.get(fala.falante), velocidade) : await falarEn(texto, voz, velocidade);
    const camada = principal ? reamostrar(bruto, 1, principal.length) : reamostrar(bruto, tom);
    if (!principal) {
      principal = camada;
      mistura = Float32Array.from(camada);
    } else {
      for (let i = 0; i < mistura.length; i++) mistura[i] += camada[i] * vol;
    }
  }
  const semente = Number.parseInt(createHash('sha1').update(fala.chave).digest('hex').slice(0, 8), 16);
  const tratado = perfil.efeitos(mistura, { estagio: fala.estagio, rnd: gerador(semente) });
  return nivelar(aparar(tratado));
}

const manifesto = [];
rmSync(PASTA, { recursive: true, force: true });
for (const idioma of ['pt', 'en']) {
  const estilos = new Map(Object.entries(PERSONAGENS).map(([id, p]) => [id, typeof p.voz[idioma] === 'string' && idioma === 'en' ? null : estilo(p.voz[idioma])]));
  const falas = coletarFalas(idioma);
  console.log(`${idioma}: ${falas.length} falas`);
  let segundos = 0;
  for (const [i, fala] of falas.entries()) {
    const audio = await gravar(fala, estilos);
    const nome = `${fala.falante}-${createHash('sha1').update(fala.chave).digest('hex').slice(0, 10)}.mp3`;
    await salvarMp3(join(PASTA, idioma, nome), [audio], TAXA, 48);
    segundos += audio.length / TAXA;
    manifesto.push({ chave: fala.chave, arquivo: `${idioma}/${nome}` });
    if ((i + 1) % 10 === 0) console.log(`  ${i + 1}/${falas.length}`);
  }
  console.log(`  ${segundos.toFixed(0)} s de fala`);
}

writeFileSync(
  join(RAIZ, 'src', 'data', 'vozesGeradas.ts'),
  [
    '/* Gerado por scripts/gerar-vozes.mjs. Não edite à mão: rode o script de novo. */',
    '',
    '/** Áudio gravado de cada fala. Chave: "idioma|falante|texto exato da fala". */',
    'export const VOZES: Readonly<Record<string, number>> = {',
    ...manifesto.map(({ chave, arquivo }) => `  ${JSON.stringify(chave)}: require('../../assets/audio/vozes/${arquivo}'),`),
    '};',
    '',
  ].join('\n'),
);
console.log(`src/data/vozesGeradas.ts: ${manifesto.length} falas`);
