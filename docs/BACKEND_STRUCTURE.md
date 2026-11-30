# Estrutura e Arquitetura do Backend

## 1. Visão Geral da Árvore de Diretórios

O backend segue uma arquitetura modular por domínio, centralizada em `backend/src/`:

```
backend/src/
├── config/
│   ├── database.js          # Instância e pool de ligações do Sequelize
│   └── environment.js       # Leitura tipada e asserção de variáveis de ambiente
├── core/
│   └── errors/
│       └── app-error.js     # Classes de erro de domínio (AppError, UserInputError)
├── shared/
│   └── http/
│       ├── async-handler.js # Wrapper assíncrono para rotas Express
│       ├── auth.middleware.js # Guardas de autenticação, permissões e papéis
│       └── error-handler.js # Middleware central de captura de erros e 404
├── modules/
│   ├── auth/                # Autenticação e sessão
│   │   ├── auth.controller.js
│   │   ├── auth.service.js
│   │   ├── auth.routes.js
│   │   └── index.js
│   ├── users/               # Gestão de utilizadores e identidades
│   │   ├── users.controller.js
│   │   ├── users.service.js
│   │   ├── users.repository.js
│   │   ├── users.routes.js
│   │   └── index.js
│   ├── roles/               # Papéis, permissões e políticas RBAC
│   │   ├── roles.controller.js
│   │   ├── roles.service.js
│   │   ├── roles.repository.js
│   │   ├── permission-policy.js
│   │   ├── roles.routes.js
│   │   └── index.js
│   ├── setup/               # Bootstrap inicial e criação do primeiro administrador
│   │   ├── setup.controller.js
│   │   ├── setup.routes.js
│   │   └── index.js
│   └── health/              # Monitorização de saúde e conectividade
│       └── health.routes.js
├── infrastructure/
│   ├── database/
│   │   ├── init-db.js       # Inicialização, migração aditiva e seeder RBAC
│   │   └── models/          # Modelos Sequelize (User, Role, Permission, SetupState)
│   └── logging/
│       └── logger.js        # Logging estruturado multi-nível (info, warn, error, debug)
├── scripts/
│   └── promote-admin.js     # Utilitário CLI para promoção de contas existentes
├── tests/
│   ├── rbac.test.js         # Testes de autenticação, RBAC e concorrência de setup
│   └── roles.test.js        # Testes de validação e isolamento do serviço de roles
├── app.js                   # Configuração dos middlewares Express e registo de rotas
└── server.js                # Bootstrap do processo e verificação de integridade
```

---

## 2. Camadas de Responsabilidade por Módulo

| Camada | Arquivo Típico | Responsabilidade |
|---|---|---|
| **Controller** | `*.controller.js` | Recebe requisições HTTP, valida tipos de dados de entrada imediatos e devolve respostas com status codes adequados. |
| **Service** | `*.service.js` | Executa a lógica de negócio, orquestra transações, calcula permissões e valida regras de domínio. |
| **Repository** | `*.repository.js` | Encapsula o acesso aos modelos de persistência (Sequelize). Não possui acoplamento à semântica HTTP. |
| **Routes** | `*.routes.js` | Mapeia verbos e caminhos HTTP, aplicando middlewares de autorização e `asyncHandler`. |
| **Boundary** | `index.js` | Exporta a interface pública autorizada do módulo para consumo de outros domínios ou do `app.js`. |

---

## 3. Gestão Centralizada de Erros

Todos os erros lançados nos controladores ou serviços passam pelo `errorHandler` em `src/shared/http/error-handler.js`:
- Instâncias de `AppError` e `UserInputError` produzem respostas com status code correspondente (400, 401, 403, 404, 409).
- Erros de violação de chave única (`SequelizeUniqueConstraintError`) são traduzidos automaticamente para `409 Conflict`.
- Exceções não tratadas são registadas no `logger.error` e devolvem `500 Internal Server Error`, omitindo detalhes sensíveis.
