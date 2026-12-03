import { Linking, StyleSheet, Text, View } from 'react-native';
import { BotaoJogo } from '../components/BotaoJogo';
import { Etiqueta } from '../components/Etiqueta';
import { Moldura } from '../components/Moldura';
import { Tela } from '../components/Tela';
import { Texto } from '../components/Texto';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { erasDo } from '../data/conteudo';
import type { GuardiaoId } from '../data/historia';
import { Personagem } from '../game/arte/Personagem';
import { useRegistrarVisita } from '../hooks/useRegistrarVisita';
import type { PropsTela } from '../navigation/rotas';
import { corDaEra, cores, espaco, fontes } from '../theme/tema';

const ELENCO: readonly ('nico' | 'iara' | GuardiaoId)[] = ['nico', 'iara', 'bento', 'valvula', 'patinha', 'byte', 'lumen'];

/** Créditos do jogo e todas as fontes históricas (requisito 3.1.4 do projeto). */
export function CreditosScreen({ navigation }: PropsTela<'Creditos'>) {
  useRegistrarVisita('CREDITOS');
  const { textos, historia, config } = useConfiguracoes();

  return (
    <Tela titulo={textos.creditos.titulo} rotuloVoltar={textos.comum.voltar} aoVoltar={() => navigation.goBack()}>
      <View style={estilos.elenco}>
        {ELENCO.map((id) => (
          <View key={id} style={estilos.membro}>
            <Personagem id={id} altura={86} estagio={5} />
            <Text style={estilos.nome}>{historia.nomes[id]}</Text>
          </View>
        ))}
      </View>
      <Moldura>
        <Texto variante="subtitulo">{textos.creditos.equipe}</Texto>
        <Texto>{textos.creditos.equipeTexto}</Texto>
        <Texto variante="subtitulo">{textos.creditos.arte}</Texto>
        <Texto>{textos.creditos.arteTexto}</Texto>
      </Moldura>

      <Texto variante="subtitulo">{textos.creditos.fontes}</Texto>
      <Texto variante="pequeno">{textos.creditos.fontesTexto}</Texto>
      {erasDo(config.idioma).map((era) => (
        <View key={era.id} style={estilos.secao}>
          <Text style={[estilos.era, { color: corDaEra[era.periodo].principal }]}>
            {textos.comum.era(era.periodo)} · {era.titulo}
          </Text>
          {era.fichas.map((f) => (
            <Moldura key={f.id} style={estilos.fonte}>
              <View style={estilos.topo}>
                <Text style={estilos.tituloFicha}>
                  {f.ano} · {f.titulo}
                </Text>
                {f.brasil ? <Etiqueta texto={textos.comum.brasil} tipo="brasil" /> : null}
              </View>
              <Texto variante="pequeno">{f.fonte.titulo}</Texto>
              {f.fonte.url ? (
                <View style={estilos.link}>
                  <BotaoJogo titulo={textos.comum.abrirFonte} variante="texto" compacto onPress={() => void Linking.openURL(f.fonte.url ?? '').catch(() => undefined)} />
                </View>
              ) : null}
            </Moldura>
          ))}
        </View>
      ))}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  elenco: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: espaco.lg },
  membro: { alignItems: 'center', gap: 4 },
  nome: { fontFamily: fontes.titulo, fontSize: 14, color: cores.lataoClaro },
  secao: { gap: espaco.sm },
  era: { fontFamily: fontes.titulo, fontSize: 18, letterSpacing: 0.5 },
  fonte: { padding: espaco.md, gap: 4 },
  topo: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: espaco.sm },
  tituloFicha: { flex: 1, fontFamily: fontes.corpoForte, fontSize: 14, color: cores.texto },
  link: { flexDirection: 'row', marginLeft: -espaco.md },
});
