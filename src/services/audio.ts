import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { EFEITOS, MUSICAS } from './audioGerado';

/* Trilha e efeitos gerados por scripts/gerar-audio.mjs (síntese própria, sem direitos de terceiros). */

export type Efeito = keyof typeof EFEITOS;
export type Musica = keyof typeof MUSICAS;

/** Lugar do jogo. Cada lugar tem uma lista de músicas que se revezam, emendadas com fade. */
export type Ambiente = 'titulo' | 'historia' | 'mapa' | 'era1' | 'era2' | 'era3' | 'era4' | 'era5' | 'duelo' | 'nucleo' | 'final';

const LISTAS: Readonly<Record<Ambiente, readonly Musica[]>> = {
  titulo: ['noturno'],
  historia: ['lanterna', 'noturno'],
  mapa: ['noturno', 'lanterna'],
  era1: ['era1', 'lanterna'],
  era2: ['era2', 'noturno'],
  era3: ['era3', 'lanterna'],
  era4: ['era4', 'noturno'],
  era5: ['era5', 'lanterna'],
  duelo: ['duelo1', 'duelo2'],
  nucleo: ['nucleo'],
  final: ['amanhecer', 'noturno'],
};

const VOLUME_MUSICA = 0.42;
/** Quanto a música abaixa enquanto um personagem fala. */
const ABAFAMENTO = 0.38;
/**
 * Volume de cada efeito, calibrado pelo nível medido de cada arquivo: no pico curto, os efeitos
 * ficam poucos dB acima da música (transições um pouco mais altas, botões mais baixos)
 * e nenhum estoura por cima dos outros.
 */
const VOLUME_EFEITO: Readonly<Record<Efeito, number>> = {
  portal: 0.37,
  duelo: 0.32,
  lute: 0.42,
  transicao: 0.5,
  ataque: 0.55,
  acerto: 0.49,
  dano: 0.43,
  erro: 0.28,
  glitch: 0.27,
  vitoria: 0.52,
  abrir: 0.42,
  selecionar: 0.31,
  clique: 0.4,
  pagina: 0.35,
  digitar: 0.18,
  'fala-narrador': 0.25,
  'fala-nico': 0.18,
  'fala-iara': 0.21,
  'fala-ruido': 0.13,
  'fala-bento': 0.2,
  'fala-valvula': 0.09,
  'fala-patinha': 0.2,
  'fala-byte': 0.11,
  'fala-lumen': 0.16,
};

type Intervalo = ReturnType<typeof setInterval>;

/**
 * Toca música e efeitos. As músicas mudam conforme o lugar e se revezam sozinhas:
 * perto do fim de uma faixa, a próxima entra enquanto a atual some (crossfade).
 * No navegador o som só pode começar depois de uma interação; por isso a tela de título chama `liberar()`.
 */
class ServicoAudio {
  private readonly efeitos = new Map<Efeito, AudioPlayer>();
  private readonly fades = new Map<AudioPlayer, Intervalo>();
  private ambienteAtual: Ambiente | null = null;
  private indice = 0;
  private faixa: { player: AudioPlayer; musica: Musica } | null = null;
  private proximaTroca: ReturnType<typeof setTimeout> | null = null;
  private musicaLigada = true;
  private efeitosLigados = true;
  private liberado = false;
  private abafada = false;

  estaLiberado(): boolean {
    return this.liberado;
  }

  liberar(): void {
    if (this.liberado) return;
    this.liberado = true;
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
    this.tocarAtual(1.2);
  }

  configurar(opcoes: { musica: boolean; efeitos: boolean }): void {
    this.efeitosLigados = opcoes.efeitos;
    if (opcoes.musica === this.musicaLigada) return;
    this.musicaLigada = opcoes.musica;
    if (opcoes.musica) this.tocarAtual(1.2);
    else this.trocarPara(null, 0.8);
  }

  tocar(efeito: Efeito): void {
    if (!this.efeitosLigados || !this.liberado) return;
    try {
      let player = this.efeitos.get(efeito);
      if (!player) {
        player = createAudioPlayer(EFEITOS[efeito]);
        player.volume = VOLUME_EFEITO[efeito];
        this.efeitos.set(efeito, player);
      }
      player.seekTo(0).catch(() => undefined);
      player.play();
    } catch {
      // sem som neste aparelho: o jogo segue
    }
  }

  /** Muda o lugar do jogo. A primeira música da lista entra com fade; `inicio` escolhe outra. */
  ambiente(ambiente: Ambiente | null, inicio = 0): void {
    if (ambiente === this.ambienteAtual) return;
    this.ambienteAtual = ambiente;
    this.indice = inicio;
    this.tocarAtual(1.6);
  }

  /** Abaixa a música enquanto alguém fala, e devolve o volume depois. */
  abafar(sim: boolean): void {
    if (sim === this.abafada) return;
    this.abafada = sim;
    if (this.faixa) this.desvanecer(this.faixa.player, this.volumeMusica(), 0.35);
  }

  private volumeMusica(): number {
    return VOLUME_MUSICA * (this.abafada ? ABAFAMENTO : 1);
  }

  private tocarAtual(fade: number): void {
    const lista = this.ambienteAtual ? LISTAS[this.ambienteAtual] : null;
    this.trocarPara(lista ? lista[this.indice % lista.length] : null, fade);
  }

  private trocarPara(musica: Musica | null, fade: number): void {
    if (this.proximaTroca) clearTimeout(this.proximaTroca);
    this.proximaTroca = null;
    const antiga = this.faixa;
    this.faixa = null;
    if (antiga) {
      this.desvanecer(antiga.player, 0, fade, () => {
        try {
          antiga.player.pause();
          antiga.player.remove();
        } catch {
          // já liberado
        }
      });
    }
    if (!musica || !this.musicaLigada || !this.liberado) return;
    try {
      const player = createAudioPlayer(MUSICAS[musica].arquivo);
      player.loop = false;
      player.volume = 0;
      player.play();
      this.faixa = { player, musica };
      this.desvanecer(player, this.volumeMusica(), fade);
      const restante = Math.max(6, MUSICAS[musica].duracao - 3.5);
      this.proximaTroca = setTimeout(() => this.avancar(), restante * 1000);
    } catch {
      // ignora falhas de reprodução
    }
  }

  /** Passa para a próxima música da lista do lugar atual (ou repete, se houver só uma). */
  private avancar(): void {
    if (!this.ambienteAtual) return;
    const lista = LISTAS[this.ambienteAtual];
    this.indice = (this.indice + 1) % lista.length;
    this.trocarPara(lista[this.indice], 3.2);
  }

  private desvanecer(player: AudioPlayer, alvo: number, segundos: number, aoTerminar?: () => void): void {
    const anterior = this.fades.get(player);
    if (anterior) clearInterval(anterior);
    let inicio: number;
    try {
      inicio = player.volume;
    } catch {
      aoTerminar?.();
      return;
    }
    const passos = Math.max(1, Math.round((segundos * 1000) / 50));
    let passo = 0;
    const intervalo = setInterval(() => {
      passo += 1;
      try {
        player.volume = inicio + (alvo - inicio) * (passo / passos);
      } catch {
        passo = passos;
      }
      if (passo >= passos) {
        clearInterval(intervalo);
        this.fades.delete(player);
        aoTerminar?.();
      }
    }, 50);
    this.fades.set(player, intervalo);
  }
}

export const audio = new ServicoAudio();
