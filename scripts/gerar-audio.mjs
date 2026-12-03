/**
 * Gera toda a trilha sonora e os efeitos do jogo por síntese (ver scripts/lib/sintese.mjs).
 * Nada é copiado de terceiros: as músicas são compostas aqui, nota por nota, e os timbres
 * nascem de fórmulas. O grupo tem todos os direitos sobre o resultado.
 *
 *   node scripts/gerar-audio.mjs
 *
 * Saída: assets/audio/musica/*.mp3, assets/audio/efeitos/*.wav e o manifesto
 * src/services/audioGerado.ts (com a duração de cada música, usada nas transições).
 */
import { rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  adsr,
  biquad,
  bumbo,
  caixa,
  caixinha,
  chimbal,
  colchao,
  coral,
  dedilhar,
  ecoar,
  esmigalhar,
  Faixa,
  finalizar,
  FiltroSVF,
  gerador,
  hz,
  normalizar,
  Oscilador,
  orgao,
  piano,
  pianoEletrico,
  prato,
  reverberar,
  salvarMp3,
  salvarWav,
  saturar,
  semitons,
  serra,
  sino,
  sopro,
  teremim,
  tique,
} from './lib/sintese.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PASTA_MUSICA = join(RAIZ, 'assets', 'audio', 'musica');
const PASTA_EFEITOS = join(RAIZ, 'assets', 'audio', 'efeitos');
const TAXA = 32000;

// ---------------------------------------------------------------- instrumentos simples

function tomSuave(f, { dur = 2, a = 0.4, d = 0.3, s = 0.85, r = 0.8, forma = 'seno', vibrato = 0 } = {}) {
  const b = new Float32Array(Math.ceil((dur + r) * TAXA));
  const osc = new Oscilador(TAXA, forma);
  for (let i = 0; i < b.length; i++) {
    const t = i / TAXA;
    b[i] = osc.proximo(f * (1 + vibrato * Math.sin(2 * Math.PI * 5 * t))) * adsr(t, dur, { a, d, s, r });
  }
  return b;
}

function baixoSeno(f, dur, decaimento = 2.5) {
  const b = new Float32Array(Math.ceil((dur + 0.4) * TAXA));
  for (let i = 0; i < b.length; i++) {
    const t = i / TAXA;
    const env = Math.min(1, t / 0.03) * Math.exp(-t / decaimento) * (t > dur ? Math.max(0, 1 - (t - dur) / 0.4) : 1);
    b[i] = (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)) * env;
  }
  return b;
}

/** Duração de cada nota de uma linha em colcheias: segura enquanto vierem pausas (null). */
function linhaMelodica(compasso, passo) {
  const notas = [];
  compasso.forEach((n, i) => {
    if (!n) return;
    let k = 1;
    while (i + k < compasso.length && compasso[i + k] === null) k++;
    notas.push({ nota: n, inicio: i * passo, dur: k * passo * 0.92 });
  });
  return notas;
}

// ---------------------------------------------------------------- estrutura de uma música

const manifesto = [];

/**
 * Prepara barramentos (seco, reverberação, eco), chama `compor` e grava o MP3.
 * `tocar(buf, t, { pan, vol, reverb, eco })` coloca um trecho na mixagem.
 */
async function musica(nome, { bpm, compassos, batidas = 4, cauda = 4, sala = 0.86, molhado = 1, tempoEco, realimentacao = 0.42, semente = 1, rmsDb = -20 }, compor) {
  const b = 60 / bpm;
  const duracao = compassos * batidas * b + cauda;
  const seca = new Faixa(TAXA, duracao);
  const envioReverb = new Faixa(TAXA, duracao);
  const envioEco = new Faixa(TAXA, duracao);
  const ctx = {
    b,
    bpm,
    batidas,
    rnd: gerador(semente),
    compasso: (c) => c * batidas * b,
    tocar(buf, t, { pan = 0, vol = 1, reverb = 0.3, eco = 0 } = {}) {
      seca.colocar(t, buf, { pan, vol });
      if (reverb) envioReverb.colocar(t, buf, { pan, vol: vol * reverb });
      if (eco) envioEco.colocar(t, buf, { pan, vol: vol * eco });
    },
    tocarEstereo(l, r, t, { vol = 1, reverb = 0 } = {}) {
      seca.colocarEstereo(t, l, r, vol);
      if (reverb) envioReverb.colocarEstereo(t, l, r, vol * reverb);
    },
    faixa: () => new Faixa(TAXA, duracao),
  };
  compor(ctx);
  const eco = ecoar(envioEco.l, envioEco.r, TAXA, { tempo: tempoEco ?? b * 0.75, realimentacao });
  envioReverb.colocarEstereo(0, eco.l, eco.r, 0.4);
  const rv = reverberar(envioReverb.l, envioReverb.r, TAXA, { sala, amortecimento: 0.4 });
  seca.colocarEstereo(0, eco.l, eco.r, 1);
  seca.colocarEstereo(0, rv.l, rv.r, 3 * molhado);
  const rms = finalizar(seca, { pico: 0.86, entrada: 0.08, saida: Math.min(3.5, cauda), rmsDb });
  const bytes = await salvarMp3(join(PASTA_MUSICA, `${nome}.mp3`), [seca.l, seca.r], TAXA, 112);
  manifesto.push({ nome, duracao: Math.round(duracao * 100) / 100 });
  console.log(`musica/${nome}.mp3  ${duracao.toFixed(1)} s  ${rms.toFixed(1)} dBFS  ${(bytes / 1024).toFixed(0)} KB`);
}

const ACORDES = {
  Am: { notas: ['A3', 'C4', 'E4'], baixo: 'A2' },
  E: { notas: ['G#3', 'B3', 'E4'], baixo: 'E2' },
  Dm: { notas: ['D3', 'F3', 'A3'], baixo: 'D2' },
  G: { notas: ['G3', 'B3', 'D4'], baixo: 'G2' },
  C: { notas: ['C4', 'E4', 'G4'], baixo: 'C3' },
  F: { notas: ['F3', 'A3', 'C4'], baixo: 'F2' },
};

// ---------------------------------------------------------------- trilhas calmas

/** Noturno (título e mapa): o tema original do museu, agora em três voltas com piano e eco. */
async function noturno() {
  await musica('noturno', { bpm: 60, compassos: 12, cauda: 6, semente: 11, molhado: 1.1 }, (c) => {
    const acordes = [
      { notas: ['A3', 'C4', 'E4'], baixo: 'A2', arpejo: ['A3', 'E4', 'A4', 'C5', 'E5', 'C5', 'A4', 'E4'] },
      { notas: ['F3', 'A3', 'C4'], baixo: 'F2', arpejo: ['F3', 'C4', 'F4', 'A4', 'C5', 'A4', 'F4', 'C4'] },
      { notas: ['C3', 'E3', 'G3'], baixo: 'C2', arpejo: ['C4', 'G4', 'C5', 'E5', 'G5', 'E5', 'C5', 'G4'] },
      { notas: ['G3', 'B3', 'D4'], baixo: 'E2', arpejo: ['E3', 'B3', 'D4', 'G4', 'B4', 'G4', 'D4', 'B3'] },
    ];
    const melodia = ['E5', null, 'A5', 'C6', 'B5', null, 'A5', 'E5', 'F5', null, 'C6', 'A5', 'G5', null, 'E5', 'D5'];
    c.tocar(sopro(TAXA, { dur: 54, de: 300, ate: 900, res: 0.3, env: (t) => 0.5 + 0.5 * Math.sin(t * 0.21) * Math.sin(t * 0.07 + 1), semente: 3 }), 0, { vol: 0.035, reverb: 0.4 });
    for (let ciclo = 0; ciclo < 3; ciclo++) {
      acordes.forEach((a, k) => {
        const t = (ciclo * 4 + k) * 4;
        a.notas.forEach((n, j) => {
          c.tocar(tomSuave(hz(n), { dur: 4, a: 1.4, r: 1.6 }), t, { pan: (j - 1) * 0.35, vol: 0.12, reverb: 0.5 });
          c.tocar(colchao(TAXA, hz(n), { dur: 4, ataque: 1.6, liberacao: 2, corte: 850, forma: 'triangulo', semente: j + k * 3 }), t, { pan: (j - 1) * 0.7, vol: 0.09, reverb: 0.5 });
        });
        c.tocar(baixoSeno(hz(a.baixo), 3.6), t, { vol: 0.32, reverb: 0.15 });
        if (ciclo === 1) {
          a.arpejo.forEach((n, i) => c.tocar(piano(TAXA, hz(n), { dur: 1.2, brilho: 0.6 }), t + i * 0.5, { pan: -0.3 + (i % 4) * 0.2, vol: 0.13, reverb: 0.45, eco: 0.15 }));
        }
      });
      melodia.forEach((n, i) => {
        if (!n) return;
        const t = ciclo * 16 + i;
        if (ciclo === 2) {
          c.tocar(piano(TAXA, hz(n) / 2, { dur: 1.4 }), t, { vol: 0.3, reverb: 0.45 });
          if (i % 4 === 2) c.tocar(caixinha(TAXA, hz(n) * 2, { dur: 2 }), t + 0.5, { pan: 0.5, vol: 0.06, reverb: 0.7, eco: 0.4 });
        } else {
          c.tocar(caixinha(TAXA, hz(n)), t, { pan: ciclo ? 0.15 : -0.1, vol: 0.22, reverb: 0.55, eco: 0.3 });
          if (ciclo === 1 && i % 2 === 0) c.tocar(caixinha(TAXA, semitons(n, -3)), t, { pan: -0.4, vol: 0.08, reverb: 0.6 });
        }
      });
    }
    ['A3', 'C4', 'E4'].forEach((n, j) => c.tocar(tomSuave(hz(n), { dur: 4, a: 1, r: 2.5 }), 48, { pan: (j - 1) * 0.4, vol: 0.12, reverb: 0.6 }));
    c.tocar(baixoSeno(hz('A2'), 4, 3), 48, { vol: 0.3 });
    c.tocar(caixinha(TAXA, hz('A6'), { dur: 3, decaimento: 1.6 }), 48.5, { vol: 0.12, reverb: 0.8, eco: 0.5 });
  });
}

