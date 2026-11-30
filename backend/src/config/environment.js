import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendEnv = path.resolve(__dirname, "../../.env");
if (fs.existsSync(backendEnv)) {
  dotenv.config({ path: backendEnv });
} else {
  dotenv.config();
}

/**
 * Lê e devolve as variáveis de ambiente tipadas.
 * Sem lançar erros — adequado para uso em qualquer ponto do código.
 */
export function readEnvironment() {
  return {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number(process.env.PORT || 3000),
    jwtSecret: process.env.JWT_SECRET || "",
    frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
    database: {
      name: process.env.DB_NAME || "plataforma_gestao_industrial",
      username: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
    },
  };
}

/**
 * Valida as variáveis obrigatórias ao arranque.
 * Lança erro imediatamente se alguma estiver em falta, impedindo o servidor de iniciar.
 */
export function assertRuntimeEnvironment() {
  const env = readEnvironment();
  const errors = [];

  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    errors.push("JWT_SECRET deve ter pelo menos 32 caracteres.");
  }

  if (errors.length > 0) {
    throw new Error(`Configuração inválida:\n${errors.map((e) => `  • ${e}`).join("\n")}`);
  }

  return env;
}
