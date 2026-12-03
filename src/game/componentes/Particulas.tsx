import { memo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useConfiguracoes } from '../../configuracoes/ConfiguracoesContext';
import { aleatorioComSemente } from '../arte/formas';
import { Movimento } from './Movimento';

interface Particula {
  readonly x: number;
  readonly tamanho: number;
  readonly duracao: number;
  readonly atraso: number;
  readonly deriva: number;
}

/** Poeira luminosa subindo devagar: dá vida e profundidade às cenas. */
export const Particulas = memo(function Particulas({ cor = '#F0D59A', quantidade = 22, semente = 7 }: { cor?: string; quantidade?: number; semente?: number }) {
  const { config } = useConfiguracoes();
  const [altura, setAltura] = useState(0);
  const [particulas] = useState<readonly Particula[]>(() => {
    const rnd = aleatorioComSemente(semente);
    return Array.from({ length: quantidade }, () => ({
      x: rnd() * 100,
      tamanho: 2 + rnd() * 4,
      duracao: 7000 + rnd() * 9000,
      atraso: rnd() * 8000,
      deriva: (rnd() - 0.5) * 60,
    }));
  });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(e: LayoutChangeEvent) => setAltura(e.nativeEvent.layout.height)}>
      {altura > 0
        ? particulas.map((p, i) =>
            config.reduzirAnimacoes ? (
              <View
                key={i}
                style={[estilos.ponto, { left: `${p.x}%`, top: `${(i * 37) % 100}%`, width: p.tamanho, height: p.tamanho, backgroundColor: cor, opacity: 0.25 }]}
              />
            ) : (
              <Mote key={i} particula={p} altura={altura} cor={cor} />
            ),
          )
        : null}
    </View>
  );
});

/** Um grão de poeira subindo. Começa em pontos diferentes do caminho, então a tela já abre cheia. */
function Mote({ particula, altura, cor }: { particula: Particula; altura: number; cor: string }) {
  return (
    <Movimento
      duracao={particula.duracao}
      fase={(particula.atraso / particula.duracao) % 1}
      trilhas={{
        translateY: { inputRange: [0, 1], outputRange: [0, -altura - 20] },
        translateX: { inputRange: [0, 1], outputRange: [0, particula.deriva] },
        opacity: { inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 0.8, 0.5, 0] },
      }}
      style={[estilos.ponto, { left: `${particula.x}%`, bottom: -10, width: particula.tamanho, height: particula.tamanho, backgroundColor: cor, opacity: 0 }]}
    />
  );
}

const estilos = StyleSheet.create({
  ponto: { position: 'absolute', borderRadius: 99 },
});
