# Paradigmas aplicados

Onde cada critério da disciplina de Paradigmas de Linguagem de Programação aparece no código do app (`museu-ia-app`) e da API (`museu-ia-api`).

## 1. Classes e objetos

- `src/models/Era.ts`: cada era do museu é um objeto que encapsula o conteúdo vindo do JSON.
- `src/services/audio.ts`: `ServicoAudio`, que guarda os players, troca a lista de músicas conforme o lugar do jogo (`ambiente`) e emenda uma faixa na outra com fade.
- `scripts/lib/sintese.mjs`: `Oscilador`, `FiltroSVF` e `Faixa`, objetos com estado próprio (fase, memória do filtro, canais) usados para compor a trilha.
- `src/models/DesafioQuiz.ts` e `src/models/DesafioOrdenacao.ts`: desafios do jogo.
- `src/services/analytics.ts`: `AnalyticsService`, com estado interno (fila, tentativas) e uma instância única usada pelo app.
- `src/services/api.ts`: `ErroApi`, erro próprio com status HTTP e campos inválidos.
- API: entidades `Sessao` e `Interacao`, serviços e controllers (`museu-ia-api/src/main/java/br/com/museuia/api/`).

## 2. Herança, abstração e polimorfismo

- **Abstração**: `src/models/Desafio.ts` é uma classe abstrata. Define o que todo desafio tem (id, título, instruções, era) e o que todo desafio faz (`avaliar`), sem dizer como.
- **Herança**: `DesafioQuiz` e `DesafioOrdenacao` estendem `Desafio`.
- **Polimorfismo**:
  - `avaliar(resposta, dicasUsadas)` tem uma implementação em cada subclasse (acertar a alternativa no quiz; posições corretas na linha do tempo).
  - `pontuacaoMaxima()` vem pronta da classe base e é sobrescrita (`override`) em `DesafioOrdenacao`.
  - `telaAnalytics()` é herdada e usa o `tipo` de cada subclasse.
  - `src/models/DesafioFactory.ts` cria a subclasse certa a partir da definição; quem usa só conhece `Desafio`.
  - Teste em `src/__tests__/desafios.test.ts`.
- API: `Sessao` implementa a interface `Persistable` do Spring Data; `GlobalExceptionHandler` trata exceções diferentes por tipo.

## 3. Encapsulamento e modularização

- Campos `private readonly` em `DesafioQuiz`, `DesafioOrdenacao` e `Era`; acesso só por getters e métodos.
- `AnalyticsService` esconde a fila e as tentativas; as telas usam apenas `registrar`, `assinar` e `status`.
- Um módulo por responsabilidade: `services/` fala com o mundo externo, `models/` guarda regras de domínio, `viewmodels/` prepara dados para as telas.
- API: entidades sem setters, construtor `protected` para a JPA, camadas Controller, Service e Repository.

## 4. Funções e métodos com responsabilidade clara

- `src/utils/pontuacao.ts`: só calcula pontos.
- `src/utils/listas.ts`: só reorganiza listas.
- `src/services/sessao.ts`: só cria, lê e apaga a sessão anônima.
- `src/services/armazenamento.ts`: só lê e grava no armazenamento local.
- `src/data/validarConteudo.ts`: uma função de validação por tipo de bloco (era, ficha, quiz, linha do tempo).
- API: `ProgressoCalculadora.calcular` só calcula; `InteracaoService.registrar` só registra.

## 5. Streams e estados reativos

- `useReducer` + Context (`src/viewmodels/ProgressoContext.tsx`): qualquer mudança no progresso re-renderiza as telas que dependem dele.
- Context de configurações (`src/configuracoes/ConfiguracoesContext.tsx`): trocar o idioma ou o tamanho do texto atualiza o jogo inteiro na hora.
- Valores animados (`Animated.Value`) em `src/game/componentes/Animacoes.tsx` e no duelo: tremores, clarões, projétil e barras de vida reagem ao estado da luta.
- Movimentos declarativos (`src/game/componentes/Movimento.tsx`): cada peça diz só *o que* se mexe (trilhas de 0 a 1 por ciclo), e o motor decide *como*. No navegador vira uma animação da Web Animations API, executada pela GPU; no celular, `Animated` com driver nativo. A animação reage ao ambiente: um `IntersectionObserver` pausa o que sai da tela, e a opção "Reduzir animações" desliga tudo. Usado nas salas (`src/game/arte/VidaEras.tsx`), nos personagens (respirar, piscar, falar), no mapa, no Núcleo e nas partículas.
- Transições (`src/game/componentes/Transicao.tsx`): um progresso de 0 a 3 descreve as fases cobrir, segurar e revelar, e cada camada declara como reage a ele. A troca de tela acontece no meio, por callback, e a revelação espera a tela nova ser desenhada.
- A caixa de diálogo avisa quem está falando (`aoMudarFalante`), e a cena reage animando o personagem certo.
- Padrão Observer em `AnalyticsService.assinar`, consumido por `useSyncExternalStore` em `src/hooks/useSincronizacao.ts`: o indicador "Progresso salvo / Sem conexão" reage sozinho ao estado da fila.
- `useState` e `useEffect` nos ViewModels (`useQuizViewModel`, `useLinhaDoTempoViewModel`) e em `useConsultaApi`, com estados de carregamento e erro.
- API: Java Stream API em `ProgressoCalculadora`, `AnalyticsService` e `InteracaoService.registrarLote`.

