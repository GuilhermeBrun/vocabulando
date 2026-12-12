# Vocabulando: jogo da memória de vocabulário em inglês

Jogo da memória de vocabulário. Enquanto a API do grupo não fica pronta, as palavras vêm de um banco local (mock) e o jogo abre na hora, sem rede. As cartas trazem palavras em inglês e a tradução em português: o jogador tem de achar cada par inglês ↔ português no menor tempo possível. Antes de cada nível, o jogador estuda as palavras em fichas; depois, pode revisar, fazer um quiz rápido e consultar tudo o que já estudou no caderno de palavras.

Trabalho final da disciplina **Front-end Engineering (FIAP, turma 11AOJR)**, feito em Angular.

## Integrantes

| Nome | RM |
| --- | --- |
| Guilherme Brun Moraes | 374592 |
| Vinicius Ribeiro Neri | 375190 |

## Links

| O quê | URL |
| --- | --- |
| Repositório público | https://github.com/GuilhermeBrun/vocabulando |
| Front publicado | https://vocabulando.vercel.app |
| API do grupo | _(preencher após o deploy do back)_ |

## Como funciona o jogo

| Nível | Cartas | Pares |
| --- | --- | --- |
| 1 | 4 | 2 |
| 2 | 6 | 3 |
| 3 | 8 | 4 |
| 4 | 10 | 5 |