/** Lanterna (prólogo e mapa): suspense tranquilo em ré menor, piano de feltro e batimento distante. */
async function lanterna() {
  await musica('lanterna', { bpm: 70, compassos: 16, cauda: 5, semente: 23, molhado: 1.15 }, (c) => {
    const { b } = c;
    const acordes = [
      { notas: ['D3', 'F3', 'A3', 'E4'], baixo: 'D2', motivo: [[1, 'A4'], [2, 'D5'], [4, 'F5'], [6, 'E5'], [8, 'D5'], [11, 'A4'], [12, 'C5']] },
      { notas: ['Bb2', 'D3', 'F3', 'A3'], baixo: 'Bb1', motivo: [[1, 'F4'], [2, 'Bb4'], [4, 'D5'], [6, 'C5'], [8, 'A4'], [12, 'F4']] },
      { notas: ['G2', 'Bb2', 'D3', 'A3'], baixo: 'G1', motivo: [[1, 'D4'], [2, 'G4'], [4, 'Bb4'], [6, 'A4'], [8, 'D5'], [10, 'C5'], [12, 'Bb4']] },
      { notas: ['A2', 'D3', 'E3', 'G3'], baixo: 'A1', resolve: ['A2', 'C#3', 'E3', 'G3'], motivo: [[1, 'E4'], [2, 'A4'], [4, 'D5'], [6, 'C#5'], [10, 'E5'], [13, 'A4']] },
    ];
    c.tocar(tomSuave(hz('D2'), { dur: 56, a: 4, r: 4, forma: 'triangulo' }), 0, { vol: 0.07, reverb: 0.3 });
    c.tocar(tomSuave(hz('A2'), { dur: 56, a: 6, r: 4 }), 0, { vol: 0.06, reverb: 0.3 });
    c.tocar(sopro(TAXA, { dur: 60, de: 200, ate: 700, res: 0.35, env: (t) => 0.4 + 0.6 * Math.abs(Math.sin(t * 0.13)), semente: 8 }), 0, { vol: 0.03, reverb: 0.5 });
    for (let slot = 0; slot < 8; slot++) {
      const a = acordes[slot % 4];
      const t = c.compasso(slot * 2);
      const metade = 4 * b;
      a.notas.forEach((n, j) => c.tocar(colchao(TAXA, hz(n), { dur: a.resolve ? metade : 8 * b, ataque: 2, liberacao: 2.5, corte: 650, semente: slot * 4 + j }), t, { pan: (j - 1.5) * 0.4, vol: 0.075, reverb: 0.55 }));
      if (a.resolve) a.resolve.forEach((n, j) => c.tocar(colchao(TAXA, hz(n), { dur: metade, ataque: 0.8, liberacao: 2.5, corte: 700, semente: 40 + j }), t + metade, { pan: (j - 1.5) * 0.4, vol: 0.075, reverb: 0.55 }));
      c.tocar(baixoSeno(hz(a.baixo), 7 * b, 3.5), t, { vol: 0.22 });
      const segundaVolta = slot >= 4;
      a.motivo.forEach(([pos, nota], k) => {
        if (!segundaVolta && slot < 2 && k % 2 === 1) return;
        const n = segundaVolta && k === 2 ? semitons(nota, 12) : hz(nota);
        c.tocar(piano(TAXA, n, { dur: 1.6, brilho: 0.55 }), t + (pos - 1) * (b / 2), { pan: -0.2 + k * 0.08, vol: 0.2, reverb: 0.5, eco: segundaVolta ? 0.18 : 0.08 });
      });
      if (slot >= 4 && slot <= 6) {
        for (let k = 0; k < 2; k++) {
          const tb = c.compasso(slot * 2 + k);
          c.tocar(bumbo(TAXA, { tom: 0.6, decaimento: 0.45, clique: 0 }), tb, { vol: 0.3, reverb: 0.15 });
          c.tocar(bumbo(TAXA, { tom: 0.55, decaimento: 0.4, clique: 0 }), tb + 0.28, { vol: 0.18, reverb: 0.15 });
        }
      }
      if (slot % 2 === 1) c.tocar(sino(TAXA, hz(['A6', 'F6', 'D7', 'A6'][Math.floor(slot / 2)]), { dur: 4, decaimento: 2.4, razao: 1.4, indice: 0.8 }), t + 6 * b, { pan: 0.6 - slot * 0.12, vol: 0.06, reverb: 0.85, eco: 0.3 });
    }
  });
}

/** Era 1 (Engrenagens): valsa de caixinha de música com tique-taque de relógio. */
async function era1() {
  const sequencia = ['Am', 'E', 'Am', 'Dm', 'G', 'C', 'F', 'E', 'Am', 'E', 'Am', 'Dm', 'G', 'C', 'Dm', 'E', 'F', 'G', 'C', 'Am', 'Dm', 'E', 'Am', 'Am'];
  const melodia = [
    ['E5', 'A5', 'B5'], ['C6', 'B5', 'G#5'], ['A5', 'E5', 'C5'], ['D5', 'F5', 'A5'], ['G5', 'F5', 'D5'], ['E5', 'G5', 'C6'], ['A5', ['G5', 'F5'], 'E5'], ['E5', null, 'G#5'],
    ['A5', 'C6', 'E6'], ['D6', 'C6', 'B5'], ['C6', 'A5', 'E5'], ['F5', 'A5', 'D6'], ['B5', 'G5', 'D5'], ['C6', ['E6', 'D6'], 'C6'], ['F5', 'E5', 'D5'], ['B4', null, 'E5'],
    ['A5', 'C6', 'F6'], ['G5', 'B5', 'D6'], ['E6', 'D6', 'C6'], ['C6', 'B5', 'A5'], ['A5', 'F5', 'D5'], ['G#5', 'B5', 'E6'], ['A5', null, 'E5'], ['A4', null, null],
  ];
  await musica('era1', { bpm: 84, compassos: 24, batidas: 3, cauda: 4.5, semente: 31, sala: 0.8 }, (c) => {
    const { b } = c;
    sequencia.forEach((nome, k) => {
      const a = ACORDES[nome];
      const t = c.compasso(k);
      c.tocar(colchao(TAXA, hz(a.baixo), { dur: 3 * b * 0.9, ataque: 0.12, liberacao: 0.5, corte: 520, semente: k }), t, { pan: -0.2, vol: 0.17, reverb: 0.3 });
      c.tocar(dedilhar(TAXA, hz(a.baixo) / 2, { dur: 1.5, brilho: 0.3 }), t, { vol: 0.12 });
      [1, 2].forEach((batida) =>
        a.notas.forEach((n, j) => c.tocar(dedilhar(TAXA, hz(n), { dur: 0.9, brilho: 0.45, decaimento: 0.993, semente: k * 7 + j + batida }), t + batida * b, { pan: 0.25 + j * 0.1, vol: 0.06, reverb: 0.3 })),
      );
      for (let batida = 0; batida < 3; batida++) c.tocar(tique(TAXA, { f: batida % 2 ? 2000 : 2700, semente: k * 3 + batida }), t + batida * b, { pan: batida % 2 ? 0.45 : -0.45, vol: 0.05, reverb: 0.15 });
      melodia[k].forEach((nota, batida) => {
        const partes = Array.isArray(nota) ? nota : [nota];
        partes.forEach((n, p) => {
          if (!n) return;
          const tn = t + batida * b + p * (b / partes.length);
          if (k >= 16) {
            c.tocar(piano(TAXA, hz(n), { dur: b * 1.4, brilho: 0.7 }), tn, { vol: 0.26, reverb: 0.4 });
            c.tocar(caixinha(TAXA, hz(n) * 2, { dur: 1.6 }), tn, { pan: 0.4, vol: 0.06, reverb: 0.6, eco: 0.25 });
          } else {
            c.tocar(caixinha(TAXA, hz(n)), tn, { pan: -0.05, vol: 0.21, reverb: 0.5, eco: 0.22 });
          }
        });
      });
    });
  });
}

