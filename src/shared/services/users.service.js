/**
 * Serviço de gestão de utilizadores — chamadas ao /api/users
 */

import { authRequest } from "./http.js";

export async function getUsers({ search = "", role = "", status = "" } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (role) params.set("role", role);
  if (status) params.set("status", status);
  const query = params.toString();
  const data = await authRequest(`/users${query ? `?${query}` : ""}`);
  return data.users;
}

export async function getUser(id) {
  const data = await authRequest(`/users/${id}`);
  return data.user;
}

export async function createUser(payload) {
  const data = await authRequest("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function updateUser(id, payload) {
  const data = await authRequest(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function updateUserStatus(id, isActive) {
  const data = await authRequest(`/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
  return data;
}
