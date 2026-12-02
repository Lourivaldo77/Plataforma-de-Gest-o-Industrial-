import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

export default sequelize.define("ExportLog", {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  export_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  action: { type: DataTypes.STRING(50), allowNull: false },
  module: { type: DataTypes.STRING(40), allowNull: true },
  ip_address: { type: DataTypes.STRING(45), allowNull: true },
  user_agent: { type: DataTypes.STRING(500), allowNull: true },
}, { tableName: "export_logs", underscored: true, updatedAt: false, indexes: [{ fields: ["user_id", "created_at"] }, { fields: ["export_id"] }] });