/** Era 2 (Válvulas): teremim misterioso sobre órgão de válvulas, chiado de fita e bipes. */
async function era2() {
  const sequencia = ['Em', 'Cmaj7', 'Am7', 'B7'];
  const VOZES = {
    Em: { notas: ['E3', 'G3', 'B3'], baixo: 'E2' },
    Cmaj7: { notas: ['C3', 'E3', 'G3', 'B3'], baixo: 'C2' },
    Am7: { notas: ['A2', 'C3', 'E3', 'G3'], baixo: 'A1' },
    B7: { notas: ['B2', 'D#3', 'F#3', 'A3'], baixo: 'B1' },
  };
  const tema = {
    1: [['B4', 0, 2], ['E5', 2, 2]],
    2: [['C5', 0, 3], ['B4', 3, 1]],
    3: [['A4', 0, 2], ['F#4', 2, 2]],
    4: [['G4', 0, 3], ['E4', 3, 1]],
    5: [['G4', 0, 1], ['B4', 1, 1], ['E5', 2, 2]],
    6: [['G5', 0, 2], ['E5', 2, 2]],
    7: [['D#5', 0, 4]],
    9: [['E5', 0, 2], ['G5', 2, 2]],
    10: [['A5', 0, 3], ['G5', 3, 1]],
    11: [['F#5', 0, 2], ['D#5', 2, 2]],
    12: [['E5', 0, 4]],
    13: [['B4', 0, 2], ['C5', 2, 2]],
    14: [['A4', 0, 2], ['B4', 2, 2]],
    15: [['B4', 0, 2], ['F#4', 2, 2]],
  };
  await musica('era2', { bpm: 66, compassos: 16, cauda: 5, semente: 47, molhado: 1.2 }, (c) => {
    const { b, rnd } = c;
    for (let k = 0; k < 16; k++) {
      const v = VOZES[sequencia[k % 4]];
      const t = c.compasso(k);
      v.notas.forEach((n, j) => c.tocar(orgao(TAXA, hz(n), { dur: 4 * b * 0.95, ataque: 0.5, liberacao: 0.9 }), t, { pan: (j - 1.5) * 0.35, vol: 0.075, reverb: 0.45 }));
      c.tocar(tomSuave(hz(v.baixo), { dur: 4 * b, a: 0.3, r: 0.8 }), t, { vol: 0.22, reverb: 0.1 });
      if (rnd() > 0.35) {
        const pent = ['E6', 'G6', 'A6', 'B6', 'D7', 'E7'];
        for (let q = 0; q < 2 + Math.floor(rnd() * 3); q++) {
          c.tocar(sino(TAXA, hz(pent[Math.floor(rnd() * pent.length)]), { dur: 0.4, decaimento: 0.07, razao: 1, indice: 0.4 }), t + rnd() * 4 * b, { pan: rnd() * 1.6 - 0.8, vol: 0.05, reverb: 0.5, eco: 0.35 });
        }
      }
    }
    const linha = [];
    Object.entries(tema).forEach(([compasso, notas]) => notas.forEach(([nota, ini, dur]) => linha.push({ nota, inicio: (Number(compasso) * 4 + ini) * b, dur: dur * b * 0.95 })));
    c.tocar(teremim(TAXA, linha, { vibrato: 0.014, portamento: 0.16 }), 0, { pan: 0.1, vol: 0.17, reverb: 0.6, eco: 0.3 });
    c.tocar(sopro(TAXA, { dur: 63, de: 5000, ate: 5000, res: 0, modo: 'lp', env: () => 1, semente: 5 }), 0, { vol: 0.012, reverb: 0 });
    c.tocar(tomSuave(60, { dur: 63, a: 2, r: 2 }), 0, { vol: 0.012 });
  });
}

/** Era 3 (Terminais): arpejo analógico gelado, coral distante e flocos de neve em sinos. */
async function era3() {
  const VOZES = [
    { notas: ['F#3', 'A3', 'C#4'], baixo: 'F#2', arpejo: ['F#4', 'A4', 'C#5', 'F#5'] },
    { notas: ['D3', 'F#3', 'A3'], baixo: 'D2', arpejo: ['D4', 'F#4', 'A4', 'D5'] },
    { notas: ['C#3', 'E3', 'A3'], baixo: 'A1', arpejo: ['A3', 'C#4', 'E4', 'A4'] },
    { notas: ['E3', 'G#3', 'B3'], baixo: 'E2', arpejo: ['E4', 'G#4', 'B4', 'E5'] },
  ];
  await musica('era3', { bpm: 92, compassos: 20, cauda: 4.5, semente: 59, tempoEco: (60 / 92) * 0.75, realimentacao: 0.5 }, (c) => {
    const { b, rnd } = c;
    const padrao = [0, 1, 2, 3, 2, 1, 0, 2, 3, 2, 1, 0, 1, 2, 3, 1];
    for (let k = 0; k < 20; k++) {
      const v = VOZES[k % 4];
      const t = c.compasso(k);
      v.notas.forEach((n, j) => {
        c.tocar(coral(TAXA, hz(n), { dur: 4 * b, ataque: 1.2, liberacao: 1.4, vogal: 'u', semente: k * 3 + j }), t, { pan: (j - 1) * 0.6, vol: 0.05, reverb: 0.6 });
        c.tocar(colchao(TAXA, hz(n), { dur: 4 * b, ataque: 1, liberacao: 1.5, corte: 1000, forma: 'triangulo', semente: k + j }), t, { pan: (1 - j) * 0.5, vol: 0.05, reverb: 0.5 });
      });
      if (k >= 2) {
        const abertura = k < 14 ? 600 + (k - 2) * 140 : 2280 - (k - 14) * 220;
        padrao.forEach((idx, s) =>
          c.tocar(serra(TAXA, hz(v.arpejo[idx]), { dur: b / 4, liberacao: 0.12, corte: abertura, envCorte: 900, decCorte: 0.06, res: 0.45 }), t + s * (b / 4), { pan: s % 2 ? 0.3 : -0.3, vol: 0.06, reverb: 0.3, eco: 0.35 }),
        );
      }
      if (k >= 4) for (let e = 0; e < 8; e++) c.tocar(serra(TAXA, hz(v.baixo), { dur: b / 2 * 0.7, liberacao: 0.05, corte: 380, envCorte: 500, decCorte: 0.05, res: 0.2 }), t + e * (b / 2), { vol: 0.16, reverb: 0.05 });
      if (k >= 8 && k < 18) for (let e = 0; e < 4; e++) c.tocar(chimbal(TAXA, { semente: k * 4 + e }), t + e * b + b / 2, { pan: 0.3, vol: 0.045, reverb: 0.1 });
      if (k % 2 === 0) {
        const flocos = ['F#6', 'A6', 'B6', 'C#7', 'E7'];
        c.tocar(sino(TAXA, hz(flocos[Math.floor(rnd() * flocos.length)]), { dur: 3, decaimento: 1.5, razao: 1.41, indice: 0.7 }), t + rnd() * 3 * b, { pan: rnd() * 1.6 - 0.8, vol: 0.05, reverb: 0.9, eco: 0.3 });
      }
    }
  });
}

