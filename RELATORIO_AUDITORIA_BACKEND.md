# Relatório de Auditoria Técnica Completa do Backend

Data: 2026-11-29

## A. Resumo executivo

O backend possui uma arquitetura modular coerente, com separação entre rotas, controladores, serviços, repositórios e modelos Sequelize. Os testes existentes demonstram o funcionamento de validações, middleware, RBAC básico e concorrência simulada do bootstrap.

O estado operacional atual não é saudável: o MySQL não está conectado ao processo da aplicação. O health devolve HTTP 503 e o endpoint de setup devolve HTTP 500. O backend continua a iniciar apesar da indisponibilidade da base de dados, o que pode dar a falsa impressão de disponibilidade enquanto os endpoints dependentes permanecem falhos.

Conclusões principais:

- Existe configuração atual e validação por variáveis de ambiente, mas a configuração operacional não corresponde ao nome da base solicitado: o `.env` atual usa `plataforma_gestao_industrial`, enquanto existe um fallback histórico para `plataforma_industrial` em `readEnvironment`.
- O `.env` real contém credencial placeholder em vez de uma configuração funcional confirmada.
- O Sequelize usa as opções mínimas, sem pool explícito, reconexão documentada ou encerramento controlado.
- O startup executa `sequelize.sync()` e seeds; isto pode alterar/criar o esquema automaticamente.
- A autenticação JWT e o RBAC estão implementados, mas não foram validados com uma base real, utilizador real ou token emitido por login real.
- Não existem APIs backend para equipamentos, manutenção, ordens de serviço, SOC, incidentes, OSINT, workflows, execuções, relatórios ou auditoria.
- Não existem logout, revogação de refresh tokens, recuperação de password, lockout ou rate limiting.
- A cobertura de testes não testa integração real com MySQL, login válido, `/auth/me` válido ou persistência das relações.

## B. Estrutura analisada

Foram analisados 45 ficheiros no diretório `backend`, excluindo `node_modules`. Destes, 39 são ficheiros em `backend/src`.

Estrutura real:

- `backend/package.json`
- `backend/package-lock.json`
- `backend/.env`
- `backend/.env.example`
- `backend/.gitignore`
- `backend/RBAC.md`
- `backend/src/server.js`
- `backend/src/app.js`
- `backend/src/config/environment.js`
- `backend/src/config/database.js`
- `backend/src/config/init-db.js` — vazio
- `backend/src/core/errors/`
- `backend/src/infrastructure/database/models/`
- `backend/src/infrastructure/database/init-db.js`
- `backend/src/infrastructure/logging/`
- `backend/src/modules/auth/`
- `backend/src/modules/health/`
- `backend/src/modules/setup/`
- `backend/src/modules/users/`
- `backend/src/modules/roles/`
- `backend/src/scripts/promote-admin.js`
- `backend/src/shared/http/`
- `backend/src/tests/`

Não existem diretórios reais `migrations/`, `seeds/` ou `controllers/routes/models/services` na raiz do backend; a implementação modular atual usa `modules/` e `infrastructure/`.

## C. Problemas encontrados

### BACKEND-001
- Título: Conexão operacional MySQL indisponível.
- Gravidade: CRÍTICO
- Ficheiro: `backend/src/config/environment.js`, `backend/src/config/database.js`, `backend/.env`
- Linha/função: `environment.js:25-29`; `database.js:6-18`
- Evidência: o health confirmou HTTP 503 e o setup HTTP 500. O `.env` real contém placeholder de password e o valor observado anteriormente tentou autenticar `root` sem password quando as variáveis não existiam.
- Causa: credenciais não funcionais ou ausentes e fallback para `root`.
- Consequência: login, setup, utilizadores, funções e todas as operações Sequelize ficam indisponíveis.
- Solução: configurar uma conta MySQL dedicada `industrial_app`, com o nome `plataforma_gestao_industrial`, de forma controlada fora do repositório.

