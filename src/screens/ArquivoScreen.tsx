import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Etiqueta } from '../components/Etiqueta';
import { Grade } from '../components/Grade';
import { Tela } from '../components/Tela';
import { Texto } from '../components/Texto';
import { useConfiguracoes } from '../configuracoes/ConfiguracoesContext';
import { erasDo, TOTAL_FICHAS } from '../data/conteudo';
import { Emblema } from '../game/arte/Emblemas';
import { ModalArtefato } from '../game/componentes/ModalArtefato';
import { useRegistrarVisita } from '../hooks/useRegistrarVisita';
import type { Ficha, Periodo } from '../models/tipos';
import type { PropsTela } from '../navigation/rotas';
import { audio } from '../services/audio';
import { corDaEra, cores, espaco, fontes, raio } from '../theme/tema';
import { useProgresso } from '../viewmodels/ProgressoContext';

/** Arquivo de Memórias: tudo o que o jogador já recuperou, organizado por era. */
export function ArquivoScreen({ navigation }: PropsTela<'Arquivo'>) {
  useRegistrarVisita('ARQUIVO');
  const { textos, config } = useConfiguracoes();
  const { estado } = useProgresso();
  const [aberta, setAberta] = useState<{ ficha: Ficha; periodo: Periodo } | null>(null);
  const recuperadas = estado.fichasAbertas.length;

  return (
    <Tela titulo={textos.arquivo.titulo} rotuloVoltar={textos.comum.voltar} aoVoltar={() => navigation.goBack()}>
      <Texto>{textos.arquivo.descricao}</Texto>
      <Texto variante="rotulo" cor={cores.memoria}>
        {textos.arquivo.progresso(Math.min(recuperadas, TOTAL_FICHAS), TOTAL_FICHAS)}
      </Texto>
      {erasDo(config.idioma).map((era) => {
        const cor = corDaEra[era.periodo].principal;
        return (
          <View key={era.id} style={estilos.secao}>
            <View style={[estilos.cabecalho, { borderBottomColor: cor }]}>
              <Emblema id={era.periodo} cor={cor} tamanho={34} />
              <View style={{ flex: 1 }}>
                <Text style={[estilos.rotuloEra, { color: cor }]}>
                  {textos.comum.era(era.periodo)} · {era.anos}
                </Text>
                <Texto variante="subtitulo">{era.titulo}</Texto>
              </View>
            </View>
            <Grade>
              {era.fichas.map((f) => {
                const conhecida = estado.fichasAbertas.includes(f.id);
                return (
                  <Pressable
                    key={f.id}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !conhecida }}
                    accessibilityLabel={conhecida ? `${f.titulo}, ${f.ano}` : textos.arquivo.perdida}
                    disabled={!conhecida}
                    onPress={() => {
                      audio.tocar('abrir');
                      setAberta({ ficha: f, periodo: era.periodo });
                    }}
                    style={[estilos.cartao, { borderColor: conhecida ? cor : cores.nevoa }, !conhecida ? estilos.perdida : null]}
                  >
                    <Text style={[estilos.ano, { color: conhecida ? cor : cores.linha }]}>{conhecida ? f.ano : '????'}</Text>
                    <Text style={[estilos.titulo, !conhecida ? { color: cores.textoSuave } : null]}>{conhecida ? f.titulo : textos.arquivo.perdida}</Text>
                    {conhecida && f.brasil ? <Etiqueta texto={textos.comum.brasil} tipo="brasil" /> : null}
                  </Pressable>
                );
              })}
            </Grade>
          </View>
        );
      })}
      <ModalArtefato ficha={aberta?.ficha ?? null} periodo={aberta?.periodo ?? 1} aoFechar={() => setAberta(null)} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  secao: { gap: espaco.md },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, borderBottomWidth: 1.5, paddingBottom: espaco.sm },
  rotuloEra: { fontFamily: fontes.corpoForte, fontSize: 12, letterSpacing: 1.4, textTransform: 'uppercase' },
  cartao: {
    minHeight: 112,
    padding: espaco.md,
    gap: 6,
    borderRadius: raio.md,
    borderWidth: 1.5,
    backgroundColor: 'rgba(8,10,22,0.88)',
  },
  perdida: { borderStyle: 'dashed', backgroundColor: 'rgba(8,10,22,0.5)' },
  ano: { fontFamily: fontes.tituloPesado, fontSize: 22 },
  titulo: { fontFamily: fontes.corpoMedio, fontSize: 15, lineHeight: 21, color: cores.texto },
});
