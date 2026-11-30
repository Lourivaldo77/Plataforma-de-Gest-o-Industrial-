# Guia de Desenvolvimento e Operação

## 1. Pré-Requisitos
- **Node.js**: Versão 20+ (recomendada LTS)
- **MySQL**: Versão 8.0+
- **npm**: 10+

---

## 2. Configuração do Ambiente

### 2.1 Backend
1. Navegue para a pasta do backend:
   ```bash
   cd backend
   ```
2. Crie o ficheiro de ambiente a partir do modelo:
   ```bash
   cp .env.example .env
   ```
3. Gere um segredo seguro para o JWT (mínimo de 32 caracteres):
   ```bash
   openssl rand -hex 32
   ```
   Atribua o resultado à variável `JWT_SECRET` no ficheiro `.env`.
4. Configure as credenciais do MySQL (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`).
5. Instale as dependências:
   ```bash
   npm install
   ```

### 2.2 Frontend
1. Na raiz do repositório:
   ```bash
   npm install
   ```
2. (Opcional) Crie o `.env` se pretender alterar a porta da API:
   ```bash
   VITE_API_URL=http://localhost:3000
   ```

---

## 3. Execução do Projeto

### Em Modo de Desenvolvimento
- **Iniciar Backend**:
  ```bash
  cd backend && npm run dev
  ```
  O servidor estará disponível em `http://localhost:3000`.

- **Iniciar Frontend**:
  ```bash
  npm run dev
  ```
  A interface estará disponível em `http://localhost:5173`.

---

## 4. Testes e Qualidade

- **Executar Testes Unitários e de Integração do Backend**:
  ```bash
  cd backend && npm test
  ```
- **Executar Linting do Frontend**:
  ```bash
  npm run lint
  ```
- **Compilação de Produção do Frontend**:
  ```bash
  npm run build
  ```

---

## 5. Primeiro Acesso (Bootstrap)

1. Aceda a `http://localhost:5173/setup`.
2. Registe o primeiro administrador do sistema (`ADMIN`). Esta operação só pode ser realizada uma única vez.
3. Inicie sessão em `http://localhost:5173/login`.
4. A partir do menu **Administração > Utilizadores**, o administrador pode criar utilizadores adicionais e configurar permissões.