### BACKEND-002
- Título: Servidor inicia mesmo sem base de dados.
- Gravidade: CRÍTICO
- Ficheiro: `backend/src/infrastructure/database/init-db.js`, `backend/src/server.js`
- Linha/função: `init-db.js:88-97`; `server.js:10-12`
- Evidência: `syncDatabase()` captura qualquer falha, regista aviso e `server.js` continua a executar `app.listen()`.
- Causa: indisponibilidade da DB é tratada como condição degradada não fatal.
- Consequência: fornece uma API parcial e respostas 500/503 em vez de impedir operações inválidas ou alertar claramente que o processo não está pronto.
- Solução: ambientes de produção devem falhar no arranque ou expor readiness/liveness separados; não deixar uma API supostamente operacional sem a dependência crítica.

### BACKEND-003
- Título: Mutação automática do esquema durante startup.
- Gravidade: ALTO
- Ficheiro: `backend/src/infrastructure/database/init-db.js`
- Linha/função: `syncDatabase`, linhas 88-97; `migrateAdditiveColumns`, 38-49
- Evidência: `sequelize.sync()` e adição automática de `is_active` executam em cada arranque.
- Causa: inicialização se mistura com sincronização, migration e seed.
- Consequência: pode alterar o esquema existente, criar tabelas ou colunas e introduzir diferença entre ambientes.
- Solução: usar migrations versionadas e um processo de inicialização explícito. Manter seeds idempotentes separados.

### BACKEND-004
- Título: Ausência de rate limiting e proteções contra brute force.
- Gravidade: ALTO
- Ficheiro: `backend/src/app.js`, `backend/src/modules/auth/auth.routes.js`
- Linha/função: middleware global 19-29; `POST /login` linha 8
- Evidência: não existe nenhum middleware de rate limit, lockout ou atraso controlado.
- Causa: Express usa apenas Helmet, CORS, parsers e Morgan.
- Consequência: credenciais podem ser submetidas repetidamente sem controlo.
- Solução: implementar rate limit por IP/conta, backoff, monitorização e alerta para tentativas anómalas.

### BACKEND-005
- Título: Sem logout/revogação ou mecanismo de refresh tokens.
- Gravidade: ALTO
- Ficheiro: `backend/src/modules/auth/`, `backend/src/shared/http/auth.middleware.js`
- Evidência: existe apenas login e `/me`; não existem endpoints de logout, refresh, denylist ou revogação.
- Causa: autenticação baseada exclusivamente em JWT estático de 8 horas.
- Consequência: não existe invalidação imediata pelo servidor após desativação? O middleware recarrega a conta ativa a cada pedido, mas um token permanece aceitável até expirar enquanto não houver outras alterações.
- Solução: decidir uma estratégia de logout/revogação; idealmente refresh tokens revogáveis ou uma blacklist curta, mantendo validação da conta ativa.

### BACKEND-006
- Título: Sem recuperação segura de password.
- Gravidade: ALTO
- Ficheiro: nenhum módulo implementado
- Evidência: o código não contém endpoints ou fluxos de `forgot/reset`.
- Causa: funcionalidade não implementada no backend.
- Consequência: dependência de intervenção administrativa manual para recuperação.
- Solução: implementar fluxo com tokens de uso único, expiração curta, hash seguro e invalidação após utilização.

### BACKEND-007
- Título: APIs dos módulos industriais estão ausentes.
- Gravidade: ALTO
- Ficheiro: estrutura `backend/src/modules/`
- Evidência: somente `auth`, `health`, `setup`, `users` e `roles` existem.
- Causa: backend não implementa Dashboard, equipamentos, manutenção, OS, incidentes, OSINT, workflows, execuções, relatórios, auditoria ou n8n.
- Consequência: módulos visuais não têm integração backend real.
- Solução: implementar por módulos apenas mediante requisitos e modelo de dados definidos.

