import { useCallback, useEffect, useState } from "react";
import { getUsers, getUser, createUser, updateUser, updateUserStatus } from "../../shared/services/users.service.js";
import { getRoles, getPermissions, updateRolePermissions } from "../../shared/services/roles.service.js";
import useAuth from "../../shared/hooks/useAuth.js";
import usePermissions from "../../shared/hooks/usePermissions.js";
import UserTable from "./components/UserTable.jsx";
import UserForm from "./components/UserForm.jsx";
import UserDetails from "./components/UserDetails.jsx";
import PermissionsPanel from "./components/PermissionsPanel.jsx";
import FilterBar from "./components/FilterBar.jsx";

export default function Utilizadores() {
  const { user: currentUser } = useAuth();
  const { hasPermission } = usePermissions();
  const canManagePermissions = hasPermission("SETTINGS", "MANAGE");

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const data = await getUsers({ search, role: roleFilter, status: statusFilter });
      setUsers(data);
      setError("");
    } catch (err) { setError(err.message); }
  }, [search, roleFilter, statusFilter]);

  const loadRoles = useCallback(async () => {
    try {
      const roleData = await getRoles();
      setRoles(roleData);
      setSelectedRoleId((current) => current || String(roleData[0]?.id || ""));
      if (canManagePermissions) {
        const permData = await getPermissions();
        setPermissions(permData);
      }
    } catch (err) { setError(err.message); }
  }, [canManagePermissions]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadUsers(); }, 200);
    return () => window.clearTimeout(timer);
  }, [loadUsers]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadRoles(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRoles]);

  async function openEditForm(user) {
    try {
      const fullUser = await getUser(user.id);
      setEditingUser(fullUser);
      setForm({
        name: fullUser.name,
        email: fullUser.email,
        password: "",
        confirmPassword: "",
        roleCodes: fullUser.roles.map(({ code }) => code),
      });
    } catch (err) { setError(err.message); }
  }

  async function showUserDetails(userId) {
    try {
      const user = await getUser(userId);
      setDetails(user);
    } catch (err) { setError(err.message); }
  }

  async function submitForm(payload) {
    setIsSaving(true);
    setError("");
    try {
      if (editingUser) {
        const body = { name: payload.name, email: payload.email, roleCodes: payload.roleCodes };
        if (payload.password) {
          body.password = payload.password;
          body.confirmPassword = payload.confirmPassword;
        }
        if (editingUser.id === currentUser.id) delete body.roleCodes;
        await updateUser(editingUser.id, body);
      } else {
        await createUser(payload);
      }
      setForm(null);
      setEditingUser(null);
      await loadUsers();
    } catch (err) { setError(err.message); }
    finally { setIsSaving(false); }
  }

  async function toggleStatus(target) {
    if (target.id === currentUser.id && target.is_active) return;
    if (!window.confirm(`Confirma ${target.is_active ? "desativar" : "ativar"} a conta de ${target.name}?`)) return;
    try {
      await updateUserStatus(target.id, !target.is_active);
      await loadUsers();
    } catch (err) { setError(err.message); }
  }

  async function saveRolePermissions() {
    const selectedRole = roles.find((r) => String(r.id) === selectedRoleId);
    if (!selectedRole) return;
    try {
      await updateRolePermissions(selectedRole.id, selectedRole.permissions.map(({ id }) => id));
      await loadRoles();
    } catch (err) { setError(err.message); }
  }

  function togglePermission(permissionId) {
    setRoles((current) => current.map((role) => {
      if (String(role.id) !== selectedRoleId) return role;
      const ids = new Set(role.permissions.map(({ id }) => id));
      if (ids.has(permissionId)) ids.delete(permissionId); else ids.add(permissionId);
      return { ...role, permissions: permissions.filter(({ id }) => ids.has(id)) };
    }));
  }

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRAÇÃO</span>
          <h1>Gestão de Utilizadores</h1>
          <p>Pesquisar contas, editar funções e controlar o acesso.</p>
        </div>
        <button type="button" className="primary-button" onClick={() => { setEditingUser(null); setForm({ name: "", email: "", password: "", confirmPassword: "", roleCodes: ["USER"] }); }}>
          Registar utilizador
        </button>
      </div>

      {error && <p className="login-error" role="alert">{error}</p>}

      <FilterBar
        search={search} onSearchChange={setSearch}
        roleFilter={roleFilter} onRoleFilterChange={setRoleFilter}
        statusFilter={statusFilter} onStatusFilterChange={setStatusFilter}
        roles={roles}
      />

      <UserTable
        users={users}
        currentUserId={currentUser?.id}
        onDetails={showUserDetails}
        onEdit={openEditForm}
        onToggleStatus={toggleStatus}
      />

      {details && (
        <UserDetails details={details} onClose={() => setDetails(null)} />
      )}

      {form && (
        <UserForm
          form={form}
          onFormChange={setForm}
          editingUser={editingUser}
          currentUserId={currentUser?.id}
          roles={roles}
          isSaving={isSaving}
          onSubmit={submitForm}
          onCancel={() => { setForm(null); setEditingUser(null); }}
        />
      )}

      {canManagePermissions && (
        <PermissionsPanel
          roles={roles}
          permissions={permissions}
          selectedRoleId={selectedRoleId}
          onRoleChange={setSelectedRoleId}
          onTogglePermission={togglePermission}
          onSave={saveRolePermissions}
        />
      )}
    </section>
  );
}
