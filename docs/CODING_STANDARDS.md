# Padrões de Código e Boas Práticas (Coding Standards)

## 1. Princípios de Engenharia
- **SOLID**: Responsabilidade única por ficheiro/classe; aberto para extensão via serviços/repositórios; interfaces públicas explícitas (`index.js`).
- **DRY (Don't Repeat Yourself)**: Lógica comum (como autenticação, tratamento de erros e formatação) reside em módulos transversais (`shared/`).
- **KISS (Keep It Simple, Stupid)**: Evitar abstrações desnecessárias ou bibliotecas de terceiros quando APIs nativas ou soluções simples satisfazem o requisito.

---

## 2. Padrões de Backend (Node.js / Express)

1. **Assincronismo**:
   - Usar `async/await` com tratamento centralizado via `asyncHandler`.
   - Nunca utilizar callbacks aninhados ou `try/catch` vazios.
2. **Tratamento de Erros**:
   - Lançar erros de negócio herdando de `AppError` ou `UserInputError`.
   - Não responder com mensagens brutas da base de dados ao cliente.
3. **Segurança**:
   - Utilizar sempre `helmet` e `cors` com origens validadas.
   - Hashes de palavra-passe com `bcryptjs` (mínimo de 10 rondas de salt).
   - Não guardar passwords em texto limpo em logs ou respostas.
4. **Variáveis de Ambiente**:
   - O acesso a variáveis é centralizado em `config/environment.js`.
   - Falhar no arranque (`assertRuntimeEnvironment`) se variáveis críticas (ex.: `JWT_SECRET`) estiverem ausentes.

---

## 3. Padrões de Frontend (React / Vite)

1. **Componentes e Funções**:
   - Componentes funcionais com Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`).
   - Evitar componentes com mais de 200 linhas; decompor em sub-componentes especializados.
2. **Fast Refresh e Linting**:
   - Ficheiros `.jsx` devem exportar estritamente componentes React com nomes em PascalCase.
   - Constantes e funções partilhadas devem residir em ficheiros `.js`.
3. **Acesso e Sessão**:
   - Toda verificação de permissão na interface deve utilizar `usePermissions()` e `can(user, module, action)`.
   - Não persistir palavras-passe ou segredos no `localStorage`; apenas o token JWT opaco é preservado.