### BACKEND-008
- Título: Falta integração real com MySQL nos testes.
- Gravidade: ALTO
- Ficheiro: `backend/src/tests/`
- Evidência: os 19 testes passam sem autenticar na base real ou criar/consultar tabelas.
- Causa: testes usam app, mocks ou JWT local.
- Consequência: não detectam incompatibilidade de esquema, associações, transações, base ou credenciais.
- Solução: adicionar testes de integração condicionados, num MySQL isolado/destrutível ou credenciais de teste, sem executar em produção.

### BACKEND-009
- Título: Seed RBAC só atribui grants a papéis recém-criados.
- Gravidade: MÉDIO
- Ficheiro: `backend/src/infrastructure/database/init-db.js`
- Linha/função: `seedRbac`, 51-77
- Evidência: `role.setPermissions()` só é chamado quando `newRoleCodes.has(code)`.
- Causa: o seed presume que um papel existente já possui grants corretos.
- Consequência: um papel vazio, incompleto ou desatualizado não é corrigido automaticamente; migrações manuais podem divergir.
- Solução: reconciliar grants declarativos por papel de forma idempotente, com log das diferenças.

### BACKEND-010
- Título: Ausência de pool explícito e parâmetros operacionais MySQL.
- Gravidade: MÉDIO
- Ficheiro: `backend/src/config/database.js`
- Linha/função: opções 11-18
- Evidência: não existe `pool`, timeout, timezone, SSL, charset ou retry.
- Causa: configuração depende das opções padrão do Sequelize/mysql2.
- Consequência: comportamento e limites de concorrência não são controlados para produção.
- Solução: definir pool, timeouts, SSL conforme ambiente e encerramento de conexões.

### BACKEND-011
- Título: `.env.example` incompleto.
- Gravidade: MÉDIO
- Ficheiro: `backend/.env.example`
- Evidência: contém apenas DB_HOST, DB_PORT, DB_USER, DB_PASSWORD e DB_NAME; não documenta NODE_ENV, PORT, FRONTEND_URL ou JWT_SECRET.
- Causa: arquivo não representa integralmente o schema de configuração esperado.
- Consequência: instalação ou implantação pode omitir configuração necessária.
- Solução: incluir placeholders para todas as variáveis sem valores reais.

### BACKEND-012
- Título: Fallback do nome da base usa valor diferente do pedido.
- Gravidade: MÉDIO
- Ficheiro: `backend/src/config/environment.js`, `backend/.env.example`, `backend/.env`
- Linha/função: fallback `environment.js:25`
- Evidência: fallback usa `plataforma_industrial`; `.env` e `.env.example` atuais usam `plataforma_gestao_industrial`.
- Causa: existência de configuração antiga divergente.
- Consequência: arranque sem `.env` poderá conectar à base errada.
- Solução: remover fallback antigo ou alinhar todos os ambientes ao nome definido e validar DB_NAME obrigatório.

### BACKEND-013
- Título: Fallback de utilizador de base continua a ser `root`.
- Gravidade: MÉDIO
- Ficheiro: `backend/src/config/environment.js`
- Linha/função: `environment.js:26`
- Evidência: `username: process.env.DB_USER || "root"` e password vazia por fallback.
- Causa: configuração segura não é exigida.
- Consequência: qualquer implantação incompleta tenta usar conta administrativa local.
- Solução: remover fallback root e validar todas as variáveis MySQL no startup.

### BACKEND-014
- Título: JWT não contém claims operacionais adicionais nem validações explícitas de algoritmo/emissor/audiência.
- Gravidade: MÉDIO
- Ficheiro: `backend/src/modules/auth/auth.service.js`, `backend/src/shared/http/auth.middleware.js`
- Evidência: o token contém `sub`, expiração e assinatura; `jwt.verify` não recebe `algorithms`, `issuer` ou `audience`.
- Causa: configuração mínima.
- Consequência: não existe contexto explícito do emissor/audiência e um token válido de outro mecanismo com a mesma chave não é distinguido.
- Solução: definir issuer/audience/algoritmo; manter `sub` e continuar a carregar identidade atual da DB.

