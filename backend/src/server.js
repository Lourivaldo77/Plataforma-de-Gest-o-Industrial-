import "dotenv/config";
import { assertRuntimeEnvironment } from "./config/environment.js";
import { logger } from "./infrastructure/logging/logger.js";
import app from "./app.js";
import syncDatabase from "./infrastructure/database/init-db.js";

const env = assertRuntimeEnvironment();
const PORT = env.port;

await syncDatabase();

app.listen(PORT, () => {
  logger.info(`Servidor iniciado em http://localhost:${PORT} [${env.nodeEnv}]`);
  console.log(`
    ===================================
       GESTÃO INDUSTRIAL API
    ===================================
       Servidor: http://localhost:${PORT}
       Ambiente: ${env.nodeEnv}
    ===================================
  `);
});
