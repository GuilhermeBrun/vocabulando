# API Vocabulando

API Node.js/Express que gera palavras em inglês para o jogo, com o Claude (Anthropic) ou com a OpenAI. O contrato completo está em [CONTRATO-DA-API.md](./CONTRATO-DA-API.md).

## Requisitos

- Node.js 22 ou superior
- Uma chave da Anthropic ou da OpenAI configurada localmente, nunca enviada ao repositório

## Configuração e execução

```bash
cd backend
npm install
cp .env.example .env
```

Edite `.env` e coloque a chave em `AI_API_KEY`. O provedor sai do formato da chave:

- chave da Anthropic (`sk-ant-...`): usa o Claude Haiku 5.5 (`claude-haiku-5-5`), sem raciocínio estendido e com esforço baixo, para gastar o mínimo;
- qualquer outra chave: usa a OpenAI (`gpt-4o-mini`).

Depois:

```bash
npm run dev
```

A API fica em `http://localhost:3000`. Endpoints:

- `GET /health` — verifica se o serviço está ativo.
- `GET /ask?quantidade=2` — gera entre 2 e 10 palavras.
- `/api-docs` — documentação OpenAPI/Swagger.

Em produção, a API roda na Vercel junto com o front, como a função [`frontend/api/ask.mjs`](../frontend/api/ask.mjs), no mesmo domínio (`https://vocabulando.vercel.app/ask`). Lá só `/ask` é publicado: `/health` e `/api-docs` existem apenas na execução local. Configure `AI_API_KEY` em Settings → Environment Variables do projeto na Vercel. Não publique o arquivo `.env`.

## Testes

```bash
npm test
```

Os testes usam um gerador e um cliente simulados e não fazem chamadas nem consomem créditos da Anthropic ou da OpenAI.
