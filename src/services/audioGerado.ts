/* Gerado por scripts/gerar-audio.mjs. Não edite à mão: rode o script de novo. */

/** Músicas (MP3) com a duração em segundos, usada para emendar uma faixa na outra. */
export const MUSICAS = {
  noturno: { arquivo: require('../../assets/audio/musica/noturno.mp3'), duracao: 54 },
  lanterna: { arquivo: require('../../assets/audio/musica/lanterna.mp3'), duracao: 59.86 },
  era1: { arquivo: require('../../assets/audio/musica/era1.mp3'), duracao: 55.93 },
  era2: { arquivo: require('../../assets/audio/musica/era2.mp3'), duracao: 63.18 },
  era3: { arquivo: require('../../assets/audio/musica/era3.mp3'), duracao: 56.67 },
  era4: { arquivo: require('../../assets/audio/musica/era4.mp3'), duracao: 52 },
  era5: { arquivo: require('../../assets/audio/musica/era5.mp3'), duracao: 58.33 },
  duelo1: { arquivo: require('../../assets/audio/musica/duelo1.mp3'), duracao: 57.36 },
  duelo2: { arquivo: require('../../assets/audio/musica/duelo2.mp3'), duracao: 53.7 },
  nucleo: { arquivo: require('../../assets/audio/musica/nucleo.mp3'), duracao: 61.6 },
  amanhecer: { arquivo: require('../../assets/audio/musica/amanhecer.mp3'), duracao: 55.53 },
} as const;

/** Efeitos sonoros (WAV curtos, sem atraso para começar). */
export const EFEITOS = {
  clique: require('../../assets/audio/efeitos/clique.wav'),
  selecionar: require('../../assets/audio/efeitos/selecionar.wav'),
  abrir: require('../../assets/audio/efeitos/abrir.wav'),
  acerto: require('../../assets/audio/efeitos/acerto.wav'),
  erro: require('../../assets/audio/efeitos/erro.wav'),
  ataque: require('../../assets/audio/efeitos/ataque.wav'),
  dano: require('../../assets/audio/efeitos/dano.wav'),
  vitoria: require('../../assets/audio/efeitos/vitoria.wav'),
  glitch: require('../../assets/audio/efeitos/glitch.wav'),
  portal: require('../../assets/audio/efeitos/portal.wav'),
  transicao: require('../../assets/audio/efeitos/transicao.wav'),
  duelo: require('../../assets/audio/efeitos/duelo.wav'),
  lute: require('../../assets/audio/efeitos/lute.wav'),
  pagina: require('../../assets/audio/efeitos/pagina.wav'),
  digitar: require('../../assets/audio/efeitos/digitar.wav'),
  'fala-narrador': require('../../assets/audio/efeitos/fala-narrador.wav'),
  'fala-nico': require('../../assets/audio/efeitos/fala-nico.wav'),
  'fala-iara': require('../../assets/audio/efeitos/fala-iara.wav'),
  'fala-ruido': require('../../assets/audio/efeitos/fala-ruido.wav'),
  'fala-bento': require('../../assets/audio/efeitos/fala-bento.wav'),
  'fala-valvula': require('../../assets/audio/efeitos/fala-valvula.wav'),
  'fala-patinha': require('../../assets/audio/efeitos/fala-patinha.wav'),
  'fala-byte': require('../../assets/audio/efeitos/fala-byte.wav'),
  'fala-lumen': require('../../assets/audio/efeitos/fala-lumen.wav'),
} as const;