### BACKEND-015
- Título: Conteúdo técnico pode ser perdido em falhas assíncronas do middleware de identidade.
- Gravidade: MÉDIO
- Ficheiro: `backend/src/shared/http/auth.middleware.js`
- Linha/função: `requireAuth`, 21-28
- Evidência: qualquer erro ao carregar identidade é traduzido genericamente para HTTP 503 sem log do erro original.
- Causa: `.catch(() => ...)` descarta a exceção.
- Consequência: dificulta diagnóstico e pode confundir conta ausente, conta desativada e falha de DB.
- Solução: distinguir “conta inválida” de falha de infraestrutura, logar erro seguro e usar 503 apenas para indisponibilidade real.

### BACKEND-016
- Título: `roleId` não é validado explicitamente como inteiro positivo.
- Gravidade: BAIXO
- Ficheiro: `backend/src/modules/roles/roles.service.js`
- Linha/função: `updateRolePermissions`, linhas 12-19
- Evidência: `findRoleByPk(roleId)` recebe diretamente o parâmetro da URL.
- Causa: validação baseada no resultado da consulta, não no formato do ID.
- Consequência: respostas menos consistentes e maior superfície de erros de validação.
- Solução: validar `roleId` como inteiro positivo no controller ou serviço.

### BACKEND-017
- Título: Código legado vazio/duplicado no caminho de configuração.
- Gravidade: BAIXO
- Ficheiro: `backend/src/config/init-db.js`
- Evidência: ficheiro vazio; inicialização efetiva está em `backend/src/infrastructure/database/init-db.js`.
- Causa: refatoração deixou artefacto sem uso aparente.
- Consequência: confusão sobre ponto correto de inicialização e risco de manutenção duplicada.
- Solução: remover após confirmar que não existe referência, ou redirecionar para um único módulo.

### BACKEND-018
- Título: Ausência de logging estruturado de request IDs.
- Gravidade: INFORMATIVO
- Ficheiro: `backend/src/infrastructure/logging/logger.js`, `backend/src/app.js`
- Evidência: Morgan imprime requests, mas não existe correlation/request ID ou log central por operação.
- Causa: logger atual é simples e não integra tracing.
- Consequência: investigação distribuída e correlacionamento de erros são mais difíceis.
- Solução: adicionar request ID, contexto seguro e redacção centralizada de dados sensíveis.

## D. Problemas de MySQL

Confirmados:

1. `health` HTTP 503 com base de dados desconectada.
2. setup HTTP 500 por indisponibilidade da DB.
3. fallback configura `root` sem password.
4. fallback usa `plataforma_industrial`, divergindo do nome solicitado `plataforma_gestao_industrial`.
5. `.env` real contém um password placeholder, não credencial funcional confirmada.
6. não há pool explícito.
7. não há migrations versionadas.
8. `sequelize.sync()` executa no startup.
9. seeder cria/modifica roles, permissions, relações, utilizadores legados e setup state.
10. não foi possível consultar tabelas ou relações sem credenciais válidas; nenhuma alteração foi feita.
11. os modelos possuem PK, unique em email/código e índices únicos em user-role/role-permission/permission module+action.

Suspeita não confirmada:

- O utilizador MySQL `industrial_app` pode não existir ou não ter permissão sobre o schema atual; esta condição não pode ser confirmada sem acesso administrativo autenticado.

Estrutura esperada pelos modelos:

- `users`
- `roles`
- `permissions`
- `setup_state`
- tabelas N:N geridas por Sequelize para `user_roles` e `role_permissions`

Nota: o estado físico real das tabelas e chaves estrangeiras não foi consultado durante esta auditoria.

## E. Problemas de autenticação e RBAC

Positivos:

- Passwords são validadas e armazenadas com bcrypt, custo 10.
- JWT expira em 8 horas.
- `/auth/me` exige Bearer token.
- Middleware recarrega utilizador ativo da base e revoga acesso efetivo se `is_active` mudar ou utilizador deixar de existir.
- Rotas de utilizadores e funções exigem papel ADMIN.
- Bootstrap usa transação, lock da setup state e impede criação quando já existem utilizadores.
- Primeira criação e comparação de password têm implementação adequada em princípio.
- Não existe endpoint público de registo.

