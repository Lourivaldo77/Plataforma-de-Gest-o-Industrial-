# RBAC

## Configuração

Preencha `backend/.env` com as credenciais MySQL e uma chave `JWT_SECRET` aleatória com pelo menos 32 caracteres (por exemplo, gerada por `openssl rand -hex 32`). O arranque cria as tabelas RBAC em falta e adiciona `users.is_active` quando necessário; não usa `force` nem remove/reescreve dados existentes.

Utilizadores antigos são associados uma vez com este mapeamento: `admin` → `ADMIN`, `supervisor` → `MANAGER`, `operador` → `USER`. Novos registos públicos recebem sempre `USER`. Para promover uma conta inicial, registe-a e execute manualmente `npm --prefix backend run rbac:promote -- email@empresa.ao` num ambiente com acesso administrativo ao MySQL. Não existe promoção automática por email.

## Funções iniciais

- `ADMIN`: todas as operações em todos os módulos.
- `MANAGER`: operações e manutenção completas, gestão de workflows, consulta de utilizadores/auditoria e leitura de definições.
- `SECURITY_ANALYST`: SOC, OSINT e consulta de execuções, relatórios e auditoria.
- `MAINTENANCE_TECHNICIAN`: consulta/atualização de equipamentos e operações de manutenção.
- `USER`: consulta de dashboard, equipamentos, manutenção e relatórios.

Cada combinação módulo/ação é guardada como uma permissão `MODULE:ACTION`; o catálogo contém os seis tipos (`VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXECUTE`, `MANAGE`) para cada módulo. As permissões iniciais são inseridas apenas quando a função é criada. Alterações administrativas persistem entre reinícios.

## Administração da API

- `GET /api/setup/status` — indica se o bootstrap inicial continua disponível.
- `POST /api/setup/initial-admin` — cria o primeiro ADMIN uma única vez; exige nome, email, palavra-passe e confirmação. A criação bloqueia e verifica estado/contagem dentro da mesma transação.
- `GET /api/users?search=&role=&status=` e `GET /api/users/:id` — pesquisar/listar e consultar utilizadores (ADMIN).
- `POST /api/users` — criar conta com `name`, `email`, `password`, `confirmPassword` e `roleCodes` (ADMIN).
- `PUT /api/users/:id` — editar nome/email, opcionalmente palavra-passe e funções (ADMIN; sem alterar a própria função).
- `PATCH /api/users/:id/status` — ativar/desativar com `{ "isActive": false }` (ADMIN; sem desativar a própria conta ou o último ADMIN).
- `GET /api/admin/roles` — consultar funções e permissões (ADMIN).
- `GET /api/admin/permissions` — consultar catálogo (ADMIN).
- `PUT /api/admin/roles/:roleId/permissions` — atualizar permissões, corpo `{ "permissionIds": [1, 2] }` (ADMIN).

Todos os endpoints de utilizadores e administração exigem `Authorization: Bearer <JWT>` e a função ADMIN, validada no servidor. O token contém apenas o identificador do utilizador; cada pedido recarrega conta, funções e permissões do MySQL. A última conta `ADMIN` não pode ser desativada ou despromovida, e as permissões da função `ADMIN` permanecem completas. O endpoint público de registo foi removido.
