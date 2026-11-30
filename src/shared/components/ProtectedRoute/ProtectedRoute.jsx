import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import { can } from "../../utils/permissions.js";

export default function ProtectedRoute({ module, action = "VIEW", role, children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p role="status" style={{ padding: 24 }}>A validar sessão…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && !user.roles?.includes(role)) return <Navigate to="/403" replace />;
  if (module && !can(user, module, action)) return <Navigate to="/403" replace />;
  return children || <Outlet />;
}
