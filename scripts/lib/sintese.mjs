/**
 * Motor de síntese do jogo: notas, osciladores, envelopes, filtros, reverberação,
 * instrumentos e gravação em WAV ou MP3. Tudo é calculado aqui, amostra por amostra,
 * sem nenhum arquivo de áudio de terceiros.
 *
 * Usado por gerar-audio.mjs (trilhas e efeitos) e gerar-vozes.mjs (tratamento das vozes).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const DOIS_PI = 2 * Math.PI;

// ---------------------------------------------------------------- notas

const NOTAS = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };

/** Número MIDI de uma nota escrita como "A4", "C#5" ou "Bb3". */
export function midi(nome) {
  const m = /^([A-G](?:#|b)?)(-?\d)$/.exec(nome);
  if (!m) throw new Error(`Nota inválida: ${nome}`);
  return (Number(m[2]) + 1) * 12 + NOTAS[m[1]];
}

/** Frequência em Hz de uma nota (ou devolve o próprio número). */
export const hz = (nota) => (typeof nota === 'number' ? nota : 440 * 2 ** ((midi(nota) - 69) / 12));

/** Frequência de uma nota deslocada em semitons. */
export const semitons = (nota, n) => hz(nota) * 2 ** (n / 12);

/** Gerador pseudoaleatório com semente: o mesmo áudio sai igual a cada execução. */
export function gerador(semente = 1) {
  let s = semente >>> 0 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ---------------------------------------------------------------- faixa estéreo

/** Faixa estéreo onde os instrumentos são somados. */
export class Faixa {
  constructor(taxa, segundos) {
    this.taxa = taxa;
    this.n = Math.ceil(segundos * taxa);
    this.l = new Float32Array(this.n);
    this.r = new Float32Array(this.n);
  }

  /** Soma um trecho mono começando em `inicio` (s), com panorâmica de -1 (esq.) a 1 (dir.). */
  colocar(inicio, mono, { pan = 0, vol = 1 } = {}) {
    const i0 = Math.round(inicio * this.taxa);
    const a = ((Math.max(-1, Math.min(1, pan)) + 1) * Math.PI) / 4;
    const gl = Math.cos(a) * Math.SQRT2 * vol;
    const gr = Math.sin(a) * Math.SQRT2 * vol;
    const fim = Math.min(mono.length, this.n - i0);
    for (let i = Math.max(0, -i0); i < fim; i++) {
      this.l[i0 + i] += mono[i] * gl;
      this.r[i0 + i] += mono[i] * gr;
    }
  }

  /** Soma um trecho estéreo. */
  colocarEstereo(inicio, l, r, vol = 1) {
    const i0 = Math.round(inicio * this.taxa);
    const fim = Math.min(l.length, this.n - i0);
    for (let i = Math.max(0, -i0); i < fim; i++) {
      this.l[i0 + i] += l[i] * vol;
      this.r[i0 + i] += r[i] * vol;
    }
  }

  /** Soma outra faixa inteira (por exemplo, um barramento de efeitos). */
  somar(outra, vol = 1) {
    const n = Math.min(this.n, outra.n);
    for (let i = 0; i < n; i++) {
      this.l[i] += outra.l[i] * vol;
      this.r[i] += outra.r[i] * vol;
    }
  }
}

// ---------------------------------------------------------------- osciladores

function polyBlep(t, dt) {
  if (t < dt) {
    const x = t / dt;
    return x + x - x * x - 1;
  }
  if (t > 1 - dt) {
    const x = (t - 1) / dt;
    return x * x + x + x + 1;
  }
  return 0;
}

/** Oscilador com fase própria; `proximo(freq)` devolve a próxima amostra. */
export class Oscilador {
  constructor(taxa, forma = 'seno', fase = 0) {
    this.taxa = taxa;
    this.forma = forma;
    this.fase = fase;
  }

  proximo(f) {
    const dt = f / this.taxa;
    const t = this.fase;
    this.fase += dt;
    this.fase -= Math.floor(this.fase);
    switch (this.forma) {
      case 'seno':
        return Math.sin(DOIS_PI * t);
      case 'triangulo':
        return 4 * Math.abs(t - 0.5) - 1;
      case 'serra':
        return 2 * t - 1 - polyBlep(t, dt);
      case 'quadrada': {
        let v = t < 0.5 ? 1 : -1;
        v += polyBlep(t, dt);
        v -= polyBlep((t + 0.5) % 1, dt);
        return v;
      }
      case 'pulso': {
        let v = t < 0.25 ? 1 : -1;
        v += polyBlep(t, dt);
        v -= polyBlep((t + 0.75) % 1, dt);
        return v;
      }
      default:
        return 0;
    }
  }
}

// ---------------------------------------------------------------- envelopes

/** Envelope ADSR: ataque, decaimento, sustentação e liberação (em segundos; s de 0 a 1). */
export function adsr(t, dur, { a = 0.01, d = 0.1, s = 0.8, r = 0.2 } = {}) {
  const nivel = (x) => {
    if (x < a) return x / a;
    if (x < a + d) return 1 - ((1 - s) * (x - a)) / d;
    return s;
  };
  if (t < dur) return nivel(t);
  const tr = t - dur;
  return tr < r ? nivel(dur) * (1 - tr / r) : 0;
}

// ---------------------------------------------------------------- filtros

/** Filtro de estado variável (topologia TPT, estável com corte variando a cada amostra). */
export class FiltroSVF {
  constructor(taxa) {
    this.taxa = taxa;
    this.ic1 = 0;
    this.ic2 = 0;
  }

  /** `res` de 0 (suave) a 0.95 (ressonante). Modos: lp, hp, bp, notch. */
  processar(v0, corte, res = 0.2, modo = 'lp') {
    const g = Math.tan((Math.PI * Math.min(Math.max(corte, 10), this.taxa * 0.45)) / this.taxa);
    const k = 2 - 2 * Math.min(res, 0.98);
    const a1 = 1 / (1 + g * (g + k));
    const a2 = g * a1;
    const a3 = g * a2;
    const v3 = v0 - this.ic2;
    const v1 = a1 * this.ic1 + a2 * v3;
    const v2 = this.ic2 + a2 * this.ic1 + a3 * v3;
    this.ic1 = 2 * v1 - this.ic1;
    this.ic2 = 2 * v2 - this.ic2;
    if (modo === 'lp') return v2;
    if (modo === 'bp') return v1;
    if (modo === 'hp') return v0 - k * v1 - v2;
    return v0 - k * v1;
  }
}

/** Filtro biquad (fórmulas de R. Bristow-Johnson) aplicado a um vetor inteiro. */
export function biquad(buf, taxa, tipo, freq, { q = 0.707, ganhoDb = 0 } = {}) {
  const w0 = (DOIS_PI * Math.min(freq, taxa * 0.45)) / taxa;
  const cos = Math.cos(w0);
  const alfa = Math.sin(w0) / (2 * q);
  const A = 10 ** (ganhoDb / 40);
  let b0;
  let b1;
  let b2;
  let a0;
  let a1;
  let a2;
  switch (tipo) {
    case 'lp':
      [b0, b1, b2] = [(1 - cos) / 2, 1 - cos, (1 - cos) / 2];
      [a0, a1, a2] = [1 + alfa, -2 * cos, 1 - alfa];
      break;
    case 'hp':
      [b0, b1, b2] = [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2];
      [a0, a1, a2] = [1 + alfa, -2 * cos, 1 - alfa];
      break;
    case 'bp':
      [b0, b1, b2] = [alfa, 0, -alfa];
      [a0, a1, a2] = [1 + alfa, -2 * cos, 1 - alfa];
      break;
    case 'pico':
      [b0, b1, b2] = [1 + alfa * A, -2 * cos, 1 - alfa * A];
      [a0, a1, a2] = [1 + alfa / A, -2 * cos, 1 - alfa / A];
      break;
    default:
      throw new Error(`Filtro desconhecido: ${tipo}`);
  }
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < buf.length; i++) {
    const x = buf[i];
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    buf[i] = y;
  }
  return buf;
}

// ---------------------------------------------------------------- efeitos

class Pente {
  constructor(n) {
    this.buf = new Float32Array(n);
    this.i = 0;
    this.memoria = 0;
  }
  processar(x, realimentacao, amortecimento) {
    const saida = this.buf[this.i];
    this.memoria = saida * (1 - amortecimento) + this.memoria * amortecimento;
    this.buf[this.i] = x + this.memoria * realimentacao;
    this.i = (this.i + 1) % this.buf.length;
    return saida;
  }
}

class PassaTudo {
  constructor(n) {
    this.buf = new Float32Array(n);
    this.i = 0;
  }
  processar(x) {
    const b = this.buf[this.i];
    this.buf[this.i] = x + b * 0.5;
    this.i = (this.i + 1) % this.buf.length;
    return b - x;
  }
}

const PENTES = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
const PASSA_TUDO = [556, 441, 341, 225];

/**
 * Reverberação estéreo no estilo Freeverb (8 filtros pente e 4 passa-tudo por canal).
 * Devolve só o sinal reverberado; quem chama decide quanto misturar.
 */
export function reverberar(l, r, taxa, { sala = 0.82, amortecimento = 0.3, preAtraso = 0.02 } = {}) {
  const k = taxa / 44100;
  const criar = (desvio) => ({
    pentes: PENTES.map((n) => new Pente(Math.round((n + desvio) * k))),
    passa: PASSA_TUDO.map((n) => new PassaTudo(Math.round((n + desvio) * k))),
  });
  const canais = [criar(0), criar(23)];
  const pre = Math.round(preAtraso * taxa);
  const n = l.length;
  const sl = new Float32Array(n);
  const sr = new Float32Array(n);
  const realimentacao = 0.7 + sala * 0.28;
  for (let i = 0; i < n; i++) {
    const j = i - pre;
    const entrada = j >= 0 ? (l[j] + r[j]) * 0.015 : 0;
    for (let c = 0; c < 2; c++) {
      const { pentes, passa } = canais[c];
      let s = 0;
      for (const p of pentes) s += p.processar(entrada, realimentacao, amortecimento);
      for (const p of passa) s = p.processar(s);
      if (c === 0) sl[i] = s;
      else sr[i] = s;
    }
  }
  return { l: sl, r: sr };
}

/** Eco pingue-pongue estéreo com filtro no retorno. Devolve só o eco. */
export function ecoar(l, r, taxa, { tempo = 0.375, realimentacao = 0.4, corte = 3500 } = {}) {
  const atraso = Math.round(tempo * taxa);
  const n = l.length;
  const sl = new Float32Array(n);
  const sr = new Float32Array(n);
  const fl = new FiltroSVF(taxa);
  const fr = new FiltroSVF(taxa);
  for (let i = atraso; i < n; i++) {
    const entrada = (l[i - atraso] + r[i - atraso]) * 0.5;
    sl[i] = fl.processar(entrada + sr[i - atraso] * realimentacao, corte);
    sr[i] = fr.processar(sl[i - atraso] * realimentacao, corte);
  }
  return { l: sl, r: sr };
}

/** Coro (chorus): mistura o sinal com cópias levemente atrasadas e moduladas. */
export function coro(buf, taxa, { profundidade = 0.004, velocidade = 0.8, mistura = 0.5, base = 0.012 } = {}) {
  const saida = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) {
    const t = i / taxa;
    let s = 0;
    for (let v = 0; v < 2; v++) {
      const atraso = (base + profundidade * (1 + Math.sin(DOIS_PI * velocidade * t + v * Math.PI))) * taxa;
      const pos = i - atraso;
      const p0 = Math.floor(pos);
      const fr = pos - p0;
      if (p0 >= 0) s += buf[p0] * (1 - fr) + (buf[p0 + 1] ?? 0) * fr;
    }
    saida[i] = buf[i] * (1 - mistura) + s * 0.5 * mistura;
  }
  return saida;
}

/** Saturação suave (tangente hiperbólica normalizada). */
export const saturar = (x, drive = 2) => Math.tanh(x * drive) / Math.tanh(drive);

/** Reduz a resolução (bits) e a taxa de amostragem, como um chip antigo. */
export function esmigalhar(buf, taxa, { bits = 8, taxaAlvo = 8000 } = {}) {
  const passo = taxa / taxaAlvo;
  const niveis = 2 ** (bits - 1);
  let contador = 0;
  let segurado = 0;
  for (let i = 0; i < buf.length; i++) {
    contador += 1;
    if (contador >= passo) {
      contador -= passo;
      segurado = Math.round(buf[i] * niveis) / niveis;
    }
    buf[i] = segurado;
  }
  return buf;
}

// ---------------------------------------------------------------- instrumentos (devolvem trechos mono)

const amostras = (taxa, segundos) => new Float32Array(Math.max(1, Math.ceil(segundos * taxa)));

/** Sino FM: brilho metálico que decai. `razao` 3.5 dá timbre de sino; 1.4 de vidro. */
export function sino(taxa, f, { dur = 2, decaimento = 1.2, razao = 3.5, indice = 2.5, ataque = 0.002 } = {}) {
  const b = amostras(taxa, dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    const env = Math.min(1, t / ataque) * Math.exp(-t / decaimento);
    const mod = indice * Math.exp(-t / (decaimento * 0.45)) * Math.sin(DOIS_PI * f * razao * t);
    b[i] = Math.sin(DOIS_PI * f * t + mod) * env;
  }
  return b;
}

/** Caixinha de música: lâmina de metal com harmônico agudo curto. */
export function caixinha(taxa, f, { dur = 2.2, decaimento = 1.1 } = {}) {
  const b = amostras(taxa, dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    const env = Math.min(1, t / 0.002) * Math.exp(-t / decaimento);
    b[i] = (Math.sin(DOIS_PI * f * t) + 0.32 * Math.sin(DOIS_PI * f * 4.07 * t) * Math.exp(-t / 0.12) + 0.12 * Math.sin(DOIS_PI * f * 2 * t)) * env;
  }
  return b;
}

/** Piano de feltro: parciais com leve inarmonicidade, os agudos somem primeiro. */
export function piano(taxa, f, { dur = 1.5, liberacao = 0.35, brilho = 1 } = {}) {
  const total = dur + liberacao;
  const b = amostras(taxa, total + 0.05);
  const parciais = [];
  for (let n = 1; n <= 9; n++) {
    const fn = n * f * Math.sqrt(1 + 0.00035 * n * n);
    if (fn > taxa * 0.42) break;
    parciais.push({ fn, amp: (1 / n ** 1.35) * (n === 1 ? 1 : brilho), dec: 1 / (0.45 + 0.42 * n) });
  }
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    let s = 0;
    for (const p of parciais) s += p.amp * Math.exp(-t / (p.dec * 3)) * (Math.sin(DOIS_PI * p.fn * t) + 0.5 * Math.sin(DOIS_PI * p.fn * 1.0007 * t));
    const ataque = Math.min(1, t / 0.004);
    const solta = t > dur ? Math.max(0, 1 - (t - dur) / liberacao) : 1;
    b[i] = s * ataque * solta * 0.6;
  }
  return b;
}

