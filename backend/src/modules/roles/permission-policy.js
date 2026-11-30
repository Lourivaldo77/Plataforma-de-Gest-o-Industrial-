export function hasPermission(identity, module, action) {
  if (!identity) return false;
  if (identity.roles?.includes("ADMIN")) return true;
  const required = `${String(module).toUpperCase()}:${String(action).toUpperCase()}`;
  return identity.permissions?.includes(required) ?? false;
}

export function listGrantedPermissions(roles) {
  const grants = new Set();
  for (const role of roles || []) {
    for (const permission of role.permissions || []) {
      grants.add(`${permission.module}:${permission.action}`);
    }
  }
  return [...grants].sort();
}
