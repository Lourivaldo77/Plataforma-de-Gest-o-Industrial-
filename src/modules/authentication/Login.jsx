/**
 * ====================================================================
 * ARQUIVO: src/pages/Login/Login.jsx
 * FUNÇÃO: Tela de Login e Autenticação
 * ====================================================================
 *
 * Esta é a tela onde os utilizadores inserem as suas credenciais.
 *
 * O login é validado pela API Node.js; a interface não mantém credenciais de demonstração.
 */

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../shared/hooks/useAuth.js";
import "./Login.css";

function Login() {
  // Estados locais do componente (React Hooks)
  const [showPassword, setShowPassword] = useState(false); // Alterna entre mostrar/ocultar senha
  const [formData, setFormData] = useState({ email: "", password: "" }); // Guarda o texto dos inputs
  const [error, setError] = useState(""); // Guarda mensagens de erro para exibir ao utilizador
  const navigate = useNavigate(); // Hook do React Router para navegar entre páginas
  const location = useLocation();
  const notice = location.state?.message;
  const { login } = useAuth();

  /**
   * Atualiza o estado `formData` sempre que o utilizador digita num campo
   */
  function handleChange(event) {
    const { id, value } = event.target;

    // Atualiza apenas o campo modificado (email ou password)
    setFormData((current) => ({ ...current, [id]: value }));

    // Se havia uma mensagem de erro na tela, limpa quando o utilizador começa a digitar de novo
    if (error) {
      setError("");
    }
  }

  /**
   * Função chamada quando o formulário é submetido (ao clicar em "Entrar")
   */
  async function handleLogin(event) {
    event.preventDefault(); // Impede o recarregamento padrão da página do navegador
    const normalizedEmail = formData.email.trim().toLowerCase();
    setError("");
    try {
      await login(normalizedEmail, formData.password);
      navigate("/dashboard");
    } catch (loginError) {
      setError(loginError.message || "Não foi possível iniciar sessão.");
    }
  }

  return (
    <div className="login-page">
      {/* PAINEL LATERAL ESQUERDO: Apresentação da Plataforma e Marca */}
      <section className="login-banner">
        <div className="brand">

          <div>
            <h2>GESTÃO INDUSTRIAL</h2>
            <span>PLATAFORMA OPERACIONAL</span>
          </div>
        </div>

        <div className="banner-content">
          <h1>
            Mais eficiência.
            <br />
            Mais segurança.
            <br />
            Um futuro sustentável
            <br />
            para Angola.
          </h1>

          <p>
            Tecnologia, monitorização e inteligência para uma indústria mais
            segura e eficiente.
          </p>
        </div>

        <div className="banner-footer">ANGOLA • INDÚSTRIA • INOVAÇÃO</div>
      </section>

      {/* PAINEL LATERAL DIREITO: Cartão com Formulário de Login */}
      <section className="login-area">
        <div className="login-card">
          <div className="card-header">
            <h2>Entrar na plataforma</h2>
            <p>Acesse o seu ambiente de trabalho.</p>
          </div>

          <form onSubmit={handleLogin}>
            {notice && <p role="status">{notice}</p>}
            {/* Campo de Email */}
            <div className="input-group">
              <label htmlFor="email">Utilizador (E-mail)</label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="usuario@empresa.ao"
                required
              />
            </div>

            {/* Campo de Palavra-passe */}
            <div className="input-group">
              <label htmlFor="password">Palavra-passe</label>
              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Introduza a sua palavra-passe"
                  required
                />

                {/* Botão para alternar visibilidade da senha */}
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            {/* Mensagem de Erro (visível apenas quando há erro) */}
            {error ? (
              <p className="login-error" role="alert">
                {error}
              </p>
            ) : null}

            {/* Opções adicionais */}
            <div className="login-options">
              <label>
                <input type="checkbox" />
                Manter sessão ativa
              </label>

              <a href="#" onClick={(e) => { e.preventDefault(); alert("Contacte o administrador de sistemas para redefinir as credenciais."); }}>
                Esqueceu a palavra-passe?
              </a>
            </div>

            {/* Botão de Submissão */}
            <button type="submit" className="login-button">
              Entrar
            </button>
          </form>

          <div className="login-divider">
            <span>Ou entre com</span>
          </div>

          <div className="social-login">
            <button type="button" onClick={() => alert("Autenticação via LinkedIn corporativo em breve.")}>
              Linkedin
            </button>
            <button type="button" onClick={() => alert("Autenticação via Google Workspace em breve.")}>
              Google
            </button>
          </div>

          <div className="card-footer">
            <Link to="/setup">Configuração inicial da plataforma</Link>
            <span>© 2026 ANGOLA OIL</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Login;
