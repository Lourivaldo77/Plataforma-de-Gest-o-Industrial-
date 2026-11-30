import { Router } from "express";
import sequelize from "../../config/database.js";

const router = Router();

router.get("/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    return res.json({
      ok: true,
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({
      ok: false,
      status: "degraded",
      database: "disconnected",
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
