import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import type { FalanteId } from '../data/historia';
import { VOZES } from '../data/vozesGeradas';
import type { Idioma } from '../i18n/textos';
import { audio } from './audio';

/** Tom e ritmo de reserva, usados só se uma fala não tiver gravação (texto editado, por exemplo). */
const RESERVA: Readonly<Record<FalanteId, { tom: number; ritmo: number }>> = {
  narrador: { tom: 0.95, ritmo: 0.95 },
  nico: { tom: 1.05, ritmo: 1.05 },
  iara: { tom: 1.2, ritmo: 1 },
  ruido: { tom: 0.55, ritmo: 0.85 },
  bento: { tom: 0.8, ritmo: 0.9 },
  valvula: { tom: 1.25, ritmo: 1 },
  patinha: { tom: 1.4, ritmo: 1.1 },
  byte: { tom: 1.1, ritmo: 1.15 },
  lumen: { tom: 1, ritmo: 0.9 },
};

let atual: { player: AudioPlayer; assinatura: { remove(): void } } | null = null;

function encerrarGravacao(): void {
  if (!atual) return;
  const { player, assinatura } = atual;
  atual = null;
  assinatura.remove();
  try {
    player.pause();
    player.remove();
  } catch {
    // já liberado
  }
}

/** Chave de uma fala no manifesto de vozes gravadas. */
export function chaveDaFala(idioma: Idioma, falante: FalanteId, texto: string): string {
  return `${idioma}|${falante}|${texto}`;
}

/**
 * Narração das falas. Cada personagem tem voz própria, gravada por scripts/gerar-vozes.mjs:
 * humanos com voz natural, robôs com efeitos. Enquanto alguém fala, a música abaixa.
 */
export const narracao = {
  temGravacao(idioma: Idioma, falante: FalanteId, texto: string): boolean {
    return chaveDaFala(idioma, falante, texto) in VOZES;
  },

  falar(texto: string, idioma: Idioma, falante: FalanteId, aoTerminar?: () => void): void {
    narracao.parar();
    if (!audio.estaLiberado()) return;
    const fonte = VOZES[chaveDaFala(idioma, falante, texto)];
    if (fonte !== undefined) {
      try {
        const player = createAudioPlayer(fonte);
        const assinatura = player.addListener('playbackStatusUpdate', (status) => {
          if (status.didJustFinish && atual?.player === player) {
            encerrarGravacao();
            audio.abafar(false);
            aoTerminar?.();
          }
        });
        atual = { player, assinatura };
        player.volume = 1;
        audio.abafar(true);
        player.play();
        return;
      } catch {
        encerrarGravacao();
      }
    }
    const { tom, ritmo } = RESERVA[falante];
    audio.abafar(true);
    Speech.speak(texto.toLowerCase() === texto.toUpperCase() ? texto : texto.replace(/\p{Lu}{2,}/gu, (p) => p.toLowerCase()), {
      language: idioma === 'pt' ? 'pt-BR' : 'en-US',
      pitch: tom,
      rate: ritmo,
      onDone: () => {
        audio.abafar(false);
        aoTerminar?.();
      },
      onStopped: () => audio.abafar(false),
    });
  },

  parar(): void {
    encerrarGravacao();
    Speech.stop().catch(() => undefined);
    audio.abafar(false);
  },
};
