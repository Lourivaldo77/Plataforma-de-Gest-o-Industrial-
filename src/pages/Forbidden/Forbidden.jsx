import { Link } from "react-router-dom";

export default function Forbidden() {
  return (
    <main className="auth-layout" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <section style={{ textAlign: "center", maxWidth: 480 }}>
        <p className="eyebrow">403 · ACESSO PROIBIDO</p>
        <h1>Não tens autorização para esta área</h1>
        <p>Solicita ao administrador uma função com as permissões necessárias.</p>
        <Link className="primary-button" to="/dashboard">Voltar ao Dashboard</Link>
      </section>
    </main>
  );
}
