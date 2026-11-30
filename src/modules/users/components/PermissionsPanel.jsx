const actions = ["VIEW", "CREATE", "UPDATE", "DELETE", "EXECUTE", "MANAGE"];

export default function PermissionsPanel({
  roles,
  permissions,
  selectedRoleId,
  onRoleChange,
  onTogglePermission,
  onSave,
}) {
  const selectedRole = roles.find((item) => String(item.id) === String(selectedRoleId));
  const isAdminRole = selectedRole?.code === "ADMIN";
  const uniqueModules = [...new Set(permissions.map(({ module }) => module))];

  return (
    <section className="table-panel">
      <h2>Permissões por função</h2>
      <label htmlFor="role-permission-select">Função</label>{" "}
      <select
        id="role-permission-select"
        value={selectedRoleId}
        onChange={(event) => onRoleChange(event.target.value)}
      >
        {roles.map((role) => (
          <option key={role.id} value={role.id}>
            {role.name}
          </option>
        ))}
      </select>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Módulo</th>
              {actions.map((action) => (
                <th key={action}>{action}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {uniqueModules.map((module) => (
              <tr key={module}>
                <td>{module}</td>
                {actions.map((action) => {
                  const permission = permissions.find(
                    (item) => item.module === module && item.action === action,
                  );
                  const isChecked = Boolean(
                    selectedRole?.permissions?.some(({ id }) => id === permission?.id),
                  );

                  return (
                    <td key={action}>
                      {permission && (
                        <input
                          type="checkbox"
                          aria-label={`${module} ${action}`}
                          disabled={isAdminRole}
                          checked={isChecked}
                          onChange={() => onTogglePermission(permission.id)}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        className="primary-button"
        disabled={isAdminRole}
        onClick={onSave}
      >
        Guardar permissões
      </button>
    </section>
  );
}