/** Era 4 (Conexão): lo-fi dos anos 90 com piano elétrico, batida suave, chiado de vinil e um modem distante. */
async function era4() {
  const VOZES = [
    { notas: ['F3', 'A3', 'C4', 'E4'], baixo: 'D2' },
    { notas: ['F3', 'B3', 'E4', 'A4'], baixo: 'G2' },
    { notas: ['E3', 'G3', 'B3', 'D4'], baixo: 'C2' },
    { notas: ['C4', 'E4', 'G4', 'B4'], baixo: 'A1' },
  ];
  const melodia = [
    ['A4', null, 'C5', null, 'D5', null, 'E5', null],
    ['D5', null, null, 'B4', null, 'G4', null, null],
    ['E5', null, 'G5', null, 'E5', 'D5', 'B4', null],
    ['C5', null, null, null, 'A4', null, null, null],
  ];
  await musica('era4', { bpm: 80, compassos: 16, cauda: 4, semente: 71, sala: 0.7, molhado: 0.8 }, (c) => {
    const { b, rnd } = c;
    const bateria = c.faixa();
    const swing = (oitavo) => (oitavo % 2 ? 0.08 * b : 0);
    for (let k = 0; k < 16; k++) {
      const v = VOZES[k % 4];
      const t = c.compasso(k);
      [[0, 1.3], [2.5, 1.2]].forEach(([pos, dur]) =>
        v.notas.forEach((n, j) => c.tocar(pianoEletrico(TAXA, hz(n), { dur: dur * b }), t + pos * b + j * 0.012, { pan: Math.sin(t + j) * 0.5, vol: 0.085, reverb: 0.35 })),
      );
      [[0, 1.4, 0], [2.5, 0.45, 7], [3, 0.9, 0]].forEach(([pos, dur, st]) => c.tocar(baixoSeno(semitons(v.baixo, st), dur * b, 1.2), t + pos * b, { vol: 0.3, reverb: 0 }));
      if (k >= 2) {
        [0, 2.5].forEach((pos) => bateria.colocar(t + pos * b, bumbo(TAXA, { tom: 0.9, decaimento: 0.28, clique: 0.15 }), { vol: 0.5 }));
        [1, 3].forEach((pos) => bateria.colocar(t + pos * b, caixa(TAXA, { decaimento: 0.12, tom: 210, corpo: 0.35, semente: k + pos }), { vol: 0.3, pan: 0.05 }));
        for (let o = 0; o < 8; o++) bateria.colocar(t + o * (b / 2) + swing(o), chimbal(TAXA, { semente: k * 8 + o }), { vol: o % 2 ? 0.08 : 0.12, pan: 0.25 });
      }
      if (k >= 8) {
        linhaMelodica(melodia[k % 4], b / 2).forEach(({ nota, inicio, dur }) =>
          c.tocar(sino(TAXA, hz(nota), { dur: dur + 1.2, decaimento: 0.8, razao: 2, indice: 0.9 }), t + inicio, { pan: -0.2, vol: 0.11, reverb: 0.4, eco: 0.3 }),
        );
      }
      if (k === 4 || k === 12) {
        for (let q = 0; q < 10; q++) {
          const f = q % 2 ? 2100 : 1200 + rnd() * 300;
          c.tocar(tomSuave(f, { dur: 0.04, a: 0.003, r: 0.02, forma: 'quadrada' }), t + 2 * b + q * 0.05, { pan: 0.7, vol: 0.022, reverb: 0.5 });
        }
      }
    }
    biquad(bateria.l, TAXA, 'lp', 3800);
    biquad(bateria.r, TAXA, 'lp', 3800);
    c.tocarEstereo(bateria.l, bateria.r, 0, { vol: 1, reverb: 0.1 });
    const chiado = new Float32Array(Math.ceil(52 * TAXA));
    for (let i = 0; i < chiado.length; i++) chiado[i] = (rnd() * 2 - 1) * 0.04 + (rnd() < 6 / TAXA ? (rnd() * 2 - 1) * 0.9 : 0);
    biquad(chiado, TAXA, 'lp', 6000);
    c.tocar(chiado, 0, { vol: 0.05, reverb: 0 });
  });
}

/** Era 5 (Neural): arpejos de vidro, colchão largo e um pulso grave como o coração da rede. */
async function era5() {
  const VOZES = [
    { notas: ['Ab3', 'C4', 'Eb4', 'G4'], baixo: 'Ab2', arpejo: ['Ab4', 'C5', 'Eb5', 'G5', 'C6', 'Eb6'] },
    { notas: ['Bb3', 'D4', 'F4'], baixo: 'Ab2', arpejo: ['Bb4', 'D5', 'F5', 'Ab5', 'D6', 'F6'] },
    { notas: ['F3', 'Ab3', 'C4', 'G4'], baixo: 'F2', arpejo: ['F4', 'Ab4', 'C5', 'G5', 'Ab5', 'C6'] },
    { notas: ['Eb3', 'F3', 'Bb3'], baixo: 'Eb2', arpejo: ['Eb4', 'F4', 'Bb4', 'Eb5', 'F5', 'Bb5'] },
  ];
  const tema = [
    ['C5', null, null, 'Eb5', null, null, 'G5', null],
    ['F5', null, null, null, 'D5', null, null, null],
    ['C5', null, 'Ab4', null, 'G4', null, null, null],
    ['Bb4', null, null, null, null, null, null, null],
  ];
  await musica('era5', { bpm: 72, compassos: 16, cauda: 5, semente: 83, molhado: 1.25, realimentacao: 0.55 }, (c) => {
    const { b } = c;
    for (let k = 0; k < 16; k++) {
      const v = VOZES[k % 4];
      const t = c.compasso(k);
      v.notas.forEach((n, j) => {
        c.tocar(colchao(TAXA, hz(n), { dur: 4 * b, ataque: 1.4, liberacao: 2.2, corte: 1400, lfo: 0.08, semente: k * 5 + j }), t, { pan: (j - 1.5) * 0.5, vol: 0.06, reverb: 0.6 });
        if (j < 2) c.tocar(coral(TAXA, hz(n), { dur: 4 * b, ataque: 1.5, liberacao: 2, vogal: 'a', semente: k + j }), t, { pan: j ? 0.6 : -0.6, vol: 0.035, reverb: 0.7 });
      });
      c.tocar(baixoSeno(hz(v.baixo), 4 * b, 3), t, { vol: 0.2 });
      if (k >= 1) {
        for (let o = 0; o < 8; o++) {
          const n = v.arpejo[(o + k) % v.arpejo.length];
          c.tocar(sino(TAXA, hz(n), { dur: 2, decaimento: 0.7, razao: 2, indice: 1 }), t + o * (b / 2), { pan: o % 2 ? 0.55 : -0.55, vol: 0.055, reverb: 0.5, eco: 0.45 });
        }
      }
      if (k >= 4) c.tocar(bumbo(TAXA, { tom: 0.55, decaimento: 0.6, clique: 0 }), t, { vol: 0.25, reverb: 0.2 });
      if (k % 4 === 3) c.tocar(sopro(TAXA, { dur: 4 * b, de: 300, ate: 3200, res: 0.4, env: (x, d) => (x / d) ** 2, semente: k }), t, { vol: 0.06, reverb: 0.5 });
      if (k >= 8) {
        linhaMelodica(tema[k % 4], b / 2).forEach(({ nota, inicio, dur }) => c.tocar(piano(TAXA, hz(nota), { dur: dur + 0.5, brilho: 0.8 }), t + inicio, { pan: 0.1, vol: 0.2, reverb: 0.5, eco: 0.25 }));
      }
    }
  });
}

/** Amanhecer (epílogo, certificado e créditos): o tema do museu em tom maior, com pássaros. */
async function amanhecer() {
  const VOZES = [
    { notas: ['C3', 'E3', 'G3'], baixo: 'C2', arpejo: ['C4', 'G4', 'C5', 'E5', 'G5', 'E5', 'C5', 'G4'] },
    { notas: ['G3', 'B3', 'D4'], baixo: 'B1', arpejo: ['B3', 'G4', 'B4', 'D5', 'G5', 'D5', 'B4', 'G4'] },
    { notas: ['A3', 'C4', 'E4'], baixo: 'A1', arpejo: ['A3', 'E4', 'A4', 'C5', 'E5', 'C5', 'A4', 'E4'] },
    { notas: ['F3', 'A3', 'C4'], baixo: 'F1', arpejo: ['F3', 'C4', 'F4', 'A4', 'C5', 'A4', 'F4', 'C4'] },
    { notas: ['C3', 'E3', 'G3'], baixo: 'C2', arpejo: ['C4', 'G4', 'C5', 'E5', 'G5', 'E5', 'C5', 'G4'] },
    { notas: ['G3', 'B3', 'D4'], baixo: 'G1', arpejo: ['G3', 'D4', 'G4', 'B4', 'D5', 'B4', 'G4', 'D4'] },
    { notas: ['F3', 'A3', 'C4'], baixo: 'F1', arpejo: ['F3', 'C4', 'F4', 'A4', 'C5', 'A4', 'F4', 'C4'] },
    { notas: ['C3', 'F3', 'G3'], baixo: 'C2', arpejo: ['C4', 'F4', 'G4', 'C5', 'E5', 'C5', 'G4', 'E4'] },
  ];
  const tema = [['E5', 'G5', 'C6'], ['B5', 'G5', 'D5'], ['C6', 'A5', 'E5'], ['F5', 'A5', 'C6'], ['E6', 'D6', 'C6'], ['B5', 'G5', 'D5'], ['A5', 'G5', 'F5'], ['E5', null, null]];
  await musica('amanhecer', { bpm: 76, compassos: 16, cauda: 5, semente: 97 }, (c) => {
    const { b, rnd } = c;
    for (let k = 0; k < 16; k++) {
      const v = VOZES[k % 8];
      const t = c.compasso(k);
      v.notas.forEach((n, j) => c.tocar(colchao(TAXA, hz(n), { dur: 4 * b, ataque: 1, liberacao: 1.6, corte: 1600, semente: k * 3 + j }), t, { pan: (j - 1) * 0.6, vol: 0.06, reverb: 0.5 }));
      c.tocar(baixoSeno(hz(v.baixo), 4 * b, 3), t, { vol: 0.24 });
      v.arpejo.forEach((n, o) => c.tocar(piano(TAXA, hz(n), { dur: 2 * b, brilho: 0.7 }), t + o * (b / 2), { pan: -0.4 + o * 0.1, vol: 0.14, reverb: 0.4 }));
      if (k >= 8) {
        tema[k % 8].forEach((n, q) => {
          if (n) c.tocar(caixinha(TAXA, hz(n), { dur: 2.4 }), t + (q === 0 ? 0 : q + 1) * b, { pan: 0.1, vol: 0.2, reverb: 0.5, eco: 0.28 });
        });
      }
      if ([1, 4, 9, 13].includes(k)) {
        for (let p = 0; p < 2 + Math.floor(rnd() * 3); p++) {
          const inicio = t + rnd() * 2 * b;
          const pio = new Float32Array(Math.ceil(0.07 * TAXA));
          let fase = 0;
          const f0 = 2800 + rnd() * 800;
          for (let i = 0; i < pio.length; i++) {
            const x = i / pio.length;
            fase += (f0 + 1600 * x) / TAXA;
            pio[i] = Math.sin(2 * Math.PI * fase) * Math.sin(Math.PI * x);
          }
          c.tocar(pio, inicio + p * 0.11, { pan: rnd() * 1.4 - 0.7, vol: 0.03, reverb: 0.5 });
        }
      }
    }
  });
}

