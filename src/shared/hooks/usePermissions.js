import { useCallback } from "react";
import useAuth from "./useAuth.js";
import { can } from "../utils/permissions.js";

export default function usePermissions() {
  const { user } = useAuth();
  const hasPermission = useCallback((module, action = "VIEW") => can(user, module, action), [user]);
  return { hasPermission, permissions: user?.permissions || [], roles: user?.roles || [] };
}