/** Corda dedilhada (Karplus-Strong): harpa, pizzicato, cravo. */
export function dedilhar(taxa, f, { dur = 2, brilho = 0.5, decaimento = 0.996, semente = 7 } = {}) {
  const b = amostras(taxa, dur);
  const n = Math.max(2, Math.round(taxa / f));
  const linha = new Float32Array(n);
  const rnd = gerador(semente);
  let anterior = 0;
  for (let i = 0; i < n; i++) {
    const x = rnd() * 2 - 1;
    anterior = anterior + brilho * (x - anterior);
    linha[i] = anterior;
  }
  let idx = 0;
  for (let i = 0; i < b.length; i++) {
    const atual = linha[idx];
    const prox = linha[(idx + 1) % n];
    linha[idx] = (atual + prox) * 0.5 * decaimento;
    b[i] = atual;
    idx = (idx + 1) % n;
  }
  return b;
}

/** Piano elétrico FM (som "anos 90"): par principal e um "tine" metálico curto. */
export function pianoEletrico(taxa, f, { dur = 1.6, liberacao = 0.4 } = {}) {
  const total = dur + liberacao;
  const b = amostras(taxa, total);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    const mod = 1.6 * Math.exp(-t / 0.45) * Math.sin(DOIS_PI * f * t);
    const tine = 0.18 * Math.exp(-t / 0.05) * Math.sin(DOIS_PI * f * 14 * t);
    const env = Math.min(1, t / 0.003) * Math.exp(-t / 1.9) * (t > dur ? Math.max(0, 1 - (t - dur) / liberacao) : 1);
    b[i] = (Math.sin(DOIS_PI * f * t + mod) + tine) * env;
  }
  return b;
}