Gaps confirmados:

- Não existe logout/revogação explícita.
- Não existe recuperação de password.
- Não existe lockout/rate limiting.
- Não existe confirmação de login real ou `/me` real.
- JWT não possui issuer/audience/algoritmo explícitos.
- Middleware de identidade descarta exceções específicas da consulta.
- Custo de bcrypt 10 é funcional, mas não é configurável.

RBAC:

- ADMIN recebe acesso global em `hasPermission`.
- Outros papéis dependem de `permission.module:action` carregados da DB.
- A última conta ADMIN não pode perder papel próprio, e a desativação própria é bloqueada.
- Porém, apenas utilizadores e roles têm APIs protegidas; não há controle backend para módulos industriais porque eles não existem.

## F. Problemas de segurança

Riscos confirmados:

- Ausência de rate limiting: brute force de password.
- Servidor inicializa sem DB, permitindo degradação silenciosa parcial.
- Seed/sync automáticos podem modificar esquema no arranque.
- JWT sem issuer/audience/algoritmo explícito na verificação.
- Nenhum refresh/revogação/logout.
- Nenhuma política de recuperação de password.

Riscos inexistentes ou não evidenciados:

- Não foi encontrado SQL cru ou interpolação em queries; Sequelize usa `where`, `Op.in`, `Op.like`.
- Password é excluído parcialmente em consultas públicas pelo atributo `publicAttributes`.
- Não foi encontrado mass assignment direto em updates de utilizadores.
- Helmet está ativo.
- CORS está limitado ao `FRONTEND_URL` configurado.
- O handler central não expõe exceções inesperadas ao cliente.

Situação não confirmada:

- Vulnerabilidade específica das dependências indicadas pelo npm audit: `sequelize` e sua dependência transitiva `uuid`, ambas classificadas moderadas; a atualização requerida seria major e deve ser avaliada.
- SSL MySQL não está configurado nem documentado.

## G. Estado dos módulos

| Módulo | Estado | Evidência |
|---|---|---|
| Dashboard | Não implementado no backend | Não existe módulo/rota/modelo próprio |
| Utilizadores | Implementado | CRUD, status e relações de roles |
| Autenticação | Implementado com erros de ambiente | Login/JWT/me existem, mas DB não está conectada |
| Equipamentos industriais | Não implementado | Nenhuma rota/modelo |
| Manutenção | Não implementado | Nenhuma rota/modelo |
| Ordens de serviço | Não implementado | Nenhuma rota/modelo |
| SOC | Não implementado | Nenhuma rota/modelo |
| Eventos de cibersegurança | Não implementado | Nenhuma rota/modelo |
| Alertas | Não implementado | Nenhuma rota/modelo |
| Incidentes | Não implementado | Nenhuma rota/modelo |
| OSINT | Não implementado | Nenhuma rota/modelo |
| Workflows | Não implementado | Nenhuma rota/modelo |
| Execuções | Não implementado | Nenhuma rota/modelo |
| Relatórios | Não implementado | Nenhuma rota/modelo |
| Auditoria | Não implementado | Nenhuma rota/modelo |
| Definições | Parcial | Endpoint administrativo de roles, mas sem módulo completo |
| Integração n8n | Não implementado | Nenhuma integração/webhook |

## H. Endpoints

| Método | Endpoint | Middleware | Estado |
|---|---|---|---|
| GET | `/` | nenhum | Implementado; 200 |
| GET | `/api/health` | nenhum | Implementado; 503 sem DB |
| POST | `/api/auth/login` | async handler | Implementado; dependente da DB |
| GET | `/api/auth/me` | `requireAuth` | Implementado; dependente da DB |
| GET | `/api/setup/status` | async handler | Implementado; 500 sem DB |
| POST | `/api/setup/initial-admin` | async handler | Implementado com transação; dependente da DB |
| GET | `/api/users` | auth + ADMIN | Implementado |
| GET | `/api/users/:id` | auth + ADMIN | Implementado; valida ID positivo |
| POST | `/api/users` | auth + ADMIN | Implementado |
| PUT | `/api/users/:id` | auth + ADMIN | Implementado |
| PATCH | `/api/users/:id/status` | auth + ADMIN | Implementado |
| GET | `/api/admin/roles` | auth + ADMIN | Implementado |
| GET | `/api/admin/roles/permissions` | auth + ADMIN | Implementado |
| PUT | `/api/admin/roles/:roleId/permissions` | auth + ADMIN | Implementado; validação parcial do roleId |

