import { memo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Periodo } from '../../models/tipos';
import { caixaNaTela, type Camera } from '../componentes/Camera';
import { Movimento, onda, piscada, reta, type Faixa } from '../componentes/Movimento';
import { ANCORAS, NOS_REDE } from './CenasEras';
import { aleatorioComSemente, engrenagem, pontosEspalhados } from './formas';

/**
 * O que se mexe em cada sala: engrenagens, pêndulo, chamas, chuva e neve nas janelas,
 * rolos de fita, luzes piscando, cursores, pacotes de rede, LEDs dos servidores.
 * Cada peça é um Movimento: no navegador quem anima é a GPU, sem custo de JavaScript por quadro.
 * As peças usam poucos ritmos em comum (os "relógios" abaixo), então continuam sincronizadas.
 */

/** Duração (ms) de cada relógio. */
type Relogio = number;

/** Tremulação irregular (chamas, lâmpadas), sempre igual para a mesma semente. */
function tremula(semente: number, min: number, max: number): Faixa {
  const rnd = aleatorioComSemente(semente);
  const inputRange = Array.from({ length: 17 }, (_, i) => i / 16);
  const outputRange = inputRange.map((_, i) => (i === 0 || i === 16 ? (min + max) / 2 : min + rnd() * (max - min)));
  return { inputRange, outputRange };
}

/** Aparece no começo do trajeto e some no fim (pacotes e sinais viajando). */
const SUMIR_NAS_PONTAS: Faixa = { inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 1, 1, 0] };

interface PropsPeca {
  readonly camera: Camera;
  readonly x: number;
  readonly y: number;
  readonly largura: number;
  readonly altura: number;
  readonly children?: ReactNode;
}

/** Peça girando em torno do próprio centro (x, y). */
function Girando({ camera, x, y, raio, rel, voltas, children }: { camera: Camera; x: number; y: number; raio: number; rel: Relogio; voltas: number; children: ReactNode }) {
  return (
    <Movimento pointerEvents="none" duracao={rel} trilhas={{ rotate: reta(0, voltas * 360) }} style={caixaNaTela(camera, x - raio, y - raio, raio * 2, raio * 2)}>
      <Svg width="100%" height="100%" viewBox={`${-raio} ${-raio} ${raio * 2} ${raio * 2}`}>
        {children}
      </Svg>
    </Movimento>
  );
}

/** Luz redonda que pisca (LED, lâmpada do painel). */
function Led({ camera, x, y, tamanho, cor, rel, fase, duracao = 0.5, brilho = true }: { camera: Camera; x: number; y: number; tamanho: number; cor: string; rel: Relogio; fase: number; duracao?: number; brilho?: boolean }) {
  const t = tamanho * camera.escala;
  return (
    <Movimento
      pointerEvents="none"
      duracao={rel}
      trilhas={{ opacity: piscada(fase, duracao, 0.08, 1) }}
      style={[
        caixaNaTela(camera, x - tamanho / 2, y - tamanho / 2, tamanho, tamanho),
        { borderRadius: t / 2, backgroundColor: cor },
        brilho ? { shadowColor: cor, shadowOpacity: 1, shadowRadius: t * 0.9, shadowOffset: { width: 0, height: 0 } } : null,
      ]}
    />
  );
}

