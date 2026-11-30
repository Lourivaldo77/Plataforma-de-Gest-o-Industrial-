# Arquitetura de Base de Dados e Persistência

## 1. Visão Geral do Modelo de Dados

O sistema utiliza **MySQL** como motor relacional, modelado através do **Sequelize ORM** de forma completamente isolada da lógica de negócio.

### Entidades Principais e Relações

```mermaid
erDiagram
    users ||--o{ user_roles : "pertence a"
    roles ||--o{ user_roles : "atribuído a"
    roles ||--o{ role_permissions : "possui"
    permissions ||--o{ role_permissions : "concedida a"
    setup_state {
        int id PK
        boolean initial_admin_created
    }
    users {
        int id PK
        string name
        string email UK
        string password_hash
        string role
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    roles {
        int id PK
        string code UK
        string name
        string description
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    permissions {
        int id PK
        string module
        string action
        string description
        datetime created_at
        datetime updated_at
    }
```

---

## 2. Catálogo de Permissões e Mapeamento de Papéis

### Módulos Reconhecidos
`DASHBOARD`, `EQUIPMENTS`, `MAINTENANCE`, `SOC`, `OSINT`, `WORKFLOWS`, `VISUAL_EDITOR`, `EXECUTIONS`, `REPORTS`, `USERS`, `AUDIT`, `SETTINGS`.

### Ações Possíveis
`VIEW`, `CREATE`, `UPDATE`, `DELETE`, `EXECUTE`, `MANAGE`.

### Matriz de Papéis Padrão
- **ADMIN**: Concessão implícita e irrestrita a todos os módulos e ações (`MODULE:ACTION`). Não pode ser desativado nem ter as permissões revogadas se for o último ativo.
- **MANAGER**: Acesso total a operações (`EQUIPMENTS`, `MAINTENANCE`, `WORKFLOWS`), SOC parcial e consulta aos demais.
- **SECURITY_ANALYST**: Foco operacional em `SOC`, `OSINT`, auditoria e execuções.
- **MAINTENANCE_TECHNICIAN**: Leitura e intervenção em equipamentos e ordens de manutenção.
- **USER**: Perfil operacional básico de leitura.

---

## 3. Isolamento e Preparação para Futura Migração (Prisma)

Para viabilizar uma migração futura para Prisma ou outro motor de persistência sem refatorar a camada de domínio:
- Todas as consultas residem estritamente em `*.repository.js` (`users.repository.js`, `roles.repository.js`).
- Os serviços recebem e devolvem estruturas JavaScript planas (Plain Objects), sem expor instâncias do Sequelize ou métodos internos (`.save()`, `.setRoles()`) para as rotas ou controladores.
- As transações são geridas através de funções utilitárias do repositório (`runTransaction`).
