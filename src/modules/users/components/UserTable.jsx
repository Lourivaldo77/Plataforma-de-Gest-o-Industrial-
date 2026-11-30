export default function UserTable({ users, currentUserId, onDetails, onEdit, onToggleStatus }) {
  return (
    <div className="table-panel">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>Função</th>
              <th>Estado</th>
              <th>Criado em</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.email}</td>
                <td>{item.roles?.map(({ name }) => name).join(", ") || "—"}</td>
                <td>{item.is_active ? "Ativa" : "Desativada"}</td>
                <td>{item.createdAt ? new Date(item.createdAt).toLocaleString() : "—"}</td>
                <td>
                  <button type="button" className="text-button" onClick={() => onDetails(item.id)}>
                    Detalhes
                  </button>{" "}
                  <button type="button" className="text-button" onClick={() => onEdit(item)}>
                    Editar
                  </button>{" "}
                  <button
                    type="button"
                    className="text-button"
                    disabled={item.id === currentUserId && item.is_active}
                    onClick={() => onToggleStatus(item)}
                  >
                    {item.is_active ? "Desativar" : "Ativar"}
                  </button>
                </td>
              </tr>
            ))}
            {!users.length && (
              <tr>
                <td colSpan={6}>Nenhum utilizador encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
