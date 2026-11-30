import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createInitialAdmin, getInitialSetupStatus } from "../../shared/services/auth.service.js";

const initialFields = { name: "", email: "", password: "", confirmPassword: "" };

export default function Setup() {
  const [available, setAvailable] = useState(null);
  const [form, setForm] = useState(initialFields);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getInitialSetupStatus().then(setAvailable).catch((statusError) => {
      setError(statusError.message);
      setAvailable(false);
    });
  }, []);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("A confirmação da palavra-passe não coincide.");
      return;
    }
    setIsSubmitting(true);
    try {
      await createInitialAdmin(form);
      navigate("/login", { replace: true, state: { message: "Administrador criado. Inicie sessão." } });
    } catch (setupError) {
      setError(setupError.message);
      if (setupError.message.includes("já foi concluída") || setupError.message.includes("já existem")) setAvailable(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-banner">
        <div className="brand"><div><h2>GESTÃO INDUSTRIAL</h2><span>CONFIGURAÇÃO INICIAL</span></div></div>
        <div className="banner-content"><h1>Configura o acesso administrativo da plataforma.</h1><p>Este passo só pode ser concluído uma vez.</p></div>
        <div className="banner-footer">ANGOLA • INDÚSTRIA • INOVAÇÃO</div>
      </section>
      <section className="login-area"><div className="login-card">
        <div className="card-header"><h2>Criar primeiro administrador</h2><p>Define a conta que irá gerir os utilizadores e as permissões.</p></div>
        {available === null ? <p role="status">A verificar configuração…</p> : available ? (
          <form onSubmit={submit}>
            <div className="input-group"><label htmlFor="setup-name">Nome completo</label><input id="setup-name" name="name" value={form.name} onChange={updateField} autoComplete="name" maxLength={120} required /></div>
            <div className="input-group"><label htmlFor="setup-email">Email</label><input id="setup-email" name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" maxLength={150} required /></div>
            <div className="input-group"><label htmlFor="setup-password">Palavra-passe</label><input id="setup-password" name="password" type="password" value={form.password} onChange={updateField} autoComplete="new-password" minLength={8} maxLength={72} required /></div>
            <div className="input-group"><label htmlFor="setup-confirm">Confirmar palavra-passe</label><input id="setup-confirm" name="confirmPassword" type="password" value={form.confirmPassword} onChange={updateField} autoComplete="new-password" minLength={8} maxLength={72} required /></div>
            {error && <p className="login-error" role="alert">{error}</p>}
            <button type="submit" className="login-button" disabled={isSubmitting}>{isSubmitting ? "A criar conta…" : "Criar administrador"}</button>
          </form>
        ) : <div>{error ? <p className="login-error" role="alert">{error}</p> : <p role="status">A configuração inicial já foi concluída. Contacta um administrador se precisares de acesso.</p>}<Link to="/login">Ir para iniciar sessão</Link></div>}
      </div></section>
    </div>
  );
}
