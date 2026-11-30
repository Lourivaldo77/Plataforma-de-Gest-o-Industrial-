# 📘 Guia do Iniciante — Plataforma de Gestão Industrial (Angola Oil)

Bem-vindo ao projeto da **Plataforma de Gestão Industrial**! Este guia foi feito especialmente para quem está a começar no desenvolvimento web ou a dar os primeiros passos com **React**, **Node.js** e **MySQL**.

---

## 📑 Índice
1. [O que é este Projeto?](#-1-o-que-é-este-projeto)
2. [Mapa Mental das Pastas e Ficheiros](#-2-mapa-mental-das-pastas-e-ficheiros)
3. [Como Executar o Projeto no seu Computador](#-3-como-executar-o-projeto-no-seu-computador)
4. [Como Funciona o Login de Demonstração](#-4-como-funciona-o-login-de-demonstração)
5. [Receitas Práticas: Como Modificar o Código](#-5-receitas-práticas-como-modificar-o-código)
   - [Receita 1: Como criar uma nova página e adicionar ao menu lateral](#receita-1-como-criar-uma-nova-página-e-adicionar-ao-menu-lateral)
   - [Receita 2: Como mudar números, cartões e tabelas](#receita-2-como-mudar-números-cartões-e-tabelas)
   - [Receita 3: Como trocar o nome da empresa, logo e cores](#receita-3-como-trocar-o-nome-da-empresa-logo-e-cores)
   - [Receita 4: Como criar um novo modelo e endpoint na API (Backend)](#receita-4-como-criar-um-novo-modelo-e-endpoint-na-api-backend)
   - [Receita 5: Como ligar o Frontend ao Backend via API](#receita-5-como-ligar-o-frontend-ao-backend-via-api)
6. [Dicionário de Termos Técnicos](#-6-dicionário-de-termos-técnicos)
7. [Problemas Frequentes e Soluções (FAQ)](#-7-problemas-frequentes-e-soluções-faq)

---

## 🚀 1. O que é este Projeto?

A **Plataforma de Gestão Industrial** é um sistema web unificado projetado para operações industriais e petrolíferas (com foco na indústria angolana, como petróleo, gás e manufatura).

O sistema integra num só lugar:
- **Gestão de Equipamentos:** inventário, monitorização e disponibilidade.
- **Manutenção:** ordens de serviço, manutenções preventivas e corretivas.
- **Cibersegurança e SOC:** monitorização de rede industrial (OT/IT) e alertas.
- **Gestão de Incidentes:** triagem, severidade e resposta rápida.
- **Automação de Workflows:** fluxos de aprovação e procedimentos automáticos.
- **Inteligência OSINT:** recolha de sinais e dados estratégicos de fontes abertas.
- **Auditoria e Utilizadores:** controlo de acessos (RBAC) e rastreabilidade total.

---

## 🗂️ 2. Mapa Mental das Pastas e Ficheiros

O projeto divide-se em duas partes principais: **Frontend** (a interface visual que roda no navegador) e **Backend** (o servidor e banco de dados que processa as regras de negócio).

```text
platafoorma_de_gestao_industrial/
│
├── 📂 src/                           --> [FRONTEND: React + Vite]
│   ├── main.jsx                     --> Ponto de entrada do React no navegador
│   ├── App.jsx                      --> Roteador central (define todas as URLs e páginas)
│   ├── styles.css                   --> Folha de estilos CSS global (layout, cores, temas)
│   │
│   ├── 📂 layouts/                  --> Estruturas de página reaproveitáveis
│   │   ├── DashboardLayout.jsx      --> Layout com Sidebar + Topbar + Proteção de Login
│   │   └── AuthLayout.jsx           --> Layout limpo para páginas públicas
│   │
│   ├── 📂 components/               --> Componentes visuais reutilizáveis
│   │   ├── Sidebar/Sidebar.jsx      --> Menu lateral com os links de navegação
│   │   ├── Navbar/Navbar.jsx        --> Barra superior com busca, status e perfil
│   │   ├── ProtectedRoute/...       --> Guardião de rotas autenticadas
│   │   └── UnderConstruction.jsx    --> Animação de "página em desenvolvimento"
│   │
│   ├── 📂 pages/                    --> As telas da aplicação
│   │   ├── Login/Login.jsx          --> Tela de login com validação e formulário
│   │   ├── Dashboard/Dashboard.jsx  --> Painel principal (KPIs, gráficos, alertas)
│   │   ├── GenericPage.jsx          --> Modelo base usado por vários módulos
│   │   ├── Equipamentos/            --> Gestão de ativos e máquinas
│   │   ├── Manutencao/              --> Ordens de intervenção técnica
│   │   ├── Ciberseguranca/          --> Central de segurança digital (com Lottie)
│   │   ├── Incidentes/              --> Ocorrências e alertas críticos
│   │   ├── OSINT/                   --> Inteligência de mercado e ameaças externas
│   │   ├── Workflows/               --> Lista de fluxos e Editor Visual (Builder)
│   │   ├── Execucoes/               --> Tarefas operacionais em tempo real
│   │   ├── Relatorios/              --> Indicadores consolidados e exportação
│   │   ├── Utilizadores/            --> Gestão de contas e permissões
│   │   ├── Auditoria/               --> Registo de logs e conformidade
│   │   └── Definicoes/              --> Configurações globais do sistema
│   │
│   └── 📂 services/                 --> Comunicação externa
│       └── api.js                   --> Funções para chamar a API do Backend com fetch()
│
├── 📂 backend/                       --> [BACKEND: Node.js + Express + MySQL]
│   ├── .env.example                 --> Exemplo de configuração de banco e porta
│   ├── package.json                 --> Dependências do servidor (express, sequelize, mysql2)
│   └── 📂 src/
│       ├── server.js                --> Ponto de partida do servidor (inicia na porta 4000)
│       ├── app.js                   --> Configura middlewares (CORS, JSON) e rotas
│       ├── 📂 config/
│       │   ├── database.js          --> Conexão com MySQL via Sequelize ORM
│       │   └── init-db.js           --> Sincronização automática das tabelas
│       ├── 📂 models/
│       │   └── User.js              --> Definição da tabela 'users' no MySQL
│       ├── 📂 services/
│       │   └── auth.service.js      --> Criptografia (bcrypt) e tokens JWT
│       ├── 📂 controllers/
│       │   └── auth.controller.js   --> Funções de Login e Registo de contas
│       ├── 📂 middleware/
│       │   └── auth.middleware.js   --> Validação de token JWT em rotas protegidas
│       └── 📂 routes/
│           ├── auth.routes.js       --> Endpoints POST /login e POST /register
│           └── health.routes.js     --> Endpoint GET /health
│
├── 📂 public/                        --> Ícones, favicon e animações SVG/JSON
├── 📂 Diagramas/                     --> Diagramas de arquitetura, caso de uso e EER
├── package.json                     --> Dependências e scripts do Frontend
└── README.md                        --> Documentação geral do repositório
```

---

## 💻 3. Como Executar o Projeto no seu Computador

### Passo 1: Abrir o Frontend
1. Abra um terminal na pasta raiz do projeto:
   ```bash
   npm run dev
   ```
2. O terminal mostrará o link local: `http://localhost:5173`.
3. Abra esse link no seu navegador. A aplicação está pronta a usar!

### Passo 2: Executar o Backend (Opcional para testar banco de dados)
1. Certifique-se de que tem o serviço MySQL ligado no seu computador.
2. Crie uma base de dados no MySQL com o nome: `plataforma_industrial`.
3. Crie o ficheiro `.env` dentro da pasta `backend/`:
   ```bash
   cp backend/.env.example backend/.env
   ```
   *(Ajuste o `DB_PASSWORD` dentro de `backend/.env` se o seu MySQL tiver senha)*.
4. Num segundo terminal, execute:
   ```bash
   npm run backend:dev
   ```
5. O servidor iniciará em `http://localhost:4000`.

---

## 🔑 4. Criar o primeiro administrador e iniciar sessão

O acesso é validado pelo backend e os utilizadores são guardados no MySQL através do Sequelize (ORM). Não existe uma conta `admin@empresa.ao` com palavra-passe padrão.

1. Configure `backend/.env` com os dados do MySQL e uma `JWT_SECRET` com pelo menos 32 caracteres.
2. Inicie o MySQL, a API e o frontend.
3. Abra a opção **Configuração inicial da plataforma** na página de login (ou aceda a `/setup`).
4. Preencha nome, email e uma palavra-passe com pelo menos 8 caracteres; confirme a palavra-passe e crie o administrador.
5. Entre usando o email e a palavra-passe que acabou de definir.

O Sequelize cria o registo na tabela `users`, guarda a palavra-passe como hash bcrypt e associa a função `ADMIN`. A configuração só pode ser concluída uma vez e não cria credenciais padrão. Se a configuração já tiver sido concluída, use uma conta existente ou peça a um administrador para criar outra conta.

---

## 🛠️ 5. Receitas Práticas: Como Modificar o Código

### Receita 1: Como criar uma nova página e adicionar ao menu lateral

Suponha que quer criar uma página chamada **"Sensores IoT"**.

#### 1. Criar o ficheiro da página:
Crie o ficheiro `src/pages/Sensores/Sensores.jsx`:
```jsx
// src/pages/Sensores/Sensores.jsx
import GenericPage from "../GenericPage";

export default function Sensores() {
  return (
    <GenericPage
      title="Sensores IoT"
      subtitle="Telemetria em tempo real de pressão, temperatura e vibração."
    />
  );
}
```

#### 2. Registar a rota em `src/App.jsx`:
Abra `src/App.jsx` e:
1. Importe a página no topo:
   ```jsx
   import Sensores from "./pages/Sensores/Sensores";
   ```
2. Adicione a rota dentro de `<Route element={<DashboardLayout />}>`:
   ```jsx
   <Route path="/sensores" element={<Sensores />} />
   ```

#### 3. Adicionar o link no menu lateral em `src/components/Sidebar/Sidebar.jsx`:
Abra `src/components/Sidebar/Sidebar.jsx`:
1. Importe um ícone da biblioteca `lucide-react` (por exemplo, `Radio`):
   ```jsx
   import { Radio } from "lucide-react";
   ```
2. Adicione à lista `navItems`:
   ```jsx
   { to: "/sensores", label: "Sensores IoT", icon: Radio },
   ```

Pronto! Ao salvar os ficheiros, a nova página aparecerá automaticamente no menu lateral.

---

### Receita 2: Como mudar números, cartões e tabelas

#### A) Modificar os números do Dashboard Principal:
Abra `src/pages/Dashboard/Dashboard.jsx`. Logo no início da função `Dashboard()`, você encontrará:
```javascript
const metrics = [
  { label: "Equipamentos registados", value: "248", note: "+12 este mês", icon: "⚙" },
  { label: "Manutenções pendentes", value: "18", note: "5 com prioridade alta", icon: "🔧" },
  // ...
];
```
Basta alterar os valores de `value` ou `label` para os valores que desejar!

#### B) Modificar as tabelas dos outros módulos (Equipamentos, Manutenção, etc.):
Abra `src/pages/GenericPage.jsx`. Localize o objeto `moduleContent`:
```javascript
Equipamentos: {
  stats: [
    { label: "Ativos em operação", value: "184", hint: "Unidades monitorizadas" },
    // ...
  ],
  rows: [
    { id: "EQ-104", description: "Compressor principal A1", date: "03/11/2026", status: "Activo", tone: "success" },
    // Adicione a sua nova linha aqui:
    { id: "EQ-500", description: "Turbina a Gás TG-02", date: "18/11/2026", status: "Activo", tone: "success" },
  ],
}
```
*Tons disponíveis para a cor da badge:* `"success"` (verde), `"warning"` (amarelo), `"neutral"` (cinza).

---

### Receita 3: Como trocar o nome da empresa, logo e cores

#### A) Mudar o nome da empresa e sigla:
1. Abra `src/components/Sidebar/Sidebar.jsx`.
2. Procure pelo bloco:
   ```jsx
   <div className="brand-mark">AO</div>
   <div>
     <strong>ANGOLA OIL</strong>
     <small>OPERATIONS</small>
   </div>
   ```
3. Substitua `"AO"` pelas iniciais da sua empresa e `"ANGOLA OIL"` pelo nome pretendido.

#### B) Mudar a cor principal do sistema:
Abra `src/styles.css`:
- Para mudar a cor de destaque do botão principal (`.primary-button`) ou da marca (`.brand-mark`), procure por `#d92d45` ou `#b51e32` e substitua pela cor pretendida (ex: `#0077ff` para azul).
- Na tela de login, abra `src/pages/Login/Login.css` e substitua `#c8102e`.

---

### Receita 4: Como criar um novo modelo e endpoint na API (Backend)

Suponha que quer criar a tabela de **Equipamentos** no banco de dados MySQL.

#### 1. Criar o Modelo Sequelize:
Crie `backend/src/models/Equipment.js`:
```javascript
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Equipment = sequelize.define("Equipment", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  tag: { type: DataTypes.STRING(50), allowNull: false, unique: true }, // ex: "EQ-104"
  name: { type: DataTypes.STRING(150), allowNull: false },            // ex: "Compressor Principal"
  status: { type: DataTypes.STRING(50), defaultValue: "Operacional" },
}, {
  tableName: "equipments",
  timestamps: true,
  underscored: true,
});

export default Equipment;
```

#### 2. Criar a Rota no Express:
Crie `backend/src/routes/equipment.routes.js`:
```javascript
import { Router } from "express";
import Equipment from "../models/Equipment.js";

const router = Router();

// Rota: GET /api/equipments (lista todos os equipamentos)
router.get("/", async (req, res) => {
  try {
    const list = await Equipment.findAll();
    res.json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
```

#### 3. Registar a rota em `backend/src/app.js`:
```javascript
import equipmentRoutes from "./routes/equipment.routes.js";

// Adicione junto das outras rotas:
app.use("/api/equipments", equipmentRoutes);
```

---

### Receita 5: Como ligar o Frontend ao Backend via API

No frontend já disponibilizamos um ficheiro com funções prontas: `src/services/api.js`.

Para buscar dados da API dentro de um componente React, utilize o padrão clássico do `useEffect`:

```jsx
import { useEffect, useState } from "react";

export default function ListaEquipamentos() {
  const [equipamentos, setEquipamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    // Função para buscar dados da API
    async function carregarDados() {
      try {
        const resposta = await fetch("http://localhost:4000/api/equipments");
        const json = await resposta.json();
        if (json.success) {
          setEquipamentos(json.data);
        }
      } catch (erro) {
        console.error("Erro ao carregar equipamentos:", erro);
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, []); // [] significa que executa apenas uma vez ao abrir a página

  if (carregando) return <p>A carregar equipamentos...</p>;

  return (
    <ul>
      {equipamentos.map((item) => (
        <li key={item.id}>{item.tag} - {item.name} ({item.status})</li>
      ))}
    </ul>
  );
}
```

---

## 📖 6. Dicionário de Termos Técnicos

- **Componente (Component):** Bloco reutilizável de código visual em React (ex: `Sidebar`, `Navbar`, `Login`).
- **Estado (State / useState):** Memória interna de um componente. Quando o estado muda, a tela atualiza-se automaticamente.
- **Propriedades (Props):** Dados que um componente pai envia para um componente filho (ex: `<GenericPage title="Equipamentos" />`).
- **Hook (ex: useEffect, useNavigate):** Funções especiais do React que adicionam funcionalidades como navegação ou execução de código no carregamento da tela.
- **Rota (Route):** Associação entre uma URL no navegador (ex: `/dashboard`) e a tela que deve ser exibida.
- **API (Application Programming Interface):** Ponte que permite ao Frontend comunicar com o Backend através de requisições HTTP (GET, POST).
- **ORM (Object-Relational Mapping / Sequelize):** Ferramenta que transforma tabelas do banco de dados em objetos manipuláveis em JavaScript sem precisar escrever SQL puro.
- **JWT (JSON Web Token):** "Chave de acesso" digital e segura entregue ao utilizador quando ele faz login para comprovar a sua identidade.

---

## ❓ 7. Problemas Frequentes e Soluções (FAQ)

### 1. "O login diz credenciais inválidas"
- Use o email e a palavra-passe definidos em `/setup` ao criar o primeiro administrador. Não existe palavra-passe padrão.
- Confirme que o MySQL e o backend estão em execução e que `backend/.env` aponta para a base de dados correta.

### 2. "Como desativo a necessidade de fazer login para testar direto uma página?"
- Abra `src/layouts/DashboardLayout.jsx`.
- Localize o bloco `useEffect(...)` e comente-o temporariamente com `/* ... */`.

### 3. "O backend apresenta erro de conexão com o MySQL"
- Isso acontece se o MySQL não estiver em execução ou se a senha no ficheiro `backend/.env` estiver incorreta.
- O frontend continuará a funcionar com dados demonstrativos mesmo com o MySQL desligado.

---

*Projeto desenvolvido com React 19, Vite, Express e Sequelize para a Plataforma de Gestão Industrial Angola Oil.*