/** Brilho de chama ou lâmpada, que tremula. */
function Brilho({ camera, x, y, tamanho, cor, rel, semente, min = 0.55, max = 1 }: { camera: Camera; x: number; y: number; tamanho: number; cor: string; rel: Relogio; semente: number; min?: number; max?: number }) {
  const id = `brilho${semente}`;
  return (
    <Movimento
      pointerEvents="none"
      duracao={rel}
      trilhas={{ opacity: tremula(semente, min, max), scale: tremula(semente + 7, 0.92, 1.06) }}
      style={[caixaNaTela(camera, x - tamanho / 2, y - tamanho / 2, tamanho, tamanho), { opacity: (min + max) / 2 }]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={id} cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
            <Stop offset="0.18" stopColor={cor} stopOpacity="0.5" />
            <Stop offset="1" stopColor={cor} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="50" fill={`url(#${id})`} />
      </Svg>
    </Movimento>
  );
}

/** Chama de vela: a gota de fogo estica e encolhe. */
function Chama({ camera, x, y, tamanho, rel, semente }: { camera: Camera; x: number; y: number; tamanho: number; rel: Relogio; semente: number }) {
  const altura = tamanho * 0.28;
  const largura = altura * 0.55;
  return (
    <>
      <Brilho camera={camera} x={x} y={y - altura * 0.3} tamanho={tamanho} cor="#FFB547" rel={rel} semente={semente} />
      <Movimento
        pointerEvents="none"
        duracao={rel}
        trilhas={{ scaleY: tremula(semente + 3, 0.78, 1.12), rotate: tremula(semente + 5, -6, 6) }}
        style={[caixaNaTela(camera, x - largura / 2, y - altura, largura, altura), { transformOrigin: 'bottom' }]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 20 36">
          <Path d="M10 0 Q20 18 14 30 Q10 36 6 30 Q0 18 10 0 Z" fill="#FFB547" />
          <Path d="M10 12 Q15 24 12 31 Q10 34 8 31 Q5 24 10 12 Z" fill="#FFF1C4" />
        </Svg>
      </Movimento>
    </>
  );
}

/** Algo caindo em loop dentro de uma janela (chuva ou neve). */
function Precipitacao({ camera, x, y, largura, altura, rel, tipo, semente }: PropsPeca & { rel: Relogio; tipo: 'chuva' | 'neve'; semente: number }) {
  const caixa = caixaNaTela(camera, x, y, largura, altura);
  const pontos = pontosEspalhados(tipo === 'chuva' ? 26 : 34, semente, { x: 0, y: 0, largura, altura });
  const desenho = (
    <Svg width="100%" height="100%" viewBox={`0 0 ${largura} ${altura}`}>
      {pontos.map((p, i) =>
        tipo === 'chuva' ? (
          <Line key={i} x1={p.x} y1={p.y} x2={p.x - 6} y2={p.y + 22} stroke="#BFD8FF" strokeWidth="2" opacity={0.35 + p.t * 0.35} />
        ) : (
          <Circle key={i} cx={p.x} cy={p.y} r={1.6 + p.t * 2.4} fill="#FFFFFF" opacity={0.55 + p.t * 0.45} />
        ),
      )}
    </Svg>
  );
  const translateX = tipo === 'neve' ? onda(6 * camera.escala, 2) : reta(caixa.height * 0.27, 0);
  return (
    <View pointerEvents="none" style={[caixa, { overflow: 'hidden' }]}>
      <Movimento duracao={rel} trilhas={{ translateY: reta(-caixa.height, 0), translateX }} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: caixa.height * 2 }}>
        <View style={{ height: caixa.height }}>{desenho}</View>
        <View style={{ height: caixa.height }}>{desenho}</View>
      </Movimento>
    </View>
  );
}

/** Raios de um rolo de fita ou de um carretel. */
function Raios({ raio, cor }: { raio: number; cor: string }) {
  return (
    <>
      {[0, 1, 2].map((s) => {
        const a = (s / 3) * Math.PI * 2;
        return <Line key={s} x1={Math.cos(a) * raio * 0.3} y1={Math.sin(a) * raio * 0.3} x2={Math.cos(a) * raio * 0.86} y2={Math.sin(a) * raio * 0.86} stroke={cor} strokeWidth={raio * 0.11} strokeLinecap="round" />;
      })}
      <Circle cx="0" cy="0" r={raio * 0.22} fill={cor} />
    </>
  );
}

/** Ponteiros de relógio: o das horas parado, o dos minutos (ou segundos) girando. */
function Ponteiros({ camera, x, y, raio, rel, cor }: { camera: Camera; x: number; y: number; raio: number; rel: Relogio; cor: string }) {
  return (
    <>
      <View pointerEvents="none" style={caixaNaTela(camera, x - raio, y - raio, raio * 2, raio * 2)}>
        <Svg width="100%" height="100%" viewBox={`${-raio} ${-raio} ${raio * 2} ${raio * 2}`}>
          <Line x1="0" y1="0" x2={raio * 0.32} y2={-raio * 0.38} stroke={cor} strokeWidth={raio * 0.1} strokeLinecap="round" />
        </Svg>
      </View>
      <Girando camera={camera} x={x} y={y} raio={raio} rel={rel} voltas={1}>
        <Line x1="0" y1={raio * 0.12} x2="0" y2={-raio * 0.8} stroke={cor} strokeWidth={raio * 0.06} strokeLinecap="round" />
        <Circle cx="0" cy="0" r={raio * 0.08} fill={cor} />
      </Girando>
    </>
  );
}

// ---------------------------------------------------------------- eras