// ---------------------------------------------------------------- trilhas de luta

/** Duelo I (Embate): 140 bpm, lá menor, solo heroico e bateria completa. */
async function duelo1() {
  const VOZES = [
    { raiz: 'A2', notas: ['A3', 'C4', 'E4'], arpejo: ['A4', 'C5', 'E5', 'A5'] },
    { raiz: 'F2', notas: ['F3', 'A3', 'C4'], arpejo: ['F4', 'A4', 'C5', 'F5'] },
    { raiz: 'G2', notas: ['G3', 'B3', 'D4'], arpejo: ['G4', 'B4', 'D5', 'G5'] },
    { raiz: 'E2', notas: ['E3', 'G#3', 'B3'], arpejo: ['E4', 'G#4', 'B4', 'E5'] },
  ];
  const frases = [
    [['A4', null, 'C5', null, 'E5', null, 'D5', 'C5'], ['C5', null, 'A4', null, 'F4', null, 'A4', 'C5'], ['D5', null, 'B4', null, 'G4', null, 'B4', 'D5'], ['E5', null, null, null, 'G#4', null, 'B4', null]],
    [['A5', null, 'G5', 'E5', null, 'C5', 'D5', 'E5'], ['F5', null, 'E5', 'C5', null, 'A4', 'C5', 'D5'], ['G5', null, 'F5', 'D5', null, 'B4', 'C5', 'D5'], ['E5', null, 'D5', null, 'C5', null, 'B4', null]],
  ];
  await musica('duelo1', { bpm: 140, compassos: 32, cauda: 2.5, semente: 101, sala: 0.6, molhado: 0.6, rmsDb: -17 }, (c) => {
    const { b } = c;
    const oitavo = b / 2;
    for (let k = 0; k < 32; k++) {
      const v = VOZES[k % 4];
      const t = c.compasso(k);
      const secao = k < 4 ? 'intro' : k < 12 ? 'A' : k < 20 ? 'B' : k < 28 ? 'A2' : 'quebra';
      const padraoBaixo = [0, 0, 12, 0, 0, 12, 7, 12];
      if (secao !== 'quebra') {
        padraoBaixo.forEach((st, o) => c.tocar(serra(TAXA, semitons(v.raiz, st), { dur: oitavo * 0.8, liberacao: 0.04, corte: 450, envCorte: 1600, decCorte: 0.07, res: 0.35, drive: 1.6, detune: 8 }), t + o * oitavo, { vol: 0.2, reverb: 0.05 }));
      } else {
        c.tocar(colchao(TAXA, hz(v.raiz), { dur: 4 * b, ataque: 0.1, liberacao: 0.5, corte: 700 }), t, { vol: 0.2 });
      }
      const chutes = secao === 'quebra' ? [0] : [0, 1.5, 2];
      chutes.forEach((pos) => c.tocar(bumbo(TAXA, { tom: 1.1, decaimento: 0.25, clique: 0.5 }), t + pos * b, { vol: 0.72, reverb: 0.05 }));
      if (secao !== 'quebra') [1, 3].forEach((pos) => c.tocar(caixa(TAXA, { semente: k * 2 + pos }), t + pos * b, { vol: 0.42, reverb: 0.2 }));
      const divisoes = secao === 'B' || secao === 'A2' ? 16 : 8;
      if (secao !== 'quebra') for (let h = 0; h < divisoes; h++) c.tocar(chimbal(TAXA, { semente: k * 16 + h }), t + h * (4 * b / divisoes), { pan: 0.3, vol: h % 2 ? 0.07 : 0.11, reverb: 0.05 });
      if ([4, 12, 20, 28].includes(k)) c.tocar(prato(TAXA, { dur: 2.4, semente: k }), t, { pan: -0.3, vol: 0.22, reverb: 0.3 });
      if (secao === 'A' || secao === 'A2') {
        const frase = frases[Math.floor((k - (secao === 'A' ? 4 : 20)) / 4) % 2][k % 4];
        linhaMelodica(frase, oitavo).forEach(({ nota, inicio, dur }) => {
          const f = hz(nota) * (secao === 'A2' ? 2 : 1);
          c.tocar(serra(TAXA, f, { dur, liberacao: 0.12, corte: 2400, envCorte: 1500, decCorte: 0.2, res: 0.2, forma: 'quadrada', detune: 9, vibrato: 0.006, env: { a: 0.01, d: 0.2, s: 0.75, r: 0.1 } }), t + inicio, { pan: 0.05, vol: 0.12, reverb: 0.25, eco: 0.2 });
        });
      }
      if (secao === 'B') {
        for (let s = 0; s < 16; s++) c.tocar(serra(TAXA, hz(v.arpejo[s % 4]), { dur: b / 4 * 0.8, liberacao: 0.05, corte: 1400, envCorte: 1800, decCorte: 0.05, res: 0.4 }), t + s * (b / 4), { pan: s % 2 ? 0.4 : -0.4, vol: 0.06, reverb: 0.1, eco: 0.15 });
        [1, 3, 5, 7].forEach((o) => v.notas.forEach((n) => c.tocar(serra(TAXA, hz(n), { dur: 0.1, liberacao: 0.06, corte: 1600, envCorte: 2500, decCorte: 0.06, res: 0.2, detune: 12 }), t + o * oitavo, { vol: 0.05, reverb: 0.15 })));
      }
      if (secao === 'A' || secao === 'A2' || secao === 'quebra') v.notas.forEach((n, j) => c.tocar(colchao(TAXA, hz(n), { dur: 4 * b, ataque: 0.3, liberacao: 0.6, corte: 1100, semente: k * 3 + j }), t, { pan: (j - 1) * 0.6, vol: 0.05, reverb: 0.3 }));
      if (k === 3 || k === 31) c.tocar(sopro(TAXA, { dur: 4 * b, de: 300, ate: 6000, res: 0.5, env: (x, d) => (x / d) ** 2.5, semente: k }), t, { vol: 0.12, reverb: 0.3 });
      if (k === 31) for (let s = 0; s < 8; s++) c.tocar(caixa(TAXA, { semente: 200 + s }), t + 2 * b + s * (b / 4), { vol: 0.12 + s * 0.04 });
    }
  });
}

