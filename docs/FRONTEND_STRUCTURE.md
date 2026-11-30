# Estrutura e Arquitetura do Frontend

## 1. Visão Geral da Árvore de Diretórios

O frontend está organizado em torno de funcionalidades de negócio e utilitários partilhados em `src/`:

```
src/
├── app/
│   ├── router/
│   │   ├── AppRouter.jsx       # Definição e proteção das rotas da aplicação
│   │   └── index.js
│   ├── providers/
│   │   ├── AuthContext.jsx     # Contexto e gestão de ciclo de vida da sessão JWT
│   │   ├── auth-context.js     # Objeto React Context desacoplado
│   │   ├── AppProviders.jsx    # Agregador modular de providers
│   │   └── index.js
│   └── layouts/
│       ├── DashboardLayout.jsx # Layout mestre do painel com Sidebar e Topbar
│       ├── AuthLayout.jsx      # Layout simples para fluxos públicos
│       └── index.js
├── modules/
│   ├── authentication/         # Login, Setup e ecrã de acesso negado (403)
│   │   ├── Login.jsx & Login.css
│   │   ├── Setup.jsx
│   │   ├── Forbidden.jsx
│   │   └── index.js
│   ├── users/                  # Gestão de utilizadores e permissões
│   │   ├── Utilizadores.jsx    # Vista orquestradora
│   │   ├── components/
│   │   │   ├── UserTable.jsx
│   │   │   ├── UserForm.jsx
│   │   │   ├── UserDetails.jsx
│   │   │   ├── PermissionsPanel.jsx
│   │   │   └── FilterBar.jsx
│   │   └── index.js
│   ├── dashboard/              # Painel principal de indicadores
│   │   ├── Dashboard.jsx
│   │   └── index.js
│   ├── operations/             # Módulos operacionais
│   │   ├── Equipamentos.jsx
│   │   ├── Manutencao.jsx
│   │   ├── Execucoes.jsx
│   │   ├── Workflows.jsx
│   │   ├── EditorWorkflow.jsx
│   │   └── index.js
│   ├── security/               # Módulos de cibersegurança e inteligência
│   │   ├── Ciberseguranca.jsx
│   │   ├── Incidentes.jsx
│   │   ├── OSINT.jsx
│   │   └── index.js
│   └── administration/         # Relatórios, auditoria e definições
│       ├── Relatorios.jsx
│       ├── Auditoria.jsx
│       ├── Definicoes.jsx
│       ├── GenericPage.jsx
│       └── index.js
├── shared/
│   ├── components/             # Componentes transversais de UI
│   │   ├── Navbar/
│   │   ├── Sidebar/
│   │   ├── ProtectedRoute/
│   │   ├── ProtectedComponent.jsx
│   │   └── UnderConstruction.jsx
│   ├── hooks/                  # Hooks customizados para regras de apresentação
│   │   ├── useAuth.js
│   │   ├── usePermissions.js
│   │   └── index.js
│   ├── services/               # Clientes HTTP por domínio
│   │   ├── http.js             # Fetch base configurado
│   │   ├── auth.service.js     # Endpoints de autenticação e setup
│   │   ├── users.service.js    # Endpoints de gestão de contas
│   │   ├── roles.service.js    # Endpoints de permissões e papéis
│   │   └── api.js              # Fachada pública compatível
│   ├── utils/
│   │   └── permissions.js      # Avaliador puro de permissões (can)
│   └── styles/
│       └── styles.css          # Estilos globais e tokens de design
├── App.jsx                     # Componente raiz que monta o AppRouter
└── main.jsx                    # Ponto de entrada React 19 com AppProviders
```

---

## 2. Princípios de Separação de Responsabilidades no Frontend

1. **Separação Estado / Apresentação**: Componentes como `Utilizadores.jsx` foram decompostos em elementos especializados (`UserTable`, `UserForm`, `FilterBar`, `PermissionsPanel`, `UserDetails`), evitando ficheiros monolíticos e facilitando a manutenção e testes.
2. **Serviços HTTP Desacoplados**: A comunicação com a API não reside inline em componentes (`useEffect` com `fetch`), mas em funções puras em `shared/services/`.
3. **Controlo Declarativo de Acessos**: O componente `ProtectedRoute` valida permissões via `usePermissions`, garantindo redirecionamento para `/403` quando o utilizador não possui acesso, sem depender de renderizações condicionais manuais.