## 6. Interface com componentes declarativos e reutilizáveis

O critério fala em "widgets", termo do Flutter; no React Native o equivalente são componentes. Estes são usados em várias telas:

| Componente | Usado em |
|---|---|
| `Personagem` | Desenha qualquer um dos 8 personagens, de corpo inteiro ou em retrato, parado ou vivo (respira, pisca, fala), em todas as telas do jogo |
| `TransicaoProvider` / `useTransicao` | Portal das eras, entrada do duelo e fade, em qualquer troca de tela |
| `Movimento` | Qualquer peça que se mexe sozinha: personagens, objetos das salas, anéis do mapa, vórtice do Núcleo, partículas, seta do diálogo |
| `Encaixar` | Título, mapa e Núcleo: faz o conteúdo caber na tela sem rolagem |
| `VidaEra`, `SombraNoChao` | Animações e sombras por cima dos cenários das salas |
| `CaixaDialogo` | Prólogo, epílogo, salas das eras, duelos e Núcleo |
| `BotaoJogo` e `Texto` | Todas as telas |
| `Moldura` | Mapa, memórias, duelo, configurações, certificado, arquivo, créditos, painel |
| `Palco`, `CenaSvg` e `Vinheta` | Título, história, mapa, salas, duelo e Núcleo |
| `Flutuar`, `Pulsar`, `Surgir`, `Particulas` | Animações reaproveitadas em todas as cenas |
| `BarraVida` | Duelo (Ruído e lanterna) e mapa (memória da IAra) |
| `Etiqueta`, `Grade`, `Tela`, `EstadoCarregando`, `EstadoErro`, `IndicadorSincronizacao` | Telas de menu, mapa e certificado |

## 7. Programação funcional

- **Funções puras**: `enquadrar`, `enquadrarPanorama` e `naTela` (`src/game/componentes/Camera.ts`, com testes em `camera.test.ts`), que calculam que parte da sala aparece em cada tela; `valorNaFaixa`, `quadrosChave`, `quadrosAmostrados`, `piscada`, `onda` e `reta` (`src/game/componentes/trilhas.ts`, com testes em `trilhas.test.ts`), que transformam a descrição de um movimento em quadros-chave; `engrenagem`, `contornoIrregular` e `pontosEspalhados` (`src/game/arte/formas.ts`), que geram os desenhos de forma determinística; os instrumentos de `scripts/lib/sintese.mjs` (cada nota é uma função da frequência e do tempo), além de `calcularPontuacao`, `calcularPontuacaoParcial`, `resumirResultados` (`src/utils/pontuacao.ts`), `embaralhar`, `moverItem`, `sementeDeTexto`, os seletores de `progressoReducer.ts` (`eraDesbloqueada`, `percentualMemoria`, `pontuacaoTotal`) e `validarConteudo`.
- **Imutabilidade**: `progressoReducer` nunca altera o estado recebido, sempre devolve um objeto novo (testado em `progressoReducer.test.ts`); tipos com `readonly`; a fila de analytics é substituída, não modificada.
- **Funções de ordem superior**: `map`, `filter`, `reduce`, `every`, `some` e `flatMap` sobre eras, fichas e resultados.
- API: `ProgressoCalculadora` é uma função pura com streams; DTOs são `record`s imutáveis.

## 8. Padrão arquitetural

**MVVM** no app:

| Camada | Pasta | Exemplo |
|---|---|---|
| Model | `src/models/`, `src/services/`, `src/data/` | `DesafioQuiz`, `AnalyticsService`, `eras.json` |
| ViewModel | `src/viewmodels/` | `useQuizViewModel` controla pergunta, dica, resposta e feedback |
| View | `src/screens/`, `src/components/` | `DueloScreen` só desenha o que o ViewModel entrega |

**Camadas** na API: Controller (HTTP e validação), Service (regras), Repository (banco).

## 9. Código limpo, legível e comentado

- Nomes em português, padronizados, sem abreviações obscuras.
- TypeScript em modo `strict`; ESLint (`npm run lint`) sem erros.
- Comentários JSDoc e Javadoc explicando o porquê de cada módulo.
- Testes: 37 no app (`npm test`) e 10 na API (`./mvnw test`).

## 10. Documentação

Este arquivo, os READMEs dos dois repositórios e os comentários no próprio código.
