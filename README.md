# IAra: Memórias da Inteligência

Jogo narrativo do **Museu Gamificado**, eixo **Inteligência Artificial**, do Projeto Integrador 2026/2 (Museu Interativo da Computação).

> Goiânia, 23h58. Um raio atinge o museu e o **Ruído**, uma criatura feita de dados corrompidos, apaga a memória da **IAra**, a guia holográfica. **Nico**, o estagiário do turno da noite, atravessa cinco portais para as eras da computação, conversa com os guardiões de cada época, recupera memórias com fontes históricas e enfrenta o Ruído em duelos de conhecimento.

Cada ação do jogador é enviada à API [`museu-ia-api`](https://github.com/Caio1137/museu-ia-api), que grava tudo em banco de dados para Analytics.

## O que tem no jogo

| Parte | Como funciona |
|---|---|
| Tela de título | Fachada do museu na tempestade, relâmpagos e chuva; "toque para começar" libera o áudio; menu com continuar, novo jogo, arquivo, configurações, créditos e painel do professor |
| Prólogo e epílogo | Cenas ilustradas em tela cheia, com personagens e diálogo |
| Mapa do museu | Planta ilustrada com o caminho entre os cinco portais e o Núcleo; portais abertos com anéis girando, selados por névoa que se move, restaurados com selo; Nico marca onde o jogador está |
| Travessia do portal | Ao entrar numa era, um vórtice na cor da época gira, o som do portal "suga" a tela e aparece o título da era antes de a sala surgir |
| Sala da era | A sala ocupa a tela inteira (no celular em pé vira um panorama que se arrasta para os lados e acompanha quem fala). Cada época tem objetos animados: relógio de pêndulo, lareira, chuva e neve nas janelas, rolos de fita, luzes piscando, pacotes de rede, LEDs de servidores. Guardião, Nico e IAra (holograma) respiram, piscam e se mexem quando falam |
| Entrada na batalha | O Ruído rasga a tela (faixas com falha, olho vermelho, "O Ruído ataca!"), depois "Prepare a lanterna..." e "Lute!" |
| Duelo contra o Ruído | Cada pergunta é um ataque: carta certa fere o Ruído (projétil, tremor, clarão), carta errada apaga a lanterna; o Ruído provoca em voz alta; a ajuda do guardião custa 25 pontos e ele fala a dica; sempre aparece a explicação. A luta sempre cabe inteira na tela, sem rolagem: o Ruído encolhe quando a explicação ocupa mais espaço e, numa janela baixa, tudo diminui um pouco de escala |
| Evolução da IAra | A IAra aparece cheia de falhas no início e se completa a cada era; a voz dela muda junto (lógica booleana, ELIZA, regras SE-ENTÃO, probabilidades, fala fluente) |
| Núcleo do Ruído | Desafio final: reordenar os fragmentos da linha do tempo, com o vórtice girando ao fundo; no computador, personagens e fragmentos ficam lado a lado; em qualquer tela, sem rolagem |
| Certificado | Certificado de Guardião da Memória, desempenho por era e confirmação do que a API registrou |
| Arquivo de memórias | Todas as fichas recuperadas; as que faltam aparecem apagadas |
| Configurações | Em grupos (idioma e texto, som e vozes, acessibilidade, progresso): idioma (português/inglês), vozes dos personagens, legendas, velocidade e tamanho do texto, música, efeitos sonoros, reduzir animações e apagar progresso |

### Personagens

| Personagem | Papel |
|---|---|
| Nico | Protagonista: estagiário do turno da noite, com capa de chuva e a lanterna do museu |
| IAra | Guia holográfica inspirada na Iara do folclore; os cabelos são dados fluindo como água |
| O Ruído | Vilão: estática com muitos olhos que devora lembranças |
| Bento | Autômato de latão, guardião dos Primórdios (antes de 1950) |
| Válvula | Robô de válvulas, guardiã da Fundação (1950 a 1970) |
| Patinha | Robô-pato inspirado no Patinho Feio da USP, guardiã da Expansão (1970 a 1990) |
| Byte | Cão-modem com orelhas de disquete, guardião da Internet (1990 a 2010) |
| Lumen | Água-viva de redes neurais, guardiã da Era da IA (2010 até hoje) |

### Música, efeitos e vozes

| Parte | Como funciona |
|---|---|
| Trilha | 11 músicas compostas em código: calmas e de suspense para explorar (Noturno, Lanterna e uma por era: valsa de caixinha de música, teremim dos anos 50, arpejo analógico com neve, lo-fi dos anos 90, vidro e redes neurais), duas animadas só para as lutas, uma tensa para o Núcleo e uma de amanhecer para o final. As faixas de cada lugar se revezam sozinhas, emendadas com fade |
| Efeitos | Portal (sucção girando, estouro grave e acorde brilhante), entrada do duelo, "Lute!", golpes, acertos, erros, páginas e um bipe de fala diferente para cada personagem quando as vozes estão desligadas |
| Vozes | Todas as falas são gravadas, em português e em inglês. Nico e o narrador têm voz natural; os robôs têm tratamento próprio (Bento metálico com tique-taque, Válvula de rádio valvulado, Patinha em 8 bits, Byte de modem, Lumen com eco de luz, Ruído grave, distorcido e com falhas). A voz da IAra começa cheia de falhas e fica limpa conforme as eras são restauradas. A música abaixa enquanto alguém fala |

### Arte, som e direitos

Toda a arte (personagens, cenários, mapa, ícones) é vetorial, desenhada em código com `react-native-svg` neste projeto. Trilha e efeitos são sintetizados por `scripts/gerar-audio.mjs` (osciladores, filtros e reverberação em `scripts/lib/sintese.mjs`), sem nenhum arquivo de terceiros. As vozes são geradas no próprio computador com o modelo aberto Kokoro-82M (licença Apache 2.0); a pronúncia do português vem do eSpeak-NG, usado só como ferramenta na geração (não vai junto com o app). Fontes tipográficas: Cinzel e Inter, com licença SIL Open Font License.

Para gerar de novo:

```bash
node scripts/gerar-audio.mjs   # trilha e efeitos (o codificador MP3 já está nas devDependencies)

# vozes: só quando alguma fala mudar (na primeira vez baixa o modelo, cerca de 330 MB)
npm install --no-save kokoro-js@1.2.1 @echogarden/espeak-ng-emscripten@0.3.5
node scripts/gerar-vozes.mjs
npm prune                      # tira as bibliotecas de voz do node_modules depois
```

Se uma fala for editada e a voz não for gerada de novo, o jogo usa a voz do aparelho só naquela linha.

## Tecnologias

| Item | Versão |
|---|---|
| Expo SDK | 58 |
| React Native | 0.88 (com React Native Web para o navegador) |
| TypeScript | 6.0, modo `strict` |
| Navegação | React Navigation 7 (native stack) |
| Desenho | react-native-svg |
| Áudio e voz | expo-audio e expo-speech |
| Fontes | expo-font com Cinzel e Inter |
| Armazenamento local | AsyncStorage |
| Testes | Jest com `jest-expo` |
| Lint | ESLint com `eslint-config-expo` |

## Como executar

Pré-requisitos: Node.js 20 LTS ou superior (testado com o Node 24) e a API rodando (veja o README de [`museu-ia-api`](https://github.com/Caio1137/museu-ia-api)).

```bash
npm install
npm run web        # navegador do computador
npm start          # QR code para abrir no celular com o app Expo Go
npm run android    # emulador Android
```

No PowerShell do Windows, se aparecer "a execução de scripts foi desabilitada", use `npm.cmd run web`.

O app procura a API em `http://localhost:8080` (no emulador Android, `http://10.0.2.2:8080`). **No celular físico**, copie `.env.example` para `.env`, coloque o IP do computador na rede Wi-Fi e reinicie o `npm start`:

```
EXPO_PUBLIC_API_URL=http://192.168.0.10:8080
```

### Outros comandos

```bash
npm test           # 37 testes
npm run typecheck  # checagem de tipos
npm run lint       # ESLint
npx expo export --platform web   # versão web estática na pasta dist/
npm run web:final  # gera a versão de produção e abre em http://localhost:8082
```

### Desempenho (e o que usar na apresentação)

- As animações contínuas (personagens respirando e piscando, engrenagens, chuva, LEDs, partículas, portal) usam o componente `Movimento` (`src/game/componentes/Movimento.tsx`). No navegador, ele entrega cada movimento à Web Animations API: quem anima é a GPU, sem JavaScript nem React a cada quadro. No celular, usa o `Animated` com driver nativo.
- Animação fora da tela, ou numa tela que ficou para trás na navegação, fica pausada. O navegador não consegue animar essas peças na GPU e passaria a recalcular estilos a cada quadro.
- Os cenários grandes e os personagens são memorizados (`memo`): uma fala nova ou um clique não redesenha a sala inteira.
- A travessia do portal só revela a tela nova depois que ela já foi desenhada, então o vórtice não engasga no meio do clarão.
- Medido no Chrome desta máquina: com a tela parada, a CPU fica perto de zero e o jogo roda no ritmo do monitor.
- `npm run web` é o modo de desenvolvimento, bem mais pesado ao montar cada tela. **Para a apresentação use `npm run web:final`**, a versão de produção, em que montar uma sala leva cerca de 0,1 s.

## Registro de interações

`src/services/analytics.ts` monta cada evento com sessão, eixo, data e hora e o coloca numa fila guardada no aparelho, enviada em lotes para `POST /api/interacoes/lote`.

- **Sem conexão**: o jogo continua; o indicador avisa quantos registros aguardam, e o envio é tentado de novo em 2, 5, 15 e 30 segundos. Nada se perde se o app fechar.
- **Sessão anônima**: um UUID aleatório guardado no aparelho. Nenhum dado pessoal é pedido (LGPD).

| Evento | Quando |
|---|---|
| `SESSAO_INICIADA` | Primeira abertura ou novo jogo |
| `TELA_VISITADA` | Prólogo, epílogo, arquivo, créditos, painel e configurações |
| `ERA_ACESSADA` | Ao entrar na sala de uma era |
| `FICHA_ABERTA` | Ao tocar num objeto e recuperar uma memória |
| `DESAFIO_INICIADO` | Início de um duelo ou do desafio do Núcleo |
| `RESPOSTA_ENVIADA` | A cada carta lançada, com acerto, pontos e tempo gasto |
| `DICA_USADA` | Ao pedir ajuda ao guardião |
| `DESAFIO_CONCLUIDO` | Fim de um duelo ou do desafio do Núcleo |
| `JOGO_CONCLUIDO` | Fim do jogo |

## Estrutura de pastas (MVVM)

```
App.tsx                 Raiz: fontes, configurações, progresso, menus e navegação
scripts/                gerar-audio.mjs (trilha e efeitos), gerar-vozes.mjs (vozes), lib/sintese.mjs
assets/audio/           musica/ (MP3), efeitos/ (WAV), vozes/pt e vozes/en (MP3), gerados pelos scripts
src/
  screens/              Views: Titulo, Historia, Mapa, Era, Duelo, Nucleo, Certificado, Arquivo, Creditos, Painel
  viewmodels/           ViewModels: hooks por tela, Context e reducer do progresso
  models/               Domínio: Desafio (abstrata), DesafioQuiz, DesafioOrdenacao, Era, fábrica
  game/arte/            Desenhos SVG: personagens, cenários das eras, animações das salas, cenas da história, mapa
  game/componentes/     Peças de jogo: câmera, transições, caixa de diálogo, palco, partículas, animações, HUD, menus
  components/           Interface reutilizável: Texto, BotaoJogo, Moldura, Etiqueta, Tela, Estados, Encaixar
  configuracoes/        Configurações do jogador (idioma, legendas, narração, áudio, acessibilidade)
  i18n/                 Textos da interface em português e inglês
  data/                 eras.json, eras.en.json (conteúdo), historia.ts (roteiro) e o validador
  services/             API, fila de analytics, sessão, áudio, narração e armazenamento local
  hooks/                Consulta à API, layout responsivo, sincronização, registro de visita
  navigation/           Navegador, rotas e referência global de navegação
  theme/                Paleta noturna, cores das eras, fontes e espaçamentos
  utils/                Funções puras: pontuação, embaralhar, listas
  __tests__/            Testes Jest
```

Onde cada paradigma (orientação a objetos, funcional, reativo) foi aplicado: [PARADIGMAS.md](PARADIGMAS.md).

## Como editar o conteúdo e a história

- **Fichas, perguntas, dicas, explicações e linha do tempo**: `src/data/eras.json` (português) e `src/data/eras.en.json` (inglês). Os dois precisam ter os mesmos ids e as mesmas respostas certas.
- **Falas da história** (prólogo, guardiões, Ruído, Núcleo, epílogo): `src/data/historia.ts`, nos dois idiomas.
- **Posição de cada memória no cenário**: `PONTOS_DE_MEMORIA` em `src/game/arte/CenasEras.tsx`.
- **O que se mexe em cada sala**: `ANCORAS` em `CenasEras.tsx` (posições) e `src/game/arte/VidaEras.tsx` (animações).
- **Vozes**: depois de mudar uma fala, gere as vozes de novo (veja "Arte, som e direitos").

Depois de editar, rode `npm test`: o teste de conteúdo aponta o erro exato (resposta inexistente, id repetido, era sem conteúdo brasileiro, ficha sem fonte, versão em inglês diferente da portuguesa, ficha sem posição no cenário).

Fichas com `"revisado": false` ainda precisam ser conferidas pelo grupo, e as que têm `"verificar"` dizem o que confirmar. Esses campos não aparecem no jogo.

## Acessibilidade e usabilidade

- Vozes gravadas para todas as falas (a música abaixa durante a fala) e opção de legendas.
- Tamanho de texto grande, velocidade do texto ajustável e opção de reduzir animações. Se o sistema pedir menos movimento, tremores e clarões ficam suaves; a opção desliga o resto.
- Título, mapa, salas, duelo e Núcleo nunca rolam: numa janela baixa, o conteúdo diminui de escala até caber (`src/components/Encaixar.tsx`). Nas telas de menu e leitura, as barras de rolagem são finas e discretas e só aparecem quando o conteúdo não cabe.
- Alvos de toque de pelo menos 48 px; contraste AA sobre fundos escuros.
- Acerto e erro indicados por cor, símbolo e texto.
- Botões, cartas e alternadores com papéis e rótulos para leitores de tela; a linha do tempo usa setas em vez de arrastar; no celular, as memórias da sala também aparecem em lista.
- No computador, Espaço e Enter avançam os diálogos.
