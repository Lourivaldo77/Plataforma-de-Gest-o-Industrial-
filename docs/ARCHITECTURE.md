# Arquitetura Global da Plataforma de Gestão Industrial

## 1. Visão Geral
A **Plataforma de Gestão Industrial** é uma solução para monitorização operacional, gestão de ativos industriais, segurança cibernética (SOC/OSINT) e governação de acessos empresariais.

A arquitetura foi concebida sob os princípios de:
- **Clean Architecture & Separation of Concerns (SoC)**: Delimitação estrita entre transporte HTTP, regras de negócio e camada de persistência.
- **Modular Domain Design**: Organização orientada a domínios de negócio funcionais, evitando acoplamentos circulares.
- **Repository Pattern**: Isolamento do ORM (Sequelize) das regras de negócio, preparando o sistema para evolução ou substituição futura (ex.: Prisma).
- **Zero-Trust RBAC (Role-Based Access Control)**: Controle de acesso com validação centralizada e granular a nível de `MODULE:ACTION`.
- **Stateless Authentication**: Sessões geridas com JSON Web Tokens (JWT) seguros contendo estritamente a identidade (`sub`), com hidratação dinâmica no servidor.

---

## 2. Diagrama Arquitetural de Alto Nível

```mermaid
flowchart TD
    subgraph Frontend["Frontend (React 19 + Vite)"]
        UI[Interface do Utilizador]
        Router[AppRouter]
        Providers[AppProviders / AuthContext]
        ModulesFE[Módulos: Auth, Users, Dashboard, Ops, Sec, Admin]
        ServicesFE[Serviços HTTP Centralizados: http, auth, users, roles]
        UI --> Router
        Router --> ModulesFE
        ModulesFE --> ServicesFE
        Providers -.-> UI
    end

    subgraph Backend["Backend (Node.js + Express)"]
        Entry[server.js / app.js]
        Middleware[Shared HTTP: requireAuth, requirePermission, errorHandler]
        
        subgraph Domains["Módulos de Domínio"]
            AuthMod[auth: Controller, Service]
            UsersMod[users: Controller, Service, Repository]
            RolesMod[roles: Controller, Service, Repository, Policy]
            SetupMod[setup: Controller, Service]
            HealthMod[health: Routes]
        end
        
        subgraph Infra["Infraestrutura & Persistência"]
            DB[Sequelize / MySQL Connection Pool]
            Models[Modelos: User, Role, Permission, SetupState]
            InitDB[init-db / RBAC Seeder]
            Logger[Logger Estruturado]
        end

        Entry --> Middleware
        Middleware --> Domains
        UsersMod --> DB
        RolesMod --> DB
        DB --> Models
    end

    ServicesFE -- "HTTP / REST (JSON + JWT Bearer)" --> Entry
    DB -- "Conexão Segura" --> MySQL[(Base de Dados MySQL)]
```

---

## 3. Fluxo de Autenticação e Autorização

1. **Login (`POST /api/auth/login`)**: O utilizador submete credenciais validadas contra hash bcrypt.
2. **Geração do Token**: Emitido token JWT assinado exclusivamente com `{ sub: user.id }` e validade temporal definida.
3. **Validação de Requisição (`requireAuth`)**:
   - Extrai o Bearer token do header `Authorization`.
   - Verifica a assinatura e decodifica `sub`.
   - Consulta o utilizador ativo no repositório (`loadActiveIdentity`) com os seus papéis e permissões calculadas.
4. **Verificação de Permissão (`requirePermission` / `requireRole`)**:
   - O utilizador `ADMIN` possui acesso universal por definição.
   - Demais utilizadores são validados contra a política declarada (`MODULE:ACTION`).

---

## 4. Estratégia de Isolamento e Extensibilidade
- **Baixo Acoplamento**: Os módulos não referenciam diretamente detalhes internos de outros módulos; cada módulo expõe uma API pública através de `index.js`.
- **Testabilidade**: Os serviços de negócio e controladores usam injeção de dependências e repositórios desacoplados, permitindo testes unitários e de integração sem necessidade de banco de dados real.
