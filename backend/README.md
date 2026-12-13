# API Vocabulando

API Node.js/Express que gera palavras em inglês para o jogo. O contrato completo está em [CONTRATO-DA-API.md](./CONTRATO-DA-API.md).

## Requisitos

- Node.js 22 ou superior
- Uma chave da OpenAI configurada localmente, nunca enviada ao repositório

## Configuração e execução

```bash
cd backend
npm install
cp .env.example .env
```

Edite `.env` e coloque uma chave nova em `OPENAI_API_KEY`. Depois:

```bash
npm run dev
```

A API fica em `http://localhost:3000`. Endpoints:

- `GET /health` — verifica se o serviço está ativo.
- `GET /ask?quantidade=2` — gera entre 2 e 10 palavras.
- `/api-docs` — documentação OpenAPI/Swagger.

Para produção, configure `OPENAI_API_KEY` e `PORT` nas variáveis de ambiente do provedor. Não publique o arquivo `.env`.

## Testes

```bash
npm test
```

Os testes usam um gerador simulado e não fazem chamadas nem consomem créditos da OpenAI.
