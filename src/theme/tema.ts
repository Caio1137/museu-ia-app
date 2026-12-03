import type { Periodo } from '../models/tipos';

/**
 * Identidade visual do jogo: o museu à noite.
 * Fundo de tinta azul-noite, molduras em latão, brilho ciano da memória da IAra,
 * âmbar da lanterna do Nico e vermelho do Ruído. Cada era tem sua própria luz.
 * Contrastes de texto conferidos para o nível AA sobre os fundos escuros.
 */
export const cores = {
  noite: '#0B0E1A',
  noite2: '#141A2E',
  nevoa: '#232B48',
  linha: '#3A4466',
  tinta: '#07080F',
  texto: '#EFE8D8',
  textoSuave: '#B9B2C9',
  latao: '#C9A15B',
  lataoClaro: '#F0D59A',
  lataoEscuro: '#6B5530',
  pergaminho: '#F1E4C3',
  tintaPergaminho: '#2B2116',
  memoria: '#5CF2E8',
  lanterna: '#FFB547',
  ruido: '#FF3B5C',
  sucesso: '#6EE7A8',
  erro: '#FF7A8A',
  aviso: '#FFD166',
  brasil: '#3CCB7F',
  brasilOuro: '#F7D046',
  painel: 'rgba(12, 14, 28, 0.92)',
  painelClaro: 'rgba(35, 43, 72, 0.85)',
  veu: 'rgba(5, 6, 12, 0.72)',
} as const;

export interface PaletaEra {
  readonly principal: string;
  readonly fundo: string;
  readonly fundo2: string;
  readonly brilho: string;
}

export const corDaEra: Readonly<Record<Periodo, PaletaEra>> = {
  1: { principal: '#E0A84E', fundo: '#2A1D12', fundo2: '#120C07', brilho: '#FFD08A' },
  2: { principal: '#7CFF9B', fundo: '#0E2A22', fundo2: '#04110D', brilho: '#B8FFCA' },
  3: { principal: '#FF8A3D', fundo: '#2E1A10', fundo2: '#120904', brilho: '#FFC08F' },
  4: { principal: '#3DB8FF', fundo: '#0B1A38', fundo2: '#040A18', brilho: '#9EE0FF' },
  5: { principal: '#C77DFF', fundo: '#1C0F38', fundo2: '#080414', brilho: '#E6C2FF' },
};

/** Famílias carregadas em App.tsx com expo-font. */
export const fontes = {
  titulo: 'Cinzel_700Bold',
  tituloPesado: 'Cinzel_900Black',
  corpo: 'Inter_400Regular',
  corpoMedio: 'Inter_600SemiBold',
  corpoForte: 'Inter_700Bold',
} as const;

export const tamanho = {
  pequeno: 14,
  corpo: 16,
  destaque: 18,
  subtitulo: 21,
  titulo: 28,
  tituloGrande: 40,
  logo: 64,
} as const;

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const raio = { sm: 6, md: 10, lg: 16, total: 999 } as const;

/** Altura mínima de qualquer alvo de toque (acessibilidade: 44 a 48 px). */
export const ALVO_TOQUE_MINIMO = 48;

/** Largura máxima de conteúdo de leitura em telas grandes. */
export const LARGURA_MAXIMA = 1040;

/** Proporção do "palco" onde as cenas são desenhadas (viewBox 1200 x 900). */
export const PALCO = { largura: 1200, altura: 900 } as const;