function VidaEra1({ camera, r }: { camera: Camera; r: Relogios }) {
  const a = ANCORAS.era1;
  return (
    <>
      {a.engrenagens.map((g, i) => (
        <Girando key={i} camera={camera} x={g.x} y={g.y} raio={g.raio + 4} rel={r.lento} voltas={g.voltas}>
          <Path d={engrenagem(0, 0, g.raio, g.dentes)} fill={g.cor} stroke="#3A2A14" strokeWidth="4" />
          <Circle cx="0" cy="0" r={g.raio * 0.28} fill="#3A2A14" />
          <Circle cx="0" cy="0" r={g.raio * 0.1} fill={g.cor} />
        </Girando>
      ))}
      <Ponteiros camera={camera} x={a.relogio.x} y={a.relogio.y} raio={44} rel={r.minuto} cor="#2A1A0F" />
      <Movimento
        pointerEvents="none"
        duracao={r.pendulo}
        trilhas={{ rotate: onda(11) }}
        style={[caixaNaTela(camera, a.pendulo.x - 22, a.pendulo.y, 44, a.pendulo.comprimento + 24), { transformOrigin: 'top' }]}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 44 ${a.pendulo.comprimento + 24}`}>
          <Line x1="22" y1="0" x2="22" y2={a.pendulo.comprimento} stroke="#B8893E" strokeWidth="4" />
          <Circle cx="22" cy={a.pendulo.comprimento} r="18" fill="#D9A84E" stroke="#5A3E16" strokeWidth="3" />
          <Circle cx="16" cy={a.pendulo.comprimento - 6} r="5" fill="#FFF1C4" opacity="0.7" />
        </Svg>
      </Movimento>
      <Brilho camera={camera} x={a.lareira.x} y={a.lareira.y} tamanho={a.lareira.tamanho} cor="#FF8A3D" rel={r.medio} semente={11} min={0.5} />
      {a.lampioes.map((l, i) => (
        <Brilho key={i} camera={camera} x={l.x} y={l.y} tamanho={l.tamanho} cor="#FFD08A" rel={r.medio} semente={20 + i} min={0.6} />
      ))}
      {a.chamas.map((c, i) => (
        <Chama key={i} camera={camera} x={c.x} y={c.y} tamanho={c.tamanho} rel={r.medio} semente={30 + i * 9} />
      ))}
      {a.janelas.map((j, i) => (
        <Precipitacao key={i} camera={camera} x={j.x} y={j.y} largura={j.largura} altura={j.altura} rel={r.rapido} tipo="chuva" semente={40 + i} />
      ))}
    </>
  );
}

function VidaEra2({ camera, r }: { camera: Camera; r: Relogios }) {
  const a = ANCORAS.era2;
  const luzes = ['#7CFF9B', '#FFB547', '#FF5A4F'];
  const rnd = aleatorioComSemente(222);
  const leds = Array.from({ length: 28 }, (_, k) => {
    const gabinete = k % 9;
    const posicao = Math.floor(rnd() * 24);
    return { x: 390 + gabinete * 155 + 28 + (posicao % 6) * 17, y: 278 + Math.floor(posicao / 6) * 26, cor: luzes[k % 3], fase: rnd(), duracao: 0.2 + rnd() * 0.5 };
  });
  const osc = a.osciloscopio;
  const caixaOsc = caixaNaTela(camera, osc.x, osc.y, osc.largura, osc.altura);
  return (
    <>
      {a.rolos.map((rolo, i) => (
        <Girando key={i} camera={camera} x={rolo.x} y={rolo.y} raio={26} rel={r.lento} voltas={i % 2 ? -(1 + (i % 3)) : 1 + (i % 4)}>
          <Raios raio={24} cor="#8FA0A0" />
        </Girando>
      ))}
      {leds.map((l, i) => (
        <Led key={i} camera={camera} x={l.x} y={l.y} tamanho={9} cor={l.cor} rel={r.medio} fase={l.fase} duracao={l.duracao} />
      ))}
      <Ponteiros camera={camera} x={a.relogio.x} y={a.relogio.y} raio={46} rel={r.minuto} cor="#C0392B" />
      <View pointerEvents="none" style={[caixaOsc, { overflow: 'hidden' }]}>
        <Movimento duracao={r.medio} trilhas={{ translateX: reta(0, -caixaOsc.width) }} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: caixaOsc.width * 2 }}>
          <Svg width="100%" height="100%" viewBox={`0 0 ${osc.largura * 2} ${osc.altura}`}>
            <Path
              d={`M0 ${osc.altura / 2} ${Array.from({ length: 9 }, (_, k) => `Q${k * 25 + 12.5} ${k % 2 ? osc.altura - 12 : 12} ${(k + 1) * 25} ${osc.altura / 2}`).join(' ')}`}
              stroke="#7CFF9B"
              strokeWidth="3"
              fill="none"
            />
          </Svg>
        </Movimento>
      </View>
      {[0, 1, 2].map((k) => (
        <Movimento
          key={k}
          pointerEvents="none"
          duracao={r.medio}
          trilhas={{ opacity: { inputRange: [0, 0.2 + k * 0.1, 1], outputRange: [0, 0.5, 0] }, translateY: reta(20 * camera.escala, -40 * camera.escala) }}
          style={[caixaNaTela(camera, a.vapor.x - 14 + k * 10, a.vapor.y - 80, 20, 80), { opacity: 0 }]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 20 80">
            <Path d="M10 80 Q2 60 10 40 Q18 20 10 0" stroke="#E8F5EE" strokeWidth="4" fill="none" opacity="0.6" />
          </Svg>
        </Movimento>
      ))}
    </>
  );
}

function VidaEra3({ camera, r }: { camera: Camera; r: Relogios }) {
  const a = ANCORAS.era3;
  const cores = ['#FF5A4F', '#FFD166', '#6EE7A8'];
  const rnd = aleatorioComSemente(333);
  return (
    <>
      {a.janelas.map((j, i) => (
        <Precipitacao key={i} camera={camera} x={j.x} y={j.y} largura={j.largura} altura={j.altura - 40} rel={r.lento} tipo="neve" semente={70 + i} />
      ))}
      {a.rolos.map((rolo, i) => (
        <Girando key={i} camera={camera} x={rolo.x} y={rolo.y} raio={40} rel={r.lento} voltas={i ? -3 : 2}>
          <Raios raio={38} cor="#8C8470" />
        </Girando>
      ))}
      {a.cursores.map((c, i) => (
        <Movimento key={i} pointerEvents="none" duracao={r.rapido} trilhas={{ opacity: piscada(0.1 + i * 0.2, 0.5, 0, 1) }} style={[caixaNaTela(camera, c.x - 62, c.y - 8, 14, 10), { backgroundColor: '#FF8A3D' }]} />
      ))}
      {Array.from({ length: 16 }, (_, k) => {
        const l = Math.floor(rnd() * 4);
        const c = Math.floor(rnd() * 12);
        return <Led key={k} camera={camera} x={a.painel.x + c * a.painel.passoX} y={a.painel.y + l * a.painel.passoY} tamanho={13} cor={cores[(l + c) % 3]} rel={r.medio} fase={rnd()} duracao={0.25 + rnd() * 0.4} />;
      })}
      <Brilho camera={camera} x={1330} y={400} tamanho={260} cor="#FFB37A" rel={r.medio} semente={81} min={0.25} max={0.5} />
      <Brilho camera={camera} x={1740} y={230} tamanho={240} cor="#FF8A3D" rel={r.lento} semente={82} min={0.4} max={0.7} />
    </>
  );
}

function VidaEra4({ camera, r }: { camera: Camera; r: Relogios }) {
  const a = ANCORAS.era4;
  const pares = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [9, 10],
  ];
  const barra = caixaNaTela(camera, a.carregando.x, a.carregando.y, a.carregando.largura, 10);
  const tv = caixaNaTela(camera, a.tv.x, a.tv.y, a.tv.largura, a.tv.altura);
  const estatica = pontosEspalhados(40, 444, { x: 0, y: 0, largura: a.tv.largura, altura: a.tv.altura });
  return (
    <>
      {NOS_REDE.map((p, i) => (
        <Led key={i} camera={camera} x={p.x} y={p.y} tamanho={10 + p.t * 8} cor="#9EE0FF" rel={r.medio} fase={p.t} duracao={0.35} />
      ))}
      {pares.map(([de, ate], i) => {
        const p0 = NOS_REDE[de];
        const p1 = NOS_REDE[ate];
        return (
          <Movimento
            key={i}
            pointerEvents="none"
            duracao={r.medio}
            trilhas={{ opacity: SUMIR_NAS_PONTAS, translateX: reta(0, (p1.x - p0.x) * camera.escala), translateY: reta(0, (p1.y - p0.y) * camera.escala) }}
            style={[caixaNaTela(camera, p0.x - 6, p0.y - 6, 12, 12), { borderRadius: 99, backgroundColor: '#FFFFFF', shadowColor: '#3DB8FF', shadowOpacity: 1, shadowRadius: 8, opacity: 0 }]}
          />
        );
      })}
      {['#6EE7A8', '#FFD166', '#6EE7A8', '#FF5A4F'].map((cor, i) => (
        <Led key={i} camera={camera} x={a.modem.x + i * a.modem.passo} y={a.modem.y} tamanho={9} cor={cor} rel={r.rapido} fase={i * 0.23} duracao={0.4} />
      ))}
      <Movimento
        pointerEvents="none"
        duracao={r.lento}
        trilhas={{ scaleX: { inputRange: [0, 0.8, 0.85, 1], outputRange: [0.02, 1, 1, 0.02] } }}
        style={[barra, { backgroundColor: '#3DB8FF', transformOrigin: 'left' }]}
      />
      <View pointerEvents="none" style={[caixaNaTela(camera, -140, 470, 70, 90), { overflow: 'hidden' }]}>
        {[0, 1, 2].map((k) => (
          <Movimento
            key={k}
            duracao={r.lento}
            trilhas={{ translateY: { inputRange: [0, 0.5, 1], outputRange: [(70 - k * 15) * camera.escala, (8 + k * 10) * camera.escala, (70 - k * 15) * camera.escala] } }}
            style={{
              position: 'absolute',
              left: (10 + k * 14) * camera.escala,
              width: (22 - k * 3) * camera.escala,
              height: (22 - k * 3) * camera.escala,
              borderRadius: 99,
              backgroundColor: '#FF8A3D',
              top: 0,
            }}
          />
        ))}
      </View>
      <Brilho camera={camera} x={-105} y={505} tamanho={220} cor="#FF5A4F" rel={r.lento} semente={91} min={0.3} max={0.6} />
      <Movimento pointerEvents="none" duracao={r.rapido} trilhas={{ opacity: tremula(93, 0.55, 0.95) }} style={[tv, { borderRadius: 10 * camera.escala, overflow: 'hidden', opacity: 0.75 }]}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${a.tv.largura} ${a.tv.altura}`}>
          <Rect width={a.tv.largura} height={a.tv.altura} fill="#2E5A8A" />
          {estatica.map((p, i) => (
            <Rect key={i} x={p.x} y={p.y} width={6 + p.t * 20} height="3" fill={p.t > 0.5 ? '#E8F5FF' : '#0A1630'} opacity="0.6" />
          ))}
        </Svg>
      </Movimento>
      <Brilho camera={camera} x={1700} y={480} tamanho={320} cor="#3DB8FF" rel={r.rapido} semente={94} min={0.25} max={0.45} />
      {pontosEspalhados(8, 45, { x: 905, y: 200, largura: 220, altura: 140 }).map((p, i) => (
        <Led key={`c${i}`} camera={camera} x={p.x} y={p.y} tamanho={6} cor={i % 3 ? '#FFD166' : '#3DB8FF'} rel={r.lento} fase={p.t} duracao={0.6} brilho={false} />
      ))}
    </>
  );
}

