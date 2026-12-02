import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { readEnvironment } from "./config/environment.js";
import { notFoundHandler, errorHandler } from "./shared/http/error-handler.js";

// Módulos
import healthRoutes from "./modules/health/health.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import setupRoutes from "./modules/setup/setup.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import rolesRoutes from "./modules/roles/roles.routes.js";
import exportsRoutes from "./modules/exports/exports.routes.js";

const env = readEnvironment();
const app = express();

// --- Segurança e transporte ---
app.use(helmet());
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

// --- Raiz informativa ---
app.get("/", (_req, res) =>
  res.json({
    name: "Plataforma de Gestão Industrial API",
    status: "online",
    version: "1.0.0",
  }),
);

// --- Rotas ---
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/setup", setupRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/admin/roles", rolesRoutes);
app.use("/api/exports", exportsRoutes);

// --- Tratamento de erros centralizado ---
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
