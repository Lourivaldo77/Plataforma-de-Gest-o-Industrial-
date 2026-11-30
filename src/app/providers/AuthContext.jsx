import { useCallback, useEffect, useMemo, useState } from "react";
import { getCurrentUser, loginUser } from "../../shared/services/auth.service.js";
import AuthContext from "./auth-context.js";

function readStoredSession() {
  try {
    const session = JSON.parse(localStorage.getItem("authSession") || "null");
    return session?.token && session?.isAuthenticated ? session : null;
  } catch {
    localStorage.removeItem("authSession");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredSession);
  const [isLoading, setIsLoading] = useState(Boolean(readStoredSession()?.token));
  const token = user?.token;

  useEffect(() => {
    if (!token) return undefined;

    let active = true;
    getCurrentUser(token)
      .then((currentUser) => {
        if (!active) return;
        const refreshed = { ...readStoredSession(), ...currentUser, token, isAuthenticated: true };
        localStorage.setItem("authSession", JSON.stringify(refreshed));
        setUser(refreshed);
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem("authSession");
        setUser(null);
      })
      .finally(() => { if (active) setIsLoading(false); });

    return () => { active = false; };
  }, [token]);

  const login = useCallback(async (email, password) => {
    const result = await loginUser(email, password);
    const session = {
      ...result.user,
      token: result.token,
      isAuthenticated: true,
      lastLogin: new Date().toISOString(),
    };
    localStorage.setItem("authSession", JSON.stringify(session));
    setUser(session);
    return session;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("authSession");
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, login, logout }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