function VidaEra5({ camera, r }: { camera: Camera; r: Relogios }) {
  const rnd = aleatorioComSemente(555);
  const racks: { x: number; y: number; altura: number }[] = [];
  [0, 1].forEach((lado) => [0, 1, 2].forEach((k) => racks.push({ x: lado === 0 ? 30 + k * 90 : 1170 - k * 90 - 80, y: 300 + k * 30, altura: 340 - k * 30 })));
  [0, 1, 2, 3].forEach((k) => {
    racks.push({ x: -1500 + (8 - k) * 150, y: 230 + ((8 - k) % 2) * 20, altura: 410 - ((8 - k) % 2) * 20 });
    racks.push({ x: 1240 + k * 150, y: 230 + (k % 2) * 20, altura: 410 - (k % 2) * 20 });
  });
  const leds = racks.flatMap((rack) =>
    Array.from({ length: 5 }, () => {
      const linhas = Math.floor((rack.altura - 20) / 26);
      return { x: rack.x + 17 + Math.floor(rnd() * 4) * 12, y: rack.y + 20 + Math.floor(rnd() * linhas) * 26, cor: rnd() > 0.5 ? '#5CF2E8' : '#C77DFF', fase: rnd(), duracao: 0.15 + rnd() * 0.5 };
    }),
  );
  const constelacao = pontosEspalhados(30, 57, { x: 60, y: 40, largura: 1080, altura: 260 });
  const arestas: [number, number][] = [];
  constelacao.forEach((p, i) => {
    constelacao.forEach((q, j) => {
      if (j > i && Math.hypot(p.x - q.x, p.y - q.y) < 170) arestas.push([i, j]);
    });
  });
  const sinais = arestas.filter((_, k) => k % 6 === 0).slice(0, 8);
  return (
    <>
      {leds.map((l, i) => (
        <Led key={i} camera={camera} x={l.x} y={l.y} tamanho={7} cor={l.cor} rel={i % 2 ? r.rapido : r.medio} fase={l.fase} duracao={l.duracao} brilho={false} />
      ))}
      <Brilho camera={camera} x={ANCORAS.era5.gpu.x} y={ANCORAS.era5.gpu.y} tamanho={420} cor="#C77DFF" rel={r.medio} semente={95} min={0.35} max={0.75} />
      {sinais.map(([i, j], k) => {
        const p0 = constelacao[i];
        const p1 = constelacao[j];
        const rel = k % 2 ? r.medio : r.lento;
        return (
          <Movimento
            key={k}
            pointerEvents="none"
            duracao={rel}
            trilhas={{ opacity: SUMIR_NAS_PONTAS, translateX: reta(0, (p1.x - p0.x) * camera.escala), translateY: reta(0, (p1.y - p0.y) * camera.escala) }}
            style={[caixaNaTela(camera, p0.x - 7, p0.y - 7, 14, 14), { borderRadius: 99, backgroundColor: '#F3E2FF', shadowColor: '#C77DFF', shadowOpacity: 1, shadowRadius: 10, opacity: 0 }]}
          />
        );
      })}
      <Movimento pointerEvents="none" duracao={r.medio} trilhas={{ opacity: tremula(96, 0, 0.12) }} style={[caixaNaTela(camera, 770, 330, 180, 140), { backgroundColor: '#E6C2FF', opacity: 0.06 }]} />
      <Movimento pointerEvents="none" duracao={r.lento} trilhas={{ opacity: tremula(97, 0, 0.1) }} style={[caixaNaTela(camera, 250, 370, 160, 120), { backgroundColor: '#5CF2E8', opacity: 0.05 }]} />
    </>
  );
}

