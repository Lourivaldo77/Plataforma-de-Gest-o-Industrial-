import "dotenv/config";
import sequelize from "../config/database.js";
import { Role, User } from "../infrastructure/database/models/index.js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Uso: npm --prefix backend run rbac:promote -- utilizador@empresa.ao");
  process.exitCode = 1;
} else {
  try {
    await sequelize.authenticate();
    const user = await User.findOne({ where: { email } });
    const adminRole = await Role.findOne({ where: { code: "ADMIN", is_active: true } });
    if (!user || !adminRole) {
      throw new Error("Conta ou função ADMIN não encontrada. Inicie a API uma vez e confirme o email.");
    }
    await user.addRole(adminRole);
    console.log(`Função ADMIN atribuída à conta ${user.email}.`);
  } catch (error) {
    console.error("Não foi possível promover a conta:", error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}
