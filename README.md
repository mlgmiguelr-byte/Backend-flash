# Flash-Lanches — Backend

API REST em Node.js, Express e Prisma com SQLite.

## Requisitos
- Node.js 20 ou superior (recomendado)
- npm

## Instalação
```bash
npm install
cp .env.example .env
npx prisma db push
npx prisma generate
npm run dev
```

API padrão: `http://localhost:3000`

## Rotas
| Método | Rota | Finalidade |
|---|---|---|
| GET | `/health` | Verificar saúde da API |
| GET/POST | `/products` | Listar/cadastrar produtos |
| PATCH/DELETE | `/products/:id` | Atualizar/desativar produto |
| GET/POST | `/customers` | Listar/cadastrar clientes |
| GET/POST/DELETE | `/orders` | Listar/criar/apagar pedidos |
| PATCH | `/orders/:id` | Atualizar status do pedido |
| GET | `/openapi.json` | Documentação OpenAPI |

Erros são retornados em `application/problem+json`, seguindo a estrutura RFC 7807.

## Observações
- `DELETE /orders` apaga todo o histórico; use somente em ambiente de teste ou com autorização.
- A exclusão de produto é lógica: o produto fica inativo e não aparece na listagem padrão.
- Configure `CORS_ORIGIN` com o domínio do frontend em produção.
- O arquivo `.env` não deve ser enviado ao GitHub. Use `.env.example` como modelo.