interface Relogios {
  readonly rapido: Relogio;
  readonly medio: Relogio;
  readonly lento: Relogio;
  readonly pendulo: Relogio;
  readonly minuto: Relogio;
}

const RELOGIOS: Relogios = { rapido: 900, medio: 2600, lento: 8000, pendulo: 2000, minuto: 60000 };

const VIDAS: Readonly<Record<Periodo, (props: { camera: Camera; r: Relogios }) => ReactNode>> = {
  1: VidaEra1,
  2: VidaEra2,
  3: VidaEra3,
  4: VidaEra4,
  5: VidaEra5,
};

/**
 * Camada de animações por cima do cenário de uma era. Memorizada: só se refaz quando
 * a câmera muda de verdade (tamanho da tela), não a cada fala do diálogo.
 */
export const VidaEra = memo(
  function VidaEra({ periodo, camera }: { periodo: Periodo; camera: Camera }) {
    const Vida = VIDAS[periodo];
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Vida camera={camera} r={RELOGIOS} />
      </View>
    );
  },
  (a, b) => a.periodo === b.periodo && mesmaCamera(a.camera, b.camera),
);

/** Duas câmeras mostram exatamente a mesma coisa? */
export function mesmaCamera(a: Camera, b: Camera): boolean {
  return a.viewBox === b.viewBox && a.largura === b.largura && a.altura === b.altura;
}

/** Desenha a elipse de sombra no chão sob um personagem (ajuda a "pisar" no cenário). */
export function SombraNoChao({ camera, x, y, largura }: { camera: Camera; x: number; y: number; largura: number }) {
  return (
    <View pointerEvents="none" style={caixaNaTela(camera, x - largura / 2, y - 14, largura, 28)}>
      <Svg width="100%" height="100%" viewBox="0 0 100 20" preserveAspectRatio="none">
        <Ellipse cx="50" cy="10" rx="50" ry="10" fill="#000" opacity="0.35" />
      </Svg>
    </View>
  );
}