/** Sintetizador de onda serrilhada com filtro: arpejos, baixo e solos. */
export function serra(taxa, f, { dur = 0.3, liberacao = 0.08, corte = 1800, envCorte = 2500, decCorte = 0.15, res = 0.3, forma = 'serra', detune = 0, env = { a: 0.003, d: 0.12, s: 0.6, r: 0.08 }, drive = 0, vibrato = 0 } = {}) {
  const total = dur + liberacao;
  const b = amostras(taxa, total);
  const osc1 = new Oscilador(taxa, forma);
  const osc2 = detune ? new Oscilador(taxa, forma, 0.37) : null;
  const filtro = new FiltroSVF(taxa);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    const fv = f * (1 + vibrato * Math.sin(DOIS_PI * 5.5 * t) * Math.min(1, t / 0.3));
    let s = osc1.proximo(fv);
    if (osc2) s = (s + osc2.proximo(fv * 2 ** (detune / 1200))) * 0.6;
    const c = corte + envCorte * Math.exp(-t / decCorte);
    s = filtro.processar(s, c, res);
    if (drive) s = saturar(s, drive);
    b[i] = s * adsr(t, dur, { ...env, r: liberacao });
  }
  return b;
}

/** Colchão (pad) com três serrilhadas desafinadas e filtro que respira devagar. */
export function colchao(taxa, f, { dur = 4, ataque = 1.2, liberacao = 1.8, corte = 1200, lfo = 0.12, profundidade = 0.35, forma = 'serra', semente = 1 } = {}) {
  const total = dur + liberacao;
  const b = amostras(taxa, total);
  const rnd = gerador(semente);
  const oscs = [-9, 0, 8].map((c) => ({ o: new Oscilador(taxa, forma, rnd()), r: 2 ** (c / 1200) }));
  const filtro = new FiltroSVF(taxa);
  const faseLfo = rnd() * DOIS_PI;
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    let s = 0;
    for (const { o, r } of oscs) s += o.proximo(f * r);
    const c = corte * (1 + profundidade * Math.sin(DOIS_PI * lfo * t + faseLfo));
    b[i] = filtro.processar(s / 3, c, 0.15) * adsr(t, dur, { a: ataque, d: 0.5, s: 0.85, r: liberacao });
  }
  return b;
}

