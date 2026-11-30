/**
 * Cliente HTTP base.
 * Centraliza o tratamento de respostas e headers de autenticação.
 */

export const API_BASE_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api`;

export function getAuthHeaders(token) {
  const resolvedToken =
    token ??
    (() => {
      try {
        return JSON.parse(localStorage.getItem("authSession") || "null")?.token ?? "";
      } catch {
        return "";
      }
    })();

  return {
    "Content-Type": "application/json",
    ...(resolvedToken ? { Authorization: `Bearer ${resolvedToken}` } : {}),
  };
}

/**
 * Faz uma chamada HTTP e lança um erro legível se a resposta não for ok.
 */
export async function request(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Erro HTTP ${response.status}`);
  }
  return data;
}

/**
 * Faz uma chamada HTTP autenticada.
 */
export async function authRequest(path, options = {}) {
  return request(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...getAuthHeaders(), ...(options.headers || {}) },
  });
}
