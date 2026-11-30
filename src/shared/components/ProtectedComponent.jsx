import usePermissions from "../hooks/usePermissions.js";

export default function ProtectedComponent({ module, action = "VIEW", children, fallback = null }) {
  const { hasPermission } = usePermissions();
  return hasPermission(module, action) ? children : fallback;
}
