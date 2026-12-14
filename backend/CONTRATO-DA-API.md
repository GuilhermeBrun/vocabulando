# API de palavras: o que fazer e o contrato com o front

A API fica nesta pasta (`backend/`). Ela decide quais palavras o jogo usa e cuida das regras de vocabulário; o front só exibe e monta o jogo com o que recebe. Este arquivo descreve o que o front já aceita hoje: se a API seguir o contrato abaixo, o front funciona sem nenhuma mudança de código.

## O que fazer

- [x] Criar a API nesta pasta em Node.js, com Claude (Anthropic) ou OpenAI, conforme a chave em `AI_API_KEY`.
- [x] Implementar `GET /ask` exatamente como no [contrato](#contrato-get-ask).
- [x] Liberar o [CORS](#cors) para o front.
- [x] Guardar a chave da IA em variável de ambiente (`AI_API_KEY`), nunca no código nem em commit. `.env` e `.env.*` já estão no `.gitignore` da raiz (só o `.env.example` entra).
- [x] Disponibilizar health check em `/health` e documentação Swagger em `/api-docs` (só na execução local; na Vercel, só `/ask` é publicado).
- [x] Validar os endpoints automaticamente com `npm test`.
- [x] Publicar a API na Vercel, no mesmo projeto do front: a função [`frontend/api/ask.mjs`](../frontend/api/ask.mjs) responde em `/ask`.
- [x] Cadastrar `AI_API_KEY` nas variáveis de ambiente do projeto na Vercel e passar no [checklist de aceite](#checklist-de-aceite).
- [x] Ligar o front: o mock saiu, e o front chama `/ask` na mesma origem (`apiBaseUrl` vazio). No `ng serve`, o [`proxy.conf.json`](../frontend/proxy.conf.json) manda `/ask` para a API local.
- [x] No [README](../README.md), acrescentar a API na tabela de Links.
- [ ] Manter [`mock/ask.json`](./mock/ask.json) no formato do contrato: os testes do front leem esse arquivo e falham se o formato mudar.

## Contrato: `GET /ask`

### Requisição

```http
GET {apiBaseUrl}/ask?quantidade=N
```

- `quantidade`: quantas palavras o nível precisa, uma por par. A API aceita de 2 a 10; atualmente o front pede 2, 3, 4 ou 5 (níveis 1 a 4).
- Sem corpo, sem autenticação e sem cabeçalhos especiais. É um GET simples, que não dispara preflight de CORS.
- O front espera até **60 s** pela resposta. Depois de 5 s, avisa a pessoa de que a IA está demorando mais que o normal.

### Resposta de sucesso (`200`)

- `Content-Type: application/json`.
- O corpo é um **array direto**, sem envelope (nada de `{ "data": [...] }`), com **exatamente N** palavras.

| Campo | Tipo | Obrigatório | Conteúdo |
| --- | --- | --- | --- |
| `word` | string | sim | Palavra (ou expressão curta) em inglês. |
| `translation` | string | não, mas recomendado | Tradução curta em português. É o texto da carta em português; sem ela, a carta mostra a `description` inteira. |
| `description` | string | sim | Explicação do significado, em português. |
| `useCase` | string | sim | Frase de exemplo em inglês que usa a palavra. |

```json
[
  {
    "word": "curious",
    "translation": "curioso",
    "description": "Curioso; interessado em aprender ou descobrir algo.",
    "useCase": "She is curious about other cultures."
  },
  {
    "word": "borrow",
    "translation": "pegar emprestado",
    "description": "Pegar emprestado algo de alguém, com a intenção de devolver.",
    "useCase": "Can I borrow your dictionary?"
  }
]
```

### Regras que a API garante

As regras de vocabulário ficam na API. O front só confere o mínimo e descarta o que não serve:

- **Exatamente N itens.** Itens a mais são ignorados. Se, depois de descartar os inválidos e os repetidos, sobrarem menos de N, o front mostra o erro "Poucas palavras para este nível".
- **Sem repetição:** `word` diferentes entre si (sem diferenciar maiúsculas) e significados diferentes (`translation`, ou `description` quando não houver `translation`). Dois itens com o mesmo significado formariam pares ambíguos no jogo.
- **Campos obrigatórios preenchidos:** item sem `word`, `description` ou `useCase` (ou com texto vazio) é descartado. Espaços nas pontas são removidos.
- **A frase de exemplo usa a palavra como ela é escrita**, podendo ter sufixo (`improve` → "improved" serve; `study` → "studied" não serve). É assim que o front passa o marca-texto na palavra e monta a pergunta "complete a frase" do quiz; sem isso, o quiz pergunta só pelo significado.
- **Textos curtos para caber na carta:** `translation` de preferência com até 30 caracteres. Acima de 70, a letra da carta fica bem pequena.
- **Português do Brasil** em `translation` e `description`, com acentuação correta.

Os pictogramas das cartas existem só para uma lista fixa de palavras comuns, em [`word-pictogram.constants.ts`](../frontend/src/app/shared/data-access/words/word-pictogram.constants.ts). Palavras fora dela aparecem sem pictograma, e isso é esperado.

### Erros

Em qualquer erro, responda com o status HTTP de erro e um JSON com a mensagem para a pessoa, em português:

```json
{ "error": "Muitos pedidos em pouco tempo. Aguarde um minuto e tente de novo." }
```

O front mostra o texto de `error` como mensagem da tela de erro, com o botão **Tentar de novo**.

| Situação | Status | Título que o front mostra |
| --- | --- | --- |
| `quantidade` inválida | `400` | "Algo deu errado" |
| Limite de pedidos | `429` | "Limite de pedidos atingido" |
| Falha ao gerar as palavras (ex.: a Anthropic ou a OpenAI não respondeu) | `500`, `502` ou `503` | "A API não conseguiu gerar palavras" |
| Outro erro `4xx` | o status certo | "Algo deu errado" |

Casos em que o front decide sozinho:

- `200` com corpo que não é um array, ou sem nenhum item válido: "Resposta inesperada da API".
- Nenhuma resposta em 60 s: "A API demorou demais".
- Falha de rede ou CORS bloqueado: "Sem conexão com a API". No navegador, CORS errado aparece assim.

### CORS

A resposta precisa do cabeçalho `Access-Control-Allow-Origin` liberando:

- `https://vocabulando.vercel.app` (produção);
- `https://vocabulando-*.vercel.app` (prévias dos pull requests na Vercel);
- `http://localhost:4200` (desenvolvimento).

Como é um GET público, sem cookie nem login, `Access-Control-Allow-Origin: *` também serve. Na Vercel, front e API ficam na mesma origem, então o CORS só conta se a API for publicada em outro domínio.

## Checklist de aceite

Depois do deploy com a `AI_API_KEY` cadastrada, confira na URL publicada:

```bash
curl -i "https://vocabulando.vercel.app/ask?quantidade=3"    # 200, JSON, array com 3 palavras
curl -i "https://vocabulando.vercel.app/ask?quantidade=abc"  # 400 com { "error": "..." }
```

- [x] `200` com `Content-Type: application/json` e um array com exatamente N itens, para N de 2 a 10.
- [x] Todos os itens com `word`, `translation`, `description` e `useCase` preenchidos, sem `word` nem significado repetidos.
- [x] Cada `useCase` contém a própria `word`.
- [x] Erros com status certo e `{ "error": "..." }`.
- [x] Resposta com `Access-Control-Allow-Origin` que libera o front.
- [ ] Rodando o front em `http://localhost:4200` (`npm start`, com o proxy para a API local), os níveis 1 a 4 abrem e o quiz funciona.

## Regras do repositório

- A `main` é protegida: trabalhe num branch e abra um pull request. O merge exige os checks ESLint, Prettier, Testes e cobertura e Build, que rodam em todo PR.
- Mensagens de commit em Conventional Commits, em português (ex.: `feat(api): gera as palavras de GET /ask com o Claude`).
- Segredos só em variável de ambiente do provedor (na Vercel, em **Settings → Environment Variables**). Nada de chave, token ou `.env` no repositório.
- Hoje o front só chama `GET /ask`. Se mais alguma regra passar para a API (níveis ou pontuação, por exemplo), o contrato novo precisa ser combinado com o front antes.