/** Coral sintético ("aah"): serrilhada com vibrato passando por formantes de vogal. */
export function coral(taxa, f, { dur = 4, ataque = 1, liberacao = 1.5, vogal = 'a', semente = 3 } = {}) {
  const FORMANTES = { a: [730, 1090, 2440], o: [570, 840, 2410], u: [300, 870, 2240] };
  const total = dur + liberacao;
  const b = amostras(taxa, total);
  const rnd = gerador(semente);
  const osc = new Oscilador(taxa, 'serra', rnd());
  const osc2 = new Oscilador(taxa, 'serra', rnd());
  const filtros = FORMANTES[vogal].map(() => new FiltroSVF(taxa));
  const ganhos = [1, 0.5, 0.25];
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    const vib = 1 + 0.006 * Math.sin(DOIS_PI * 5.2 * t + rnd() * 0.02);
    const x = (osc.proximo(f * vib) + osc2.proximo(f * vib * 1.004)) * 0.5;
    let s = 0;
    FORMANTES[vogal].forEach((fc, k) => {
      s += filtros[k].processar(x, fc, 0.85, 'bp') * ganhos[k];
    });
    b[i] = s * adsr(t, dur, { a: ataque, d: 0.3, s: 0.9, r: liberacao });
  }
  return b;
}

