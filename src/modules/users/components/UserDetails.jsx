export default function UserDetails({ details, onClose }) {
  return (
    <section className="table-panel">
      <button className="text-button" type="button" onClick={onClose}>
        Fechar detalhes
      </button>
      <h2>{details.name}</h2>
      <p>Email: {details.email}</p>
      <p>Funções: {details.roles?.map(({ name }) => name).join(", ") || "—"}</p>
      <p>Estado: {details.is_active ? "Ativa" : "Desativada"}</p>
      <p>Criada em: {details.createdAt ? new Date(details.createdAt).toLocaleString() : "—"}</p>
    </section>
  );
}