/** Duelo II (Contra-ataque): 150 bpm, ré menor, quebra de bateria, baixo distorcido e metais sintéticos. */
async function duelo2() {
  const VOZES = [
    { raiz: 'D2', notas: ['D4', 'F4', 'A4'], arpejo: ['D5', 'F5', 'A5', 'D6'] },
    { raiz: 'Bb1', notas: ['D4', 'F4', 'Bb4'], arpejo: ['Bb4', 'D5', 'F5', 'Bb5'] },
    { raiz: 'C2', notas: ['E4', 'G4', 'C5'], arpejo: ['C5', 'E5', 'G5', 'C6'] },
    { raiz: 'A1', notas: ['C#4', 'E4', 'A4'], arpejo: ['A4', 'C#5', 'E5', 'A5'] },
  ];
  const frases = [
    [['D5', null, 'F5', null, 'A5', null, 'G5', 'F5'], ['F5', null, 'D5', null, 'Bb4', null, 'C5', 'D5'], ['E5', null, 'G5', null, 'C6', null, 'Bb5', 'A5'], ['A5', null, null, 'G5', 'E5', null, 'C#5', null]],
    [['A5', 'G5', 'F5', null, 'D5', null, 'F5', 'A5'], ['Bb5', null, 'A5', 'F5', null, 'D5', 'F5', null], ['G5', null, 'E5', 'C5', null, 'E5', 'G5', null], ['A5', null, 'E5', null, 'C#5', null, 'A4', null]],
  ];
  const riff = [0, -1, 0, 0, 12, -1, 0, -1, 0, 0, -1, 10, -1, 7, 5, 3];
  await musica('duelo2', { bpm: 150, compassos: 32, cauda: 2.5, semente: 113, sala: 0.6, molhado: 0.55, rmsDb: -17 }, (c) => {
    const { b } = c;
    const oitavo = b / 2;
    for (let k = 0; k < 32; k++) {
      const v = VOZES[k % 4];
      const t = c.compasso(k);
      riff.forEach((st, s) => {
        if (st < 0) return;
        c.tocar(serra(TAXA, semitons(v.raiz, st), { dur: b / 4 * 0.85, liberacao: 0.03, corte: 700, envCorte: 1400, decCorte: 0.05, res: 0.3, drive: 3, detune: 10 }), t + s * (b / 4), { vol: 0.16, reverb: 0.03 });
      });
      [0, 1.5, 2.75].forEach((pos) => c.tocar(bumbo(TAXA, { tom: 1.05, decaimento: 0.24, clique: 0.6 }), t + pos * b, { vol: 0.7, reverb: 0.04 }));
      [1, 3].forEach((pos) => c.tocar(caixa(TAXA, { semente: k + pos, decaimento: 0.14 }), t + pos * b, { vol: 0.45, reverb: 0.2 }));
      c.tocar(caixa(TAXA, { semente: k + 9, decaimento: 0.06, corpo: 0.1 }), t + 3.75 * b, { vol: 0.12 });
      for (let h = 0; h < 16; h++) c.tocar(chimbal(TAXA, { aberto: h === 10, semente: k * 16 + h }), t + h * (b / 4), { pan: -0.25, vol: h % 4 === 0 ? 0.1 : 0.05, reverb: 0.05 });
      if (k >= 4) [0, 3, 6].forEach((o) => v.notas.forEach((n) => c.tocar(serra(TAXA, hz(n), { dur: 0.16, liberacao: 0.08, corte: 1100, envCorte: 2800, decCorte: 0.1, res: 0.25, detune: 14 }), t + o * oitavo, { pan: 0.15, vol: 0.05, reverb: 0.2 })));
      if ((k >= 8 && k < 16) || k >= 24) {
        const frase = frases[Math.floor(k / 4) % 2][k % 4];
        linhaMelodica(frase, oitavo).forEach(({ nota, inicio, dur }) => c.tocar(serra(TAXA, hz(nota), { dur, liberacao: 0.1, corte: 2600, envCorte: 1200, decCorte: 0.15, res: 0.2, forma: 'pulso', vibrato: 0.007, env: { a: 0.008, d: 0.15, s: 0.8, r: 0.1 } }), t + inicio, { vol: 0.12, reverb: 0.2, eco: 0.22 }));
      }
      if (k >= 16 && k < 24) for (let s = 0; s < 16; s++) c.tocar(serra(TAXA, hz(v.arpejo[(s * 3) % 4]), { dur: b / 4 * 0.7, liberacao: 0.04, corte: 1800, envCorte: 1500, decCorte: 0.04, res: 0.4, forma: 'pulso' }), t + s * (b / 4), { pan: s % 2 ? 0.45 : -0.45, vol: 0.06, eco: 0.2 });
      if (k % 8 === 0) c.tocar(prato(TAXA, { dur: 2, semente: k + 1 }), t, { pan: 0.3, vol: 0.2, reverb: 0.3 });
      if (k % 8 === 7) c.tocar(sopro(TAXA, { dur: 4 * b, de: 400, ate: 7000, res: 0.45, env: (x, d) => (x / d) ** 2.5, semente: k }), t, { vol: 0.1, reverb: 0.3 });
    }
  });
}

/** Núcleo do Ruído: tenso, sem pressa demais, com coração batendo e relógio correndo. */
async function nucleo() {
  const VOZES = [
    { notas: ['C3', 'Eb3', 'G3'], baixo: 'C2', arpejo: ['C4', 'Eb4', 'G4', 'C5'] },
    { notas: ['Ab2', 'C3', 'Eb3'], baixo: 'Ab1', arpejo: ['Ab3', 'C4', 'Eb4', 'Ab4'] },
    { notas: ['F2', 'Ab2', 'C3'], baixo: 'F1', arpejo: ['F3', 'Ab3', 'C4', 'F4'] },
    { notas: ['G2', 'B2', 'D3'], baixo: 'G1', arpejo: ['G3', 'B3', 'D4', 'G4'] },
  ];
  await musica('nucleo', { bpm: 100, compassos: 24, cauda: 4, semente: 131, molhado: 1, rmsDb: -18.5 }, (c) => {
    const { b, rnd } = c;
    for (let k = 0; k < 24; k++) {
      const v = VOZES[k % 4];
      const t = c.compasso(k);
      v.notas.forEach((n, j) => {
        c.tocar(coral(TAXA, hz(n), { dur: 4 * b, ataque: 0.8, liberacao: 1.2, vogal: 'o', semente: k * 3 + j }), t, { pan: (j - 1) * 0.6, vol: 0.06, reverb: 0.6 });
        c.tocar(colchao(TAXA, hz(n), { dur: 4 * b, ataque: 0.6, liberacao: 1, corte: 600, semente: k + j }), t, { pan: (1 - j) * 0.5, vol: 0.055, reverb: 0.4 });
      });
      c.tocar(serra(TAXA, hz(v.baixo), { dur: 4 * b, liberacao: 0.3, corte: 260, envCorte: 200, decCorte: 1, res: 0.3, drive: 2.5, env: { a: 0.05, d: 0.5, s: 0.8, r: 0.3 } }), t, { vol: 0.14, reverb: 0.05 });
      c.tocar(bumbo(TAXA, { tom: 0.75, decaimento: 0.4, clique: 0.1 }), t, { vol: 0.45, reverb: 0.15 });
      c.tocar(bumbo(TAXA, { tom: 0.7, decaimento: 0.35, clique: 0.05 }), t + 0.4 * b, { vol: 0.28, reverb: 0.15 });
      for (let o = 0; o < 8; o++) c.tocar(tique(TAXA, { f: o % 2 ? 3200 : 2500, semente: k * 8 + o }), t + o * (b / 2), { pan: o % 2 ? 0.5 : -0.5, vol: 0.035, reverb: 0.1 });
      if (k >= 4) for (let o = 0; o < 8; o++) c.tocar(serra(TAXA, hz(v.arpejo[(o + Math.floor(k / 4)) % 4]), { dur: b / 2 * 0.7, liberacao: 0.06, corte: 800 + (k % 8) * 90, envCorte: 900, decCorte: 0.06, res: 0.5 }), t + o * (b / 2), { pan: o % 2 ? 0.35 : -0.35, vol: 0.065, eco: 0.25 });
      if (k >= 12) c.tocar(caixa(TAXA, { semente: k, decaimento: 0.2 }), t + 2 * b, { vol: 0.25, reverb: 0.4 });
      if (k % 4 === 3) {
        for (let g = 0; g < 6; g++) {
          const tg = t + 3 * b + rnd() * b;
          const gl = rnd() > 0.5 ? tomSuave(200 + rnd() * 2000, { dur: 0.03, a: 0.001, r: 0.01, forma: 'quadrada' }) : sopro(TAXA, { dur: 0.03, de: 4000, ate: 4000, modo: 'hp', env: () => 1, semente: k * 10 + g });
          c.tocar(gl, tg, { pan: rnd() * 2 - 1, vol: 0.05 });
        }
      }
      if (k % 8 === 7) c.tocar(sopro(TAXA, { dur: 4 * b, de: 200, ate: 5000, res: 0.5, env: (x, d) => (x / d) ** 2, semente: k }), t, { vol: 0.09, reverb: 0.4 });
    }
  });
}

// ---------------------------------------------------------------- efeitos

const efeitos = [];

/** Registra um efeito: `gerar()` devolve [mono] ou [esquerda, direita]. */
function efeito(nome, gerar, { reverb = 0, sala = 0.7, pico = 0.8 } = {}) {
  efeitos.push({ nome, gerar, reverb, sala, pico });
}

function pronto(buf, segundos) {
  const b = new Float32Array(Math.ceil(segundos * TAXA));
  b.set(buf.subarray(0, Math.min(buf.length, b.length)));
  return b;
}

function somar(destino, buf, inicio = 0, vol = 1) {
  const i0 = Math.round(inicio * TAXA);
  for (let i = 0; i < buf.length && i0 + i < destino.length; i++) destino[i0 + i] += buf[i] * vol;
  return destino;
}

function vazio(segundos) {
  return new Float32Array(Math.ceil(segundos * TAXA));
}

efeito('clique', () => {
  const b = vazio(0.06);
  somar(b, sino(TAXA, 1900, { dur: 0.05, decaimento: 0.012, razao: 1, indice: 0.3 }), 0, 0.6);
  somar(b, tique(TAXA, { f: 3500 }), 0, 0.4);
  return [normalizar(b, 0.4)];
});

efeito('selecionar', () => {
  const b = vazio(0.45);
  somar(b, sino(TAXA, hz('E6'), { dur: 0.4, decaimento: 0.12, razao: 2, indice: 0.8 }), 0, 0.6);
  somar(b, sino(TAXA, hz('B6'), { dur: 0.35, decaimento: 0.14, razao: 2, indice: 0.6 }), 0.055, 0.5);
  return [normalizar(b, 0.45)];
}, { reverb: 0.25 });

