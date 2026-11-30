import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true, field: "id_utilizador" },
    name: { type: DataTypes.STRING(100), allowNull: false, field: "nome" },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      field: "email",
      validate: { isEmail: true },
    },
    password_hash: { type: DataTypes.STRING(255), allowNull: false, field: "senha" },
    profile_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: "perfil_id" },
    role: {
      type: DataTypes.STRING(30),
      defaultValue: "operador",
      allowNull: false,
    },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: "utilizadores", timestamps: false, underscored: true },
);

export default User;
