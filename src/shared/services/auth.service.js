/**
 * Serviço de autenticação — chamadas ao /api/auth e /api/setup
 */

import { API_BASE_URL, authRequest, request } from "./http.js";

export async function loginUser(email, password) {
  return request(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export async function getCurrentUser(token) {
  const data = await request(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.user;
}

export async function getInitialSetupStatus() {
  const data = await request(`${API_BASE_URL}/setup/status`);
  return data.available;
}

export async function createInitialAdmin(payload) {
  return request(`${API_BASE_URL}/setup/initial-admin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function checkApiHealth() {
  try {
    return await request(`${API_BASE_URL}/health`);
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

export { authRequest };
