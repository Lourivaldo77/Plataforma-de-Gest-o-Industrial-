import { Sequelize } from "sequelize";
import { readEnvironment } from "./environment.js";

const env = readEnvironment();

const sequelize = new Sequelize(
  env.database.name,
  env.database.username,
  env.database.password,
  {
    host: env.database.host,
    port: env.database.port,
    dialect: "mysql",
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
    },
  },
);

export default sequelize;