/** Órgão de válvulas: senoides somadas (como registros) com trêmulo. */
export function orgao(taxa, f, { dur = 4, ataque = 0.25, liberacao = 0.6 } = {}) {
  const total = dur + liberacao;
  const b = amostras(taxa, total);
  const registros = [
    [0.5, 0.35],
    [1, 1],
    [2, 0.6],
    [3, 0.3],
    [4, 0.22],
    [6, 0.08],
  ];
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    let s = 0;
    for (const [m, a] of registros) s += a * Math.sin(DOIS_PI * f * m * t);
    const tremulo = 1 - 0.18 * (0.5 + 0.5 * Math.sin(DOIS_PI * 5.6 * t));
    b[i] = (s / 2.6) * tremulo * adsr(t, dur, { a: ataque, d: 0.2, s: 0.9, r: liberacao });
  }
  return b;
}

/**
 * Teremim: uma linha melódica contínua, com portamento entre as notas e vibrato.
 * `notas` = [{ nota, inicio, dur }] com tempos relativos ao começo do trecho.
 */
export function teremim(taxa, notas, { vibrato = 0.012, portamento = 0.12 } = {}) {
  const fim = Math.max(...notas.map((n) => n.inicio + n.dur)) + 0.6;
  const b = amostras(taxa, fim);
  let fase = 0;
  let fAtual = hz(notas[0].nota);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    const nota = notas.find((n) => t >= n.inicio && t < n.inicio + n.dur) ?? null;
    if (nota) fAtual += (hz(nota.nota) - fAtual) * Math.min(1, 1 / (portamento * taxa) * 4);
    const desde = nota ? t - nota.inicio : 0;
    const f = fAtual * (1 + vibrato * Math.min(1, desde / 0.4) * Math.sin(DOIS_PI * 6 * t));
    fase += f / taxa;
    let amp = 0;
    for (const n of notas) {
      const x = t - n.inicio;
      if (x >= -0.05 && x < n.dur + 0.5) amp = Math.max(amp, adsr(Math.max(0, x), n.dur, { a: 0.12, d: 0.2, s: 0.85, r: 0.45 }));
    }
    b[i] = (Math.sin(DOIS_PI * fase) + 0.08 * Math.sin(DOIS_PI * fase * 2)) * amp;
  }
  return b;
}

