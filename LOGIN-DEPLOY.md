# Flash-Lanches — login
Faça backup do PostgreSQL antes de atualizar. Use o mesmo DATABASE_URL existente. Não execute seed nem reset no banco de produção.

Local: npm ci; npx prisma db push; npm start. Configure DATABASE_URL, ADMIN_EMAIL e ADMIN_PASSWORD no .env (senha exclusiva de 12 a 128 caracteres). O servidor cria o primeiro administrador se o e-mail ainda não existir; remova ADMIN_PASSWORD e ADMIN_EMAIL após a criação e reinicie. Não publique .env.

Render: configure ADMIN_EMAIL e ADMIN_PASSWORD nas variáveis de ambiente; mantenha DATABASE_URL e CORS_ORIGIN (URL exata da Vercel). Build Command: npm ci && npx prisma db push (não use --accept-data-loss; se houver aviso, interrompa e revise). Start Command: npm start. Publique o frontend atualizado imediatamente após o backend, pois as rotas passam a exigir token. Na Vercel mantenha VITE_API_URL apontando para o Render.

Perfis: ADMIN acesso integral e cadastro de funcionários; ATENDENTE consulta produtos/clientes/pedidos, cria clientes e pedidos; COZINHA consulta pedidos e altera status. Exclusões apenas ADMIN. Sessões opacas de 8 horas, revogadas no logout; senhas scrypt com salt. Limite de 5 tentativas por IP em 15 minutos, em memória por instância; atrás de proxy pode compartilhar IP entre usuários. Revisar configuração de proxy e rate limit distribuído antes de produção comercial.

Teste login correto/incorreto, bloqueio, logout, sessão expirada, acesso direto sem token (401), acesso com perfil indevido (403), cadastro de funcionário e fluxos originais. A documentação OpenAPI original foi mantida e precisa ser revisada para refletir autenticação. Não houve teste integrado com PostgreSQL ou Render neste ambiente.