efeito('abrir', () => {
  const b = vazio(1.8);
  somar(b, sopro(TAXA, { dur: 0.5, de: 500, ate: 5000, res: 0.6, env: (t, d) => Math.sin((Math.PI * t) / d) ** 2, semente: 12 }), 0, 0.35);
  ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => somar(b, sino(TAXA, hz(n), { dur: 1.3, decaimento: 0.55, razao: 2, indice: 1 }), 0.18 + i * 0.07, 0.3));
  somar(b, sino(TAXA, hz('E7'), { dur: 1.2, decaimento: 0.7, razao: 1.41, indice: 0.6 }), 0.5, 0.12);
  return [normalizar(b, 0.6)];
}, { reverb: 0.4, sala: 0.85 });

efeito('acerto', () => {
  const b = vazio(1.4);
  ['G5', 'B5', 'D6', 'G6'].forEach((n, i) => somar(b, sino(TAXA, hz(n), { dur: 1, decaimento: 0.4, razao: 2, indice: 1.2 }), i * 0.055, 0.32));
  somar(b, sopro(TAXA, { dur: 0.35, de: 2000, ate: 9000, res: 0.3, modo: 'hp', semente: 4 }), 0.2, 0.15);
  return [normalizar(b, 0.68)];
}, { reverb: 0.3 });

efeito('erro', () => {
  const b = vazio(0.8);
  const baque = vazio(0.4);
  let fase = 0;
  for (let i = 0; i < baque.length; i++) {
    const t = i / TAXA;
    fase += (70 + 60 * Math.exp(-t / 0.05)) / TAXA;
    baque[i] = Math.sin(2 * Math.PI * fase) * Math.exp(-t / 0.12);
  }
  somar(b, baque, 0, 0.7);
  ['A3', 'D#4'].forEach((n) => somar(b, serra(TAXA, hz(n), { dur: 0.35, liberacao: 0.15, corte: 900, envCorte: 400, decCorte: 0.1, res: 0.3, detune: 15 }), 0.04, 0.25));
  return [normalizar(b, 0.55)];
}, { reverb: 0.15 });

efeito('ataque', () => {
  const b = vazio(0.7);
  somar(b, sopro(TAXA, { dur: 0.45, de: 300, ate: 6000, res: 0.55, env: (t, d) => Math.sin((Math.PI * t) / d), semente: 2 }), 0, 0.6);
  const zap = vazio(0.45);
  const osc = new Oscilador(TAXA, 'serra');
  const f = new FiltroSVF(TAXA);
  for (let i = 0; i < zap.length; i++) {
    const t = i / TAXA;
    zap[i] = f.processar(osc.proximo(220 * 2 ** (t * 9)), 800 + t * 9000, 0.4) * Math.sin((Math.PI * t) / 0.45) ** 0.5;
  }
  somar(b, zap, 0.05, 0.35);
  return [normalizar(b, 0.7)];
}, { reverb: 0.2 });

efeito('dano', () => {
  const b = vazio(0.9);
  somar(b, bumbo(TAXA, { tom: 0.6, decaimento: 0.3, clique: 0.8 }), 0, 0.9);
  const crocante = sopro(TAXA, { dur: 0.5, de: 3000, ate: 300, res: 0.2, modo: 'lp', env: (t) => Math.exp(-t / 0.12), semente: 6 });
  somar(b, esmigalhar(crocante, TAXA, { bits: 4, taxaAlvo: 6000 }), 0, 0.5);
  return [normalizar(b, 0.82)];
}, { reverb: 0.15 });

efeito('vitoria', () => {
  const l = vazio(3.2);
  const r = vazio(3.2);
  [['C5', 0], ['E5', 0.12], ['G5', 0.24]].forEach(([n, t]) => {
    const m = serra(TAXA, hz(n), { dur: 0.1, liberacao: 0.08, corte: 2200, envCorte: 2500, decCorte: 0.08, res: 0.2, detune: 10 });
    somar(l, m, t, 0.3);
    somar(r, m, t, 0.3);
  });
  ['C4', 'E4', 'G4', 'C5', 'E5'].forEach((n, j) => {
    const m = serra(TAXA, hz(n), { dur: 1.2, liberacao: 1, corte: 1800, envCorte: 2000, decCorte: 0.3, res: 0.15, detune: 12, env: { a: 0.02, d: 0.3, s: 0.6, r: 1 } });
    somar(j % 2 ? l : r, m, 0.4, 0.18);
    somar(j % 2 ? r : l, m, 0.41, 0.1);
  });
  ['C6', 'G6', 'C7', 'E7'].forEach((n, j) => somar(j % 2 ? l : r, sino(TAXA, hz(n), { dur: 2.4, decaimento: 1.1, razao: 2, indice: 1 }), 0.42 + j * 0.06, 0.14));
  const p = prato(TAXA, { dur: 2.6, semente: 3 });
  somar(l, p, 0.4, 0.12);
  somar(r, p, 0.4, 0.12);
  return [l, r];
}, { reverb: 0.35, sala: 0.85, pico: 0.78 });

efeito('glitch', () => {
  const b = vazio(0.5);
  const rnd = gerador(77);
  let t = 0;
  while (t < 0.44) {
    const d = 0.015 + rnd() * 0.045;
    if (rnd() > 0.45) somar(b, sopro(TAXA, { dur: d, de: 6000, ate: 2000, res: 0.1, modo: 'lp', env: () => 1, semente: Math.floor(rnd() * 999) }), t, 0.6);
    else somar(b, tomSuave(150 + rnd() * 2400, { dur: d, a: 0.001, r: 0.004, forma: 'quadrada' }), t, 0.35);
    t += d + rnd() * 0.02;
  }
  return [normalizar(esmigalhar(b, TAXA, { bits: 6, taxaAlvo: 11000 }), 0.5)];
});

/** Portal: sucção que sobe girando, estouro grave e um acorde brilhante que fica no ar. */
efeito('portal', () => {
  const dur = 3;
  const l = vazio(dur);
  const r = vazio(dur);
  const rnd = gerador(21);
  const fl = new FiltroSVF(TAXA);
  const fr = new FiltroSVF(TAXA);
  for (let i = 0; i < Math.ceil(1.15 * TAXA); i++) {
    const t = i / TAXA;
    const x = t / 1.15;
    const giro = Math.sin(2 * Math.PI * (1.5 + 9 * x) * t);
    const corte = 200 * 18 ** x;
    const env = x ** 1.6;
    const n = rnd() * 2 - 1;
    l[i] += fl.processar(n, corte * (1 + 0.25 * giro), 0.75, 'bp') * env * (0.6 + 0.4 * giro);
    r[i] += fr.processar(n, corte * (1 - 0.25 * giro), 0.75, 'bp') * env * (0.6 - 0.4 * giro);
  }
  const subida = vazio(1.2);
  const o1 = new Oscilador(TAXA, 'serra');
  const o2 = new Oscilador(TAXA, 'serra', 0.5);
  const fs = new FiltroSVF(TAXA);
  for (let i = 0; i < subida.length; i++) {
    const t = i / TAXA;
    const f = 110 * 2 ** (t * 3);
    subida[i] = fs.processar((o1.proximo(f) + o2.proximo(f * 1.5)) * 0.5, 400 + 4000 * (t / 1.2) ** 2, 0.6) * (t / 1.2) ** 2;
  }
  somar(l, subida, 0, 0.25);
  somar(r, subida, 0.004, 0.25);
  const boom = vazio(1.6);
  let fase = 0;
  for (let i = 0; i < boom.length; i++) {
    const t = i / TAXA;
    fase += (32 + 60 * Math.exp(-t / 0.09)) / TAXA;
    boom[i] = Math.sin(2 * Math.PI * fase) * Math.exp(-t / 0.5) * Math.min(1, t / 0.004);
  }
  somar(l, boom, 1.12, 0.9);
  somar(r, boom, 1.12, 0.9);
  const estalo = sopro(TAXA, { dur: 0.6, de: 8000, ate: 600, res: 0.2, modo: 'lp', env: (t) => Math.exp(-t / 0.1), semente: 31 });
  somar(l, estalo, 1.12, 0.4);
  somar(r, estalo, 1.13, 0.4);
  ['Ab5', 'C6', 'Eb6', 'G6', 'C7'].forEach((n, j) => somar(j % 2 ? l : r, sino(TAXA, hz(n), { dur: 1.9, decaimento: 0.9, razao: 1.41, indice: 0.9 }), 1.16 + j * 0.035, 0.16));
  for (let k = 0; k < 14; k++) {
    const t = 1.2 + rnd() * 1.4;
    somar(rnd() > 0.5 ? l : r, sino(TAXA, 3000 + rnd() * 4000, { dur: 0.3, decaimento: 0.08, razao: 1, indice: 0.3 }), t, 0.05 * (1 - (t - 1.2) / 1.6));
  }
  return [l, r];
}, { reverb: 0.4, sala: 0.9, pico: 0.82 });