Não foram inventariadas rotas backend para os módulos industriais, pois não existem no diretório real.

## I. Dependências

Dependências diretas principais:

- Express 4.22.3
- Sequelize 6.37.8
- mysql2 3.24.6
- JWT 9.0.3
- bcryptjs 3.0.3
- Helmet 8.3.0
- CORS 2.8.6
- dotenv 16.6.1
- Morgan 1.12.1
- Nodemon 1.14.0

Resultados `npm audit --omit=dev`:

- 2 vulnerabilidades moderadas no conjunto `sequelize`/`uuid`.
- 0 críticas.
- 0 altas.
- `sequelize` tem correção indicada apenas numa versão major 3.30.0, não aplicável automaticamente nesta auditoria.

A atualização major requer investigação separada e testes, pois pode não ser compatível com Sequelize 6.

## J. Testes

Executados sem alteração de dados:

- `npm test` no backend.
- Resultado: 19 testes aprovados, 0 falharam.

Cobertura existente:

- raiz e 404
- validação de login incompleto
- `/auth/me` sem token e token forjado
- proteção de utilizadores e roles
- middleware de permission/role
- regras básicas do ADMIN
- ausência de registro público
- validação de bootstrap
- concorrência simulada do bootstrap
- bootstrap recusa utilizadores existentes
- claims mínimos do JWT
- validação de permissionIds

Não executado:

- conexão real MySQL
- criação real de tabelas
- autenticação real
- `/auth/me` com token emitido por login
- consulta real de roles/permissions
- persistência da sessão
- testes de rate limiting (não implementado)
- testes de logout/revogação (não implementado)
- testes dos módulos industriais (não implementados)

## K. Plano de resolução

Prioridade 1:

1. Configurar `industrial_app` e `plataforma_gestao_industrial`.
2. Corrigir `.env` real sem expor secrets.
3. Validar tabelas, relações e permissions em ambiente seguro.
4. Tornar indisponível ou degradado explicitamente o backend sem DB, conforme ambiente.

Prioridade 2:

1. Substituir sync no startup por migrations versionadas.
2. Separar seeds de bootstrap e inicialização.
3. Corrigir o seeder para reconciliar grants existentes.
4. Implementar testes de integração MySQL isolados.

Prioridade 3:

1. Adicionar rate limiting e políticas de brute force.
2. Definir issuer/audience/algoritmo do JWT.
3. Implementar logout/revogação ou refresh tokens.
4. Implementar recuperação segura de password.

Prioridade 4:

1. Validar e testar os APIs de utilizadores e roles em ambiente real.
2. Completar modelos e APIs dos módulos industriais.
3. Definir integrações n8n seguras.
4. Adicionar migrations, pool, SSL, request IDs e observabilidade.

## L. Conclusão

O backend possui uma base arquitetural de autenticação e RBAC razoável, mas não está operacional por falta de ligação MySQL funcional. A maior falha confirmada é que o processo continua a servir como API parcialmente disponível sem uma dependência crítica, devolvendo 503 no health e 500 no setup.

Os principais riscos são indisponibilidade da autenticação, ausência de proteções contra brute force, ausência de revogação explícita de sessão e mecanismos automáticos de alteração de esquema no arranque.

Não foi encontrada evidência de SQL injection direta, mass assignment claro ou exposição de password em consultas públicas. A auditoria não confirmou problemas físicos nas tabelas ou relações, pois a base não estava acessível com credenciais válidas.

Nenhuma alteração foi feita nesta fase.