/** Ruído branco filtrado com envelope e corte que varia (vento, chuva, sopro). */
export function sopro(taxa, { dur = 1, de = 400, ate = 3000, res = 0.5, modo = 'bp', env = (t, d) => Math.sin((Math.PI * t) / d), semente = 9 } = {}) {
  const b = amostras(taxa, dur);
  const rnd = gerador(semente);
  const filtro = new FiltroSVF(taxa);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    const p = t / dur;
    const c = de * (ate / de) ** p;
    b[i] = filtro.processar(rnd() * 2 - 1, c, res, modo) * env(t, dur);
  }
  return b;
}

// ---------------------------------------------------------------- percussão

export function bumbo(taxa, { tom = 1, decaimento = 0.32, clique = 0.4 } = {}) {
  const b = amostras(taxa, decaimento * 2.2);
  let fase = 0;
  const rnd = gerador(5);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    const f = (48 + 110 * Math.exp(-t / 0.035)) * tom;
    fase += f / taxa;
    b[i] = Math.sin(DOIS_PI * fase) * Math.exp(-t / decaimento) + (t < 0.004 ? (rnd() * 2 - 1) * clique : 0);
  }
  return b;
}

export function caixa(taxa, { decaimento = 0.16, tom = 190, corpo = 0.5, semente = 8 } = {}) {
  const b = amostras(taxa, decaimento * 3);
  const rnd = gerador(semente);
  const f = new FiltroSVF(taxa);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    const r = f.processar(rnd() * 2 - 1, 2200, 0.3, 'bp') * 1.6 + (rnd() * 2 - 1) * 0.25;
    b[i] = r * Math.exp(-t / decaimento) + corpo * Math.sin(DOIS_PI * tom * t) * Math.exp(-t / 0.05);
  }
  return b;
}

export function chimbal(taxa, { aberto = false, semente = 4 } = {}) {
  const dec = aberto ? 0.22 : 0.035;
  const b = amostras(taxa, dec * 4);
  const rnd = gerador(semente);
  const f = new FiltroSVF(taxa);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    b[i] = f.processar(rnd() * 2 - 1, 7800, 0.2, 'hp') * Math.exp(-t / dec);
  }
  return b;
}

export function prato(taxa, { dur = 2.2, semente = 6 } = {}) {
  const b = amostras(taxa, dur);
  const rnd = gerador(semente);
  const f = new FiltroSVF(taxa);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    b[i] = f.processar(rnd() * 2 - 1, 5200, 0.1, 'hp') * Math.exp(-t / (dur * 0.35)) * Math.min(1, t / 0.002);
  }
  return b;
}

