# API de palavras: o que fazer e o contrato com o front

A API fica nesta pasta (`backend/`). Ela decide quais palavras o jogo usa e cuida das regras de vocabulário; o front só exibe e monta o jogo com o que recebe. Este arquivo descreve o que o front já aceita hoje: se a API seguir o contrato abaixo, o front funciona sem nenhuma mudança de código.

## O que fazer

- [x] Criar a API nesta pasta em Node.js + OpenAI.
- [x] Implementar `GET /ask` exatamente como no [contrato](#contrato-get-ask).
- [x] Liberar o [CORS](#cors) para o front.
- [x] Guardar a chave da OpenAI em variável de ambiente, nunca no código nem em commit. `.env` e `.env.*` já estão no `.gitignore` da raiz.
- [x] Disponibilizar health check em `/health` e documentação Swagger em `/api-docs`.
- [x] Validar os endpoints automaticamente com `npm test`.
- [ ] Publicar a API (Render ou outro serviço) e passar no [checklist de aceite](#checklist-de-aceite).
- [ ] Ligar o front, num PR:
  - em [`frontend/src/environments/environment.ts`](../frontend/src/environments/environment.ts), preencher `apiBaseUrl` com a URL da API (sem barra no final) e trocar `useMock` para `false`;
  - no [README](../README.md), acrescentar a linha "API publicada" na tabela de Links.
- [ ] Manter [`mock/ask.json`](./mock/ask.json) no formato do contrato: os testes do front leem esse arquivo e falham se o formato mudar.

## Contrato: `GET /ask`

### Requisição

```http
GET {apiBaseUrl}/ask?quantidade=N
```

- `quantidade`: quantas palavras o nível precisa, uma por par. A API aceita de 2 a 10; atualmente o front pede 2, 3, 4 ou 5 (níveis 1 a 4).
- Sem corpo, sem autenticação e sem cabeçalhos especiais. É um GET simples, que não dispara preflight de CORS.
- O front espera até **60 s** pela resposta. Depois de 5 s, avisa a pessoa de que a API pode estar acordando (hospedagem gratuita costuma dormir quando fica parada).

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

Os pictogramas das cartas existem só para as palavras do banco local do front. Palavras novas vindas da API aparecem sem pictograma, e isso é esperado.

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
| Falha ao gerar as palavras (ex.: a OpenAI não respondeu) | `500`, `502` ou `503` | "A API não conseguiu gerar palavras" |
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

Como é um GET público, sem cookie nem login, `Access-Control-Allow-Origin: *` também serve.

## Checklist de aceite

Antes de ligar o front, confira na URL publicada:

```bash
curl -i "https://URL-DA-API/ask?quantidade=3"    # 200, JSON, array com 3 palavras
curl -i "https://URL-DA-API/ask?quantidade=abc"  # 400 com { "error": "..." }
```

- [ ] `200` com `Content-Type: application/json` e um array com exatamente N itens, para N de 2 a 10.
- [ ] Todos os itens com `word`, `translation`, `description` e `useCase` preenchidos, sem `word` nem significado repetidos.
- [ ] Cada `useCase` contém a própria `word`.
- [ ] Erros com status certo e `{ "error": "..." }`.
- [ ] Resposta com `Access-Control-Allow-Origin` que libera o front.
- [ ] Rodando o front em `http://localhost:4200` com `apiBaseUrl` apontando para a API e `useMock: false`, os níveis 1 a 4 abrem e o quiz funciona.

## Regras do repositório

- A `main` é protegida: trabalhe num branch e abra um pull request. O merge exige os checks ESLint, Prettier, Testes e cobertura e Build, que rodam em todo PR.
- Mensagens de commit em Conventional Commits, em português (ex.: `feat(api): gera as palavras de GET /ask com a OpenAI`).
- Segredos só em variável de ambiente do provedor (no Render, em **Environment**). Nada de chave, token ou `.env` no repositório.
- Hoje o front só chama `GET /ask`. Se mais alguma regra passar para a API (níveis ou pontuação, por exemplo), o contrato novo precisa ser combinado com o front antes.
