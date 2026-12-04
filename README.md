# IAra: Memórias da Inteligência

Jogo do Museu Gamificado (eixo Inteligência Artificial) feito para o Projeto Integrador 2026/2.

Um raio atinge o museu e o Ruído, uma criatura de dados corrompidos, apaga a memória da IAra, a guia holográfica. O jogador é o Nico, estagiário do turno da noite, que atravessa cinco portais para as eras da computação, conversa com os guardiões de cada época, recupera memórias (sempre com fonte) e enfrenta o Ruído em duelos de perguntas. Toda era tem também acontecimentos do Brasil.

Cada ação do jogador é enviada para a nossa API, [museu-ia-api](https://github.com/Caio1137/museu-ia-api), que grava tudo no banco para Analytics.

Grupo: Caio Caetano Marques, Ruben Borges de Souza e Pedro Lucas.

## Funcionalidades

- **Tela de título** com menu: continuar, novo jogo, arquivo, configurações, créditos e painel do professor
- **Prólogo e epílogo** em cenas ilustradas com diálogo
- **Mapa do museu** com os cinco portais (um por período) e o Núcleo; mostra o que já foi restaurado
- **Salas das eras**: o jogador explora o cenário e recupera memórias (fichas com texto e fonte), incluindo os marcos do Brasil de cada período
- **Duelos contra o Ruído**: perguntas sobre a era; acerto fere o Ruído, erro apaga a lanterna; dica do guardião custa pontos; sempre aparece a explicação da resposta
- **Núcleo (desafio final)**: montar a linha do tempo na ordem certa, juntando o que foi visto nas cinco eras
- **Certificado** com o desempenho por era
- **Arquivo de memórias** com todas as fichas recuperadas
- **Progresso** salvo no aparelho (selos no mapa e barra de memória da IAra)
- **Configurações**: português ou inglês, vozes, legendas, velocidade e tamanho do texto, música, efeitos e reduzir animações
- **Painel do professor** com o resumo das interações gravadas pela API

## Fontes

Cada ficha tem a sua fonte no campo `fonte` de `src/data/eras.json`. No jogo, a fonte aparece junto da memória recuperada e a lista completa fica na tela de créditos, com link quando existe. O teste de conteúdo não deixa passar ficha sem fonte.

## Tecnologias

- Expo SDK 58, React Native 0.88 e TypeScript (strict)
- React Navigation (native stack)
- react-native-svg para toda a arte
- expo-audio e expo-speech
- AsyncStorage
- Jest (jest-expo) e ESLint

## Como executar

Precisa do Node.js 20 ou mais novo e da API rodando (ver o README da [museu-ia-api](https://github.com/Caio1137/museu-ia-api)).

```bash
npm install
npm run web        # abre no navegador (modo desenvolvimento)
npm start          # QR code para abrir no celular pelo Expo Go
npm run android    # emulador Android
```

Para apresentar, use a versão de produção, que é bem mais leve:

```bash
npm run web:final  # gera a build e abre em http://localhost:8082
```

O app procura a API em `http://localhost:8080` (no emulador Android, `http://10.0.2.2:8080`). Para testar no celular, copie o `.env.example` para `.env` e coloque o IP do computador na rede:

```
EXPO_PUBLIC_API_URL=http://192.168.0.10:8080
```

No PowerShell, se aparecer "a execução de scripts foi desabilitada", use `npm.cmd` no lugar de `npm`.

Outros comandos:

```bash
npm test           # testes (Jest)
npm run typecheck  # checagem de tipos
npm run lint       # ESLint
```

## Registro de interações

O `src/services/analytics.ts` monta cada evento com a sessão, o eixo, a data e a hora e coloca numa fila salva no aparelho. A fila é enviada em lotes para `POST /api/interacoes/lote`. Se a internet cair, o jogo continua e o envio é tentado de novo depois (2, 5, 15 e 30 segundos); nada se perde se o app fechar.

A sessão é anônima: um UUID gerado no aparelho. O jogo não pede nenhum dado pessoal (LGPD).

| Evento | Quando é enviado |
|---|---|
| `SESSAO_INICIADA` | Primeira abertura ou novo jogo |
| `TELA_VISITADA` | Prólogo, epílogo, arquivo, créditos, painel e configurações |
| `ERA_ACESSADA` | Entrada na sala de uma era |
| `FICHA_ABERTA` | Ao recuperar uma memória na sala |
| `DESAFIO_INICIADO` | Início de um duelo ou do desafio do Núcleo |
| `RESPOSTA_ENVIADA` | Cada carta lançada (acerto, pontos e tempo) |
| `DICA_USADA` | Pedido de ajuda ao guardião |
| `DESAFIO_CONCLUIDO` | Fim de um duelo ou do Núcleo |
| `JOGO_CONCLUIDO` | Fim do jogo |

O painel do professor (menu principal) mostra o resumo do que a API gravou.

## Estrutura (MVVM)

```
App.tsx              fontes, configurações, progresso e navegação
src/
  screens/           telas (View)
  viewmodels/        hooks de cada tela e o progresso (Context + reducer)
  models/            Desafio (abstrata), DesafioQuiz, DesafioOrdenacao, Era
  services/          API, fila de analytics, sessão, áudio e armazenamento
  game/arte/         personagens, cenários e mapa em SVG
  game/componentes/  câmera, transições, caixa de diálogo, animações
  components/        componentes de interface reutilizáveis
  configuracoes/     configurações do jogador
  data/              conteúdo das eras (pt e en), roteiro e validação
  i18n/              textos da interface
  hooks/, navigation/, theme/, utils/
  __tests__/         testes
scripts/             geração da trilha, dos efeitos e das vozes
assets/audio/        áudios gerados pelos scripts
```

Os paradigmas usados em cada parte estão em [PARADIGMAS.md](PARADIGMAS.md).

## Decisões técnicas

- **MVVM**: as telas só desenham; a lógica fica nos ViewModels (hooks) e nos models.
- **Fila offline de eventos**: o jogo não depende da internet para funcionar; os eventos esperam no aparelho e vão em lote.
- **Sessão gerada no app** (UUID): permite registrar eventos antes de falar com a API e não coleta dado pessoal.
- **Conteúdo em JSON validado**: dá para corrigir textos e fontes sem mexer no código, e o teste aponta o erro.
- **Arte em SVG e áudio sintetizado em código**: nada de imagens ou músicas de terceiros (direitos autorais).
- **Animações pela Web Animations API no navegador**: rodam na GPU e pausam fora da tela; foi o que resolveu o travamento do jogo.
- **Telas de jogo sem rolagem**: o conteúdo diminui de escala até caber, do celular ao computador.

## Conteúdo

- Fichas, perguntas e linha do tempo: `src/data/eras.json` e `src/data/eras.en.json` (os dois precisam ter os mesmos ids e respostas).
- Falas da história: `src/data/historia.ts`.
- Posição das memórias em cada sala: `PONTOS_DE_MEMORIA` em `src/game/arte/CenasEras.tsx`.

Depois de mudar o conteúdo, rode `npm test`: o teste de conteúdo mostra o que está errado (id repetido, resposta que não existe, ficha sem fonte, era sem conteúdo do Brasil etc.).

## Arte, música e vozes

A arte é toda vetorial e foi desenhada em código. As músicas e os efeitos são sintetizados pelo `scripts/gerar-audio.mjs`, sem arquivos de terceiros. As vozes foram geradas localmente com o modelo aberto Kokoro-82M (licença Apache 2.0) e passaram por efeitos próprios. Fontes: Cinzel e Inter (SIL Open Font License).

Para gerar os áudios de novo:

```bash
node scripts/gerar-audio.mjs

# vozes (só se alguma fala mudar; na primeira vez baixa o modelo, uns 330 MB)
npm install --no-save kokoro-js@1.2.1 @echogarden/espeak-ng-emscripten@0.3.5
node scripts/gerar-vozes.mjs
npm prune
```

## Acessibilidade

- Vozes em todas as falas e opção de legendas
- Tamanho e velocidade do texto ajustáveis, opção de reduzir animações
- Telas do jogo sem rolagem: numa janela pequena o conteúdo diminui até caber
- Botões de pelo menos 48 px e contraste alto sobre o fundo escuro
- Acerto e erro mostrados com cor, símbolo e texto
- Rótulos para leitor de tela; no computador, Espaço e Enter avançam os diálogos
