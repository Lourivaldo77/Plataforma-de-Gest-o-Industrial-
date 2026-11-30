export { API_BASE_URL, getAuthHeaders, request, authRequest } from "./http.js";
export { loginUser, getCurrentUser, getInitialSetupStatus, createInitialAdmin, checkApiHealth } from "./auth.service.js";
export { getUsers, getUser, createUser, updateUser, updateUserStatus } from "./users.service.js";
export { getRoles, getPermissions, updateRolePermissions } from "./roles.service.js";

import { authRequest } from "./http.js";

export async function usersRequest(path, options = {}) {
  const { body, method, headers: extraHeaders } = options;
  return authRequest(`/users${path}`, { method, body, headers: extraHeaders });
}

export async function adminRequest(path, options = {}) {
  const { body, method, headers: extraHeaders } = options;
  return authRequest(`/admin${path}`, { method, body, headers: extraHeaders });
}
