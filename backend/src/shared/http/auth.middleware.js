import jwt from "jsonwebtoken";
import { readEnvironment } from "../../config/environment.js";
import { loadActiveIdentity } from "../../modules/users/users.service.js";
import { hasPermission } from "../../modules/roles/permission-policy.js";

export function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ success: false, message: "Acesso não autorizado: token de autenticação não fornecido." });
    }
    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return res.status(401).json({ success: false, message: "Formato de token inválido. O formato correto é: 'Bearer <token>'." });
    }
    const { jwtSecret } = readEnvironment();
    if (!jwtSecret || jwtSecret.length < 32) throw new Error("JWT_SECRET inválido.");
    const decoded = jwt.verify(parts[1], jwtSecret);
    if (!decoded.sub) throw new Error("Token sem identidade.");

    loadActiveIdentity(decoded.sub).then((identity) => {
      if (!identity) {
        return res.status(401).json({ success: false, message: "Sessão inválida ou conta desativada." });
      }
      req.auth = identity;
      req.user = identity;
      return next();
    }).catch(() => res.status(503).json({ success: false, message: "Não foi possível validar as permissões." }));
  } catch {
    return res.status(401).json({ success: false, message: "Sessão inválida ou expirada. Por favor, faça login novamente." });
  }
}

export function requirePermission(module, action) {
  return (req, res, next) => {
    if (!req.auth) return res.status(401).json({ success: false, message: "Autenticação necessária." });
    if (!hasPermission(req.auth, module, action)) {
      return res.status(403).json({ success: false, message: "Não tem permissão para esta operação." });
    }
    return next();
  };
}

export function requireRole(roleCode) {
  return (req, res, next) => {
    if (!req.auth) return res.status(401).json({ success: false, message: "Autenticação necessária." });
    if (!req.auth.roles.includes(roleCode)) {
      return res.status(403).json({ success: false, message: "Acesso reservado a administradores." });
    }
    return next();
  };
}
