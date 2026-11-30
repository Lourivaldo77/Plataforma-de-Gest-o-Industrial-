import { AppError } from "../../core/errors/app-error.js";
import { logError } from "../../infrastructure/logging/logger.js";

export function notFoundHandler(req, res) {
  return res.status(404).json({ success: false, message: "Rota não encontrada." });
}

export function errorHandler(error, req, res, _next) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ success: false, message: error.message });
  }
  if (error?.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({ success: false, message: "Já existe uma conta com este email." });
  }
  logError("Erro na API:", error);
  return res.status(500).json({ success: false, message: "Erro interno no servidor." });
}
