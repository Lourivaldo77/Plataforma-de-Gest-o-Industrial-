import { useContext } from "react";
import AuthContext from "../../app/providers/auth-context.js";

export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth tem de ser usado dentro de AuthProvider.");
  return context;
}