- Cada par é a carta da palavra em inglês e a carta em português: a tradução curta (`translation`) ou, se ela faltar, a explicação (`description`).
- Os níveis abrem em sequência: o nível 2 libera quando você vence o 1, e assim por diante.
- **Estudo antes do jogo:** ao escolher um nível, as palavras dele aparecem uma por vez em fichas. A frente traz a palavra em inglês, o pictograma e o botão de ouvir; o verso, a tradução, a explicação e a frase de exemplo. As fichas passam como cartões de um monte: avançando, a de cima sai para a esquerda e a próxima sobe do monte; voltando, a anterior volta por cima. As setas ← → do teclado passam as fichas, e o botão **Começar o jogo** fica sempre à mão para quem quiser pular o estudo.
- Cada nível pede só as palavras de que precisa (N = número de pares) e embaralha as cartas. Com o mock, elas são sorteadas do banco local na hora; com a API, vêm de `GET /ask?quantidade=N`.
- **Tempo:** o cronômetro começa na primeira carta virada e para no último par.
- **Jogadas:** cada tentativa de par conta uma jogada. Um par errado fecha sozinho depois de menos de 1 segundo, ou na hora, se você virar outra carta.
- **Recordes:** o melhor tempo, as melhores estrelas de cada nível e os níveis liberados ficam salvos no navegador (`localStorage`). A tela de níveis mostra os recordes e as estrelas.
- **Estrelas:** de 1 a 3 por nível. Só tira estrela o erro de memória: errar o par de uma carta que você já tinha visto. Errar com cartas novas é sorte, não conta. Sem erro de memória, 3 estrelas; até metade dos pares, 2; mais que isso, 1.
- **Sequência:** acertos seguidos mostram o aviso "Sequência ×N", e o som do acerto fica um pouco mais agudo a cada par.
- **Fim do nível:** mostra o tempo (contando até o valor final), as jogadas, as estrelas, o carimbo de novo recorde e as palavras do nível com tradução, explicação e exemplo.
- **Continuar estudando:** no resultado, **Revisar as fichas** abre as fichas do nível de novo, e **Fazer o quiz** pergunta, para cada palavra, qual termo em inglês tem aquele significado ou qual completa a frase de exemplo, com quatro opções. As duas voltam para o resultado.
- **Caderno de palavras:** a aba **Caderno**, na tela inicial, guarda todas as palavras já estudadas, com busca por palavra ou tradução (sem diferenciar acentos), pronúncia e o botão **Marcar como dominada**. O caderno fica salvo no navegador (`localStorage`, chave `vocabulando:caderno:v1`).
- **Visual:** o tema é um caderno escolar, com folha pautada e margem vermelha. O conteúdo é escrito direto na folha, como num livro: sem cards nem botões com borda (só as cartas do jogo e a ficha de estudo são papel solto). Ao passar o mouse, tocar ou focar pelo teclado, uma caneta circula o item (vermelha no mouse e no toque, azul no foco). Letra de mão (fonte Caveat) nas anotações e na ação principal.
- **Tema escuro:** o botão de lua, no topo ao lado do som, troca o caderno claro pelo "caderno à noite": folha azul-escura, tinta clara, caneta azul-clara e marca-texto dourado, com contraste conferido (WCAG AA). Na primeira visita segue o modo do sistema; depois vale a escolha, salva no navegador (`localStorage`, chave `vocabulando:tema:v1`). Um script no `index.html` aplica o tema antes de a página aparecer, para não piscar claro.
- **Anotações de revisão:** no resultado, no caderno e no verso da ficha, cada palavra aparece como anotação à mão num caderno de revisão: a palavra sublinhada, "→ tradução", "= significado" e "ex.:" com a palavra no marca-texto. As anotações ficam pousadas nas linhas da folha (a diretiva [`on-lines.ts`](./frontend/src/app/shared/directives/on-lines/on-lines.ts) alinha a lista à pauta).
- **Som:** efeitos ao virar carta, acertar, errar, terminar o nível, bater recorde e liberar nível. O som do resultado toca depois que a carta vira, para não entregar a resposta. O botão no topo liga e desliga, e a escolha fica salva.
- **Pronúncia:** ao virar a carta em inglês no jogo, o navegador fala a palavra (só com o som ligado). Nas fichas de estudo, a palavra só é falada no botão de ouvir. Nas fichas, no resultado e no caderno, os botões de ouvir falam a palavra e a frase de exemplo. Usa a voz do sistema (Web Speech API), então a voz muda de aparelho para aparelho; sem suporte, os botões não aparecem.
- **Animações:** cartas distribuídas uma a uma, virada 3D, brilho no par certo, troca de tela como uma folha de caderno virando, com o verso aparecendo na dobra (View Transitions API, onde houver; avança para a esquerda e volta para a direita, conforme `pageTurn` em [`app.utils.ts`](./frontend/src/app/app.utils.ts)) e o nível liberado crescendo na lista. Com "reduzir movimento" ligado no sistema, as animações saem e o tempo aparece direto.
- **Imagens:** pictogramas do OpenMoji nas cartas em inglês e nos cards do resultado, e duas ilustrações em SVG feitas para o tema (caixa e pilha de fichas).
- **Carregando e erros (só com a API ligada):** enquanto carrega, mostra o esqueleto do tabuleiro. Se a resposta passar de 5 segundos, avisa que a primeira carga pode levar até 1 minuto (a API gratuita pode estar acordando). Em erro (`429`, falha da API, rede, tempo esgotado, formato inesperado ou palavras de menos), mostra a mensagem e o botão **Tentar de novo**.
- **Acessibilidade:** dá para jogar pelo teclado, e cada carta tem um nome acessível que diz o estado dela.
- **Dados:** o banco local tem 30 palavras ([`mock-words.constants.ts`](./frontend/src/app/shared/data-access/words/mock-words.constants.ts)) no mesmo formato da API do grupo (ver [`backend/mock/ask.json`](./backend/mock/ask.json)). Para usar a API, veja [Ligar a API do grupo](#ligar-a-api-do-grupo).

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | Angular 22: componentes standalone, signals e sem zone.js |
| Estilo | Tailwind CSS 4, fontes Nunito e Caveat (Google Fonts) |
| Dados | Mock local hoje; API do grupo (`GET /ask`) quando `useMock` for `false` |
| Testes | Vitest pelo `ng test`, com `HttpTestingController` |
| Qualidade | ESLint com as regras de Angular, TypeScript e JSDoc e as do SonarJS (as mesmas do SonarQube), Prettier |
| Linguagem | TypeScript 6, em modo estrito |

## Estrutura

Organizado em camadas: `core` (o que é do app inteiro), `shared` (o que mais de uma tela usa) e `pages` (uma pasta por tela, com `components/` para as partes exclusivas dela). Cada pasta tem um `index.ts` como fronteira pública, e os imports entre camadas usam os aliases `@core/*`, `@shared/*`, `@pages/*` e `@env/*`. Tipos, constantes e funções auxiliares ficam em arquivos próprios (`*.types.ts`, `*.constants.ts`, `*.utils.ts`), ao lado de quem os usa. Os estilos globais (tokens do Tailwind, tema escuro, virada de página, botões e letra de mão) ficam em `src/styles/`, divididos por assunto; o que é de uma tela só fica no `.css` dela.

```text
tf-front-fiap/
├── frontend/                       # App Angular
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── sons/                   # Efeitos sonoros (Kenney, CC0)
│   │   ├── pictogramas/            # Pictogramas das palavras (OpenMoji, CC BY-SA 4.0)
│   │   └── ilustracoes/            # Ilustrações SVG do tema
│   ├── eslint.config.mjs           # Regras do ESLint + SonarJS
│   ├── vercel.json                 # Build, saída, cache e cabeçalhos de segurança na Vercel
│   └── src/
│       ├── environments/environment.ts   # useMock, URL da API e timeout
│       ├── styles.css                    # Só junta os estilos globais (@import)
│       ├── styles/                       # tokens, animations, theme-dark, page-turn, base e components/
│       └── app/
│           ├── app.*                     # Casca e fluxo das telas: níveis/caderno → estudo → jogo → resultado → revisão/quiz
│           ├── core/
│           │   ├── layout/               # Cabeçalho (logo, tema, som) e rodapé
│           │   ├── page-turn/            # Troca de tela virando a folha (View Transitions API)
│           │   └── theme/                # Tema claro ou escuro (segue o sistema até a pessoa escolher)
│           ├── shared/
│           │   ├── audio/                # Efeitos sonoros (Web Audio API) e pronúncia (Web Speech API)
│           │   ├── components/           # icon, speak-button, star-rating, step-progress, word-card, word-notes
│           │   ├── data-access/
│           │   │   ├── words/            # GET /ask, mock local, validação da resposta e mensagens de erro
│           │   │   ├── progress/         # Recordes e níveis liberados (localStorage)
│           │   │   └── notebook/         # Caderno de palavras estudadas (localStorage)
│           │   ├── directives/on-lines/  # Alinha um bloco às linhas da pauta da página
│           │   ├── game/                 # Regras: níveis, baralho, par, erros de memória, estrelas
│           │   ├── pipes/                # duration (m:ss,d) e pictogram
│           │   └── utils/                # duration, random, storage e text (busca sem acento, destaque)
│           └── pages/
│               ├── home/                 # Níveis e Caderno (abas), com level-select e notebook-view
│               ├── study-deck/           # Fichas de estudo (antes do jogo e na revisão)
│               ├── loading-screen/       # Esqueleto do tabuleiro enquanto a API responde
│               ├── error-screen/         # Erro ao buscar as palavras
│               ├── game-board/           # Tabuleiro, com game-card (carta) e game-stats (pares, tempo, jogadas)
│               ├── level-summary/        # Resultado do nível, com confetti
│               └── quick-quiz/           # Quiz rápido
└── backend/                        # API do grupo: feita por outra pessoa
    └── mock/ask.json               # Mock da resposta de GET /ask, molde para o back
```

## Como executar

Pré-requisito: **Node.js 22.22.3+ ou 24.15+** (exigência do Angular 22) e npm.

```bash
cd frontend
npm install
npm start          # http://localhost:4200
```

Outros comandos, todos dentro de `frontend/`:

```bash
npm run build          # build de produção em dist/vocabulando/browser
npm run test:ci        # testes unitários uma vez (npm test fica em modo watch)
npm run test:coverage  # testes com relatório de cobertura em coverage/
npm run lint           # ESLint com as regras do projeto e do SonarJS
npm run format:check   # confere a formatação (npm run format corrige)
```

### Ligar a API do grupo

Em [`frontend/src/environments/environment.ts`](./frontend/src/environments/environment.ts), troque `useMock` para `false` e preencha `apiBaseUrl` com a URL da API, sem barra no final. Depois gere o build de novo. Com `useMock: true` (padrão de hoje), o front não chama rede nenhuma.

## Deploy

### Vercel

1. Importe o repositório na Vercel.
2. Em **Root Directory**, escolha `frontend`.
3. Clique em **Deploy**. O resto vem do [`frontend/vercel.json`](./frontend/vercel.json): instalação com `npm ci`, build com `npm run build`, saída em `dist/vocabulando/browser`, cache de 1 ano para os arquivos com hash (`main-*.js`, `styles-*.css`) e cabeçalhos de segurança. A versão do Node vem do `engines` do `package.json`.

### Netlify (alternativa)

- **Base directory:** `frontend`
- **Build command:** `npm run build`
- **Publish directory:** `frontend/dist/vocabulando/browser`

A página não tem rotas, então não precisa de regra de rewrite para SPA.

## Back-end (API do grupo)

Outra pessoa do grupo vai fazer o back. Por enquanto ele é só um mock: [`backend/mock/ask.json`](./backend/mock/ask.json) mostra o formato da resposta.

**Requisição:** `GET /ask?quantidade=N`. O front pede de 2 a 5 palavras, uma por par do nível.

**Resposta `200`:** um array direto com exatamente N palavras, todas diferentes entre si. Cada item tem:

| Campo | Conteúdo | Exemplo |
| --- | --- | --- |
| `word` | palavra em inglês | `"curious"` |
| `translation` | tradução curta em português | `"curioso"` |
| `description` | explicação do significado, em português | `"Curioso; interessado em aprender ou descobrir algo."` |
| `useCase` | frase de exemplo em inglês que usa a palavra | `"She is curious about other cultures."` |

**Erro:** status HTTP de erro (`429`, `500`…) com `{ "error": "mensagem para o usuário" }`. O front mostra essa mensagem.

Os testes do front leem esse mock e conferem que o banco local segue o mesmo formato. Se o formato mudar sem o front acompanhar, o teste falha.

## Créditos

- **Sons:** [Interface Sounds](https://kenney.nl/assets/interface-sounds), de Kenney, em domínio público (CC0). Convertidos para MP3.
- **Pictogramas:** [OpenMoji](https://openmoji.org), o projeto de emojis livres do HfG Schwäbisch Gmünd, sob a licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). O crédito também aparece no rodapé do app.
- **Ilustrações e logo:** feitas para este projeto, em SVG.

## Web Vitals (Lighthouse)

> Espaço para o print do Lighthouse, feito após o deploy. No Chrome, em aba anônima, abra a URL publicada, vá em DevTools → **Lighthouse**, marque Performance, Accessibility, Best Practices e SEO e clique em **Analyze page load**. Salve o print em `docs/lighthouse.png` e referencie aqui.

| Métrica | O que mede | Bom |
| --- | --- | --- |
| **FCP** (First Contentful Paint) | Tempo até aparecer o primeiro texto ou imagem na tela. | ≤ 1,8 s |
| **LCP** (Largest Contentful Paint) | Tempo até aparecer o maior elemento visível (aqui, o título da tela de níveis). Indica quando a página parece carregada. | ≤ 2,5 s |
| **TBT** (Total Blocking Time) | Tempo em que o JavaScript travou a página e impediu cliques entre o FCP e a página ficar interativa. No Lighthouse, aproxima o INP. | ≤ 200 ms |
| **CLS** (Cumulative Layout Shift) | O quanto o layout pula enquanto carrega. As cartas têm altura fixa e as fontes usam `display=swap` para evitar isso. | ≤ 0,1 |
| **Speed Index** | Velocidade com que o conteúdo visível vai sendo preenchido. | ≤ 3,4 s |
| **INP** (Interaction to Next Paint) | Tempo entre uma interação (ex.: virar uma carta) e a próxima atualização da tela. Só é medido com usuários reais (Chrome UX Report / PageSpeed Insights). | ≤ 200 ms |
