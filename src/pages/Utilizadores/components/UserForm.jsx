export default function UserForm({
  form,
  onFormChange,
  editingUser,
  currentUserId,
  roles,
  isSaving,
  onSubmit,
  onCancel,
}) {
  function handleChange(field, value) {
    onFormChange({ ...form, [field]: value });
  }

  function handleRolesChange(event) {
    const selected = [...event.target.selectedOptions].map(({ value }) => value);
    handleChange("roleCodes", selected);
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(form);
  }

  return (
    <section className="table-panel">
      <h2>{editingUser ? "Editar utilizador" : "Registar utilizador"}</h2>
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="user-name">Nome completo</label>
          <input
            id="user-name"
            value={form.name}
            maxLength={120}
            required
            onChange={(e) => handleChange("name", e.target.value)}
          />
        </div>
        <div className="input-group">
          <label htmlFor="user-email">Email</label>
          <input
            id="user-email"
            type="email"
            value={form.email}
            maxLength={150}
            required
            onChange={(e) => handleChange("email", e.target.value)}
          />
        </div>

        {!editingUser && (
          <>
            <div className="input-group">
              <label htmlFor="user-password">Palavra-passe</label>
              <input
                id="user-password"
                type="password"
                value={form.password}
                minLength={8}
                maxLength={72}
                required
                onChange={(e) => handleChange("password", e.target.value)}
              />
            </div>
            <div className="input-group">
              <label htmlFor="user-confirm-password">Confirmar palavra-passe</label>
              <input
                id="user-confirm-password"
                type="password"
                value={form.confirmPassword}
                minLength={8}
                maxLength={72}
                required
                onChange={(e) => handleChange("confirmPassword", e.target.value)}
              />
            </div>
          </>
        )}

        {editingUser && (
          <>
            <div className="input-group">
              <label htmlFor="edit-password">Nova palavra-passe (opcional)</label>
              <input
                id="edit-password"
                type="password"
                value={form.password}
                minLength={8}
                maxLength={72}
                onChange={(e) => handleChange("password", e.target.value)}
              />
            </div>
            {form.password && (
              <div className="input-group">
                <label htmlFor="edit-confirm-password">Confirmar palavra-passe</label>
                <input
                  id="edit-confirm-password"
                  type="password"
                  value={form.confirmPassword}
                  minLength={8}
                  maxLength={72}
                  onChange={(e) => handleChange("confirmPassword", e.target.value)}
                />
              </div>
            )}
          </>
        )}

        {editingUser?.id !== currentUserId && (
          <div className="input-group">
            <label htmlFor="user-roles">Funções</label>
            <select
              id="user-roles"
              multiple
              value={form.roleCodes}
              onChange={handleRolesChange}
            >
              {roles
                .filter((role) => role.is_active)
                .map((role) => (
                  <option key={role.id} value={role.code}>
                    {role.name}
                  </option>
                ))}
            </select>
          </div>
        )}

        <button type="submit" className="primary-button" disabled={isSaving}>
          {isSaving ? "A guardar…" : "Guardar"}
        </button>{" "}
        <button type="button" className="secondary-button" onClick={onCancel}>
          Cancelar
        </button>
      </form>
    </section>
  );
}