/** Tique de relógio: estalo curto e afinado. */
export function tique(taxa, { f = 2600, semente = 2 } = {}) {
  const b = amostras(taxa, 0.05);
  const rnd = gerador(semente);
  const flt = new FiltroSVF(taxa);
  for (let i = 0; i < b.length; i++) {
    const t = i / taxa;
    b[i] = (flt.processar(rnd() * 2 - 1, f, 0.8, 'bp') * 2 + Math.sin(DOIS_PI * f * 0.8 * t) * 0.4) * Math.exp(-t / 0.008);
  }
  return b;
}

// ---------------------------------------------------------------- mixagem final e gravação

/**
 * Ajusta o volume médio (RMS, em dBFS) sem deixar o pico estourar, aplica limitador suave
 * e faz entrada e saída em fade. Devolve o RMS final, para conferência.
 */
export function finalizar(faixa, { pico = 0.89, entrada = 0.02, saida = 0.5, rmsDb = -18 } = {}) {
  const { l, r, taxa, n } = faixa;
  let max = 0;
  let soma = 0;
  for (let i = 0; i < n; i++) {
    max = Math.max(max, Math.abs(l[i]), Math.abs(r[i]));
    soma += l[i] * l[i] + r[i] * r[i];
  }
  const rms = Math.sqrt(soma / (2 * n)) || 1e-9;
  const ganho = max > 0 ? Math.min(10 ** (rmsDb / 20) / rms, 1.4 / max) : 1;
  const ie = Math.round(entrada * taxa);
  const is = Math.round(saida * taxa);
  for (let i = 0; i < n; i++) {
    let g = ganho;
    if (i < ie) g *= i / ie;
    if (i > n - is) g *= (n - i) / is;
    l[i] = saturar(l[i] * g, 1.1) * pico;
    r[i] = saturar(r[i] * g, 1.1) * pico;
  }
  let final = 0;
  for (let i = 0; i < n; i++) final += l[i] * l[i] + r[i] * r[i];
  return 20 * Math.log10(Math.sqrt(final / (2 * n)) || 1e-9);
}

/** Normaliza um vetor mono para o pico desejado. */
export function normalizar(buf, pico = 0.85) {
  let max = 0;
  for (let i = 0; i < buf.length; i++) max = Math.max(max, Math.abs(buf[i]));
  const g = max > 0 ? pico / max : 1;
  for (let i = 0; i < buf.length; i++) buf[i] *= g;
  return buf;
}

const paraInt16 = (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767);

/** Grava WAV PCM de 16 bits. `canais` é [mono] ou [esquerda, direita]. */
export function salvarWav(caminho, canais, taxa) {
  const n = canais[0].length;
  const nc = canais.length;
  const out = Buffer.alloc(44 + n * 2 * nc);
  out.write('RIFF', 0);
  out.writeUInt32LE(36 + n * 2 * nc, 4);
  out.write('WAVE', 8);
  out.write('fmt ', 12);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(nc, 22);
  out.writeUInt32LE(taxa, 24);
  out.writeUInt32LE(taxa * 2 * nc, 28);
  out.writeUInt16LE(2 * nc, 32);
  out.writeUInt16LE(16, 34);
  out.write('data', 36);
  out.writeUInt32LE(n * 2 * nc, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < nc; c++) out.writeInt16LE(paraInt16(canais[c][i]), 44 + (i * nc + c) * 2);
  mkdirSync(dirname(caminho), { recursive: true });
  writeFileSync(caminho, out);
  return out.length;
}

/** Grava MP3 com o codificador LAME em JavaScript (@breezystack/lamejs). */
export async function salvarMp3(caminho, canais, taxa, kbps = 112) {
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const nc = canais.length;
  const enc = new Mp3Encoder(nc, taxa, kbps);
  const pcm = canais.map((c) => Int16Array.from(c, paraInt16));
  const partes = [];
  for (let i = 0; i < pcm[0].length; i += 1152) {
    const blocos = pcm.map((c) => c.subarray(i, i + 1152));
    partes.push(nc === 2 ? enc.encodeBuffer(blocos[0], blocos[1]) : enc.encodeBuffer(blocos[0]));
  }
  partes.push(enc.flush());
  const out = Buffer.concat(partes.map((p) => Buffer.from(p.buffer, p.byteOffset, p.length)));
  mkdirSync(dirname(caminho), { recursive: true });
  writeFileSync(caminho, out);
  return out.length;
}
