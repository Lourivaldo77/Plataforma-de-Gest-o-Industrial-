import { AuthProvider } from "./AuthContext.jsx";

export function AppProviders({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}

export { AuthProvider };
export { default as AuthContext } from "./auth-context.js";