efeito('transicao', () => {
  const l = vazio(1);
  const r = vazio(1);
  const n = sopro(TAXA, { dur: 0.8, de: 400, ate: 3500, res: 0.6, env: (t, d) => Math.sin((Math.PI * t) / d) ** 2, semente: 41 });
  for (let i = 0; i < n.length; i++) {
    const p = i / n.length;
    l[i] += n[i] * (1 - p);
    r[i] += n[i] * p;
  }
  return [l, r];
}, { reverb: 0.25 });

/** Entrada do duelo: o Ruído rasga a tela (falhas, subida e impacto). */
efeito('duelo', () => {
  const l = vazio(2.2);
  const r = vazio(2.2);
  const rnd = gerador(55);
  let t = 0;
  while (t < 0.55) {
    const d = 0.02 + rnd() * 0.04;
    const g = rnd() > 0.5 ? tomSuave(120 + rnd() * 1800, { dur: d, a: 0.001, r: 0.005, forma: 'quadrada' }) : sopro(TAXA, { dur: d, de: 5000, ate: 1500, modo: 'lp', env: () => 1, semente: Math.floor(rnd() * 999) });
    somar(rnd() > 0.5 ? l : r, g, t, 0.35);
    t += d + rnd() * 0.03;
  }
  const subida = sopro(TAXA, { dur: 0.9, de: 200, ate: 7000, res: 0.6, env: (x, d) => (x / d) ** 2, semente: 56 });
  somar(l, subida, 0.2, 0.4);
  somar(r, subida, 0.2, 0.4);
  const impacto = bumbo(TAXA, { tom: 0.5, decaimento: 0.5, clique: 1 });
  somar(l, impacto, 1.1, 1);
  somar(r, impacto, 1.1, 1);
  ['D3', 'A3', 'D4', 'F4'].forEach((n) => {
    const m = serra(TAXA, hz(n), { dur: 0.5, liberacao: 0.5, corte: 1400, envCorte: 2000, decCorte: 0.2, res: 0.2, detune: 14, drive: 1.5 });
    somar(l, m, 1.1, 0.12);
    somar(r, m, 1.105, 0.12);
  });
  const p = prato(TAXA, { dur: 1.1, semente: 9 });
  somar(l, p, 1.1, 0.15);
  somar(r, p, 1.1, 0.15);
  return [l, r];
}, { reverb: 0.3, pico: 0.85 });

efeito('lute', () => {
  const l = vazio(1.4);
  const r = vazio(1.4);
  const impacto = bumbo(TAXA, { tom: 0.8, decaimento: 0.35, clique: 1 });
  const c = caixa(TAXA, { decaimento: 0.25, semente: 3 });
  const p = prato(TAXA, { dur: 1.3, semente: 12 });
  [l, r].forEach((canal, k) => {
    somar(canal, impacto, 0, 1);
    somar(canal, c, 0.002 * k, 0.6);
    somar(canal, p, 0.004 * k, 0.25);
  });
  return [l, r];
}, { reverb: 0.3, pico: 0.85 });

efeito('pagina', () => [normalizar(sopro(TAXA, { dur: 0.22, de: 1200, ate: 5000, res: 0.3, env: (t, d) => Math.sin((Math.PI * t) / d) ** 3, semente: 13 }), 0.3)]);

efeito('digitar', () => [normalizar(pronto(tique(TAXA, { f: 3000, semente: 5 }), 0.03), 0.18)]);

/** Bipes de fala: cada personagem "soa" diferente enquanto o texto aparece. */
const BIPES = {
  narrador: () => sopro(TAXA, { dur: 0.03, de: 1800, ate: 2600, res: 0.3, semente: 3 }),
  nico: () => {
    const b = vazio(0.05);
    let fase = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / TAXA;
      fase += (430 - 900 * t) / TAXA;
      b[i] = (Math.sin(2 * Math.PI * fase) + 0.3 * Math.sin(4 * Math.PI * fase)) * Math.sin((Math.PI * t) / 0.05);
    }
    return b;
  },
  iara: () => {
    const b = vazio(0.07);
    somar(b, sino(TAXA, 880, { dur: 0.07, decaimento: 0.03, razao: 2, indice: 0.5 }), 0, 0.7);
    somar(b, sino(TAXA, 1760, { dur: 0.05, decaimento: 0.02, razao: 1, indice: 0.2 }), 0.005, 0.3);
    return b;
  },
  ruido: () => {
    const b = vazio(0.06);
    somar(b, sopro(TAXA, { dur: 0.05, de: 3000, ate: 800, res: 0.1, modo: 'lp', env: () => 1, semente: 17 }), 0, 0.6);
    somar(b, tomSuave(85, { dur: 0.05, a: 0.002, r: 0.01, forma: 'quadrada' }), 0, 0.5);
    return esmigalhar(b, TAXA, { bits: 5, taxaAlvo: 8000 });
  },
  bento: () => sino(TAXA, 620, { dur: 0.08, decaimento: 0.03, razao: 2.71, indice: 2 }),
  valvula: () => tomSuave(330, { dur: 0.05, a: 0.004, r: 0.02, forma: 'quadrada', vibrato: 0.03 }),
  patinha: () => {
    const b = vazio(0.06);
    const osc = new Oscilador(TAXA, 'quadrada');
    const f = new FiltroSVF(TAXA);
    for (let i = 0; i < b.length; i++) {
      const t = i / TAXA;
      b[i] = f.processar(osc.proximo(760 - 4000 * t), 1400, 0.7, 'bp') * Math.sin((Math.PI * t) / 0.06);
    }
    return b;
  },
  byte: () => tomSuave(1250, { dur: 0.025, a: 0.001, r: 0.01, forma: 'quadrada' }),
  lumen: () => sino(TAXA, 1320, { dur: 0.12, decaimento: 0.06, razao: 1.41, indice: 0.5 }),
};
for (const [nome, gerar] of Object.entries(BIPES)) efeito(`fala-${nome}`, () => [normalizar(gerar(), 0.3)]);

async function gerarEfeitos() {
  for (const { nome, gerar, reverb, sala, pico } of efeitos) {
    let canais = gerar();
    if (canais.length === 1 && reverb) canais = [canais[0], Float32Array.from(canais[0])];
    if (reverb) {
      const cauda = Math.ceil((sala * 1.2) * TAXA);
      canais = canais.map((c) => {
        const b = new Float32Array(c.length + cauda);
        b.set(c);
        return b;
      });
      const rv = reverberar(canais[0], canais[1], TAXA, { sala });
      for (let i = 0; i < canais[0].length; i++) {
        canais[0][i] += rv.l[i] * 3 * reverb;
        canais[1][i] += rv.r[i] * 3 * reverb;
      }
    }
    let max = 0;
    for (const c of canais) for (let i = 0; i < c.length; i++) max = Math.max(max, Math.abs(c[i]));
    const g = max ? pico / max : 1;
    canais = canais.map((c) => c.map((v) => saturar(v * g, 1.05)));
    const n = canais[0].length;
    const fade = Math.min(n, Math.round(0.01 * TAXA));
    for (const c of canais) for (let i = 0; i < fade; i++) c[n - 1 - i] *= i / fade;
    const bytes = salvarWav(join(PASTA_EFEITOS, `${nome}.wav`), canais, TAXA);
    console.log(`efeitos/${nome}.wav  ${(bytes / 1024).toFixed(0)} KB`);
  }
}

// ---------------------------------------------------------------- manifesto

function escreverManifesto() {
  const linhas = [
    '/* Gerado por scripts/gerar-audio.mjs. Não edite à mão: rode o script de novo. */',
    '',
    '/** Músicas (MP3) com a duração em segundos, usada para emendar uma faixa na outra. */',
    'export const MUSICAS = {',
    ...manifesto.map(({ nome, duracao }) => `  ${nome}: { arquivo: require('../../assets/audio/musica/${nome}.mp3'), duracao: ${duracao} },`),
    '} as const;',
    '',
    '/** Efeitos sonoros (WAV curtos, sem atraso para começar). */',
    'export const EFEITOS = {',
    ...efeitos.map(({ nome }) => `  ${/^[a-z]+$/.test(nome) ? nome : `'${nome}'`}: require('../../assets/audio/efeitos/${nome}.wav'),`),
    '} as const;',
    '',
  ];
  writeFileSync(join(RAIZ, 'src', 'services', 'audioGerado.ts'), linhas.join('\n'));
  console.log('src/services/audioGerado.ts atualizado');
}

rmSync(PASTA_MUSICA, { recursive: true, force: true });
rmSync(PASTA_EFEITOS, { recursive: true, force: true });
for (const gerar of [noturno, lanterna, era1, era2, era3, era4, era5, duelo1, duelo2, nucleo, amanhecer]) await gerar();
await gerarEfeitos();
escreverManifesto();
