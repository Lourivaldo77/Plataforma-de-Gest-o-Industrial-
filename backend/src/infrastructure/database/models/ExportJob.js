import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

export default sequelize.define("ExportJob", {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "utilizadores", key: "id_utilizador" } },
  module: { type: DataTypes.STRING(40), allowNull: false },
  export_name: { type: DataTypes.STRING(150), allowNull: false },
  format: { type: DataTypes.STRING(10), allowNull: false },
  filters: { type: DataTypes.JSON, allowNull: false },
  selected_fields: { type: DataTypes.JSON, allowNull: false },
  total_records: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
  file_path: { type: DataTypes.STRING(500), allowNull: true },
  file_size: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  status: { type: DataTypes.ENUM("QUEUED", "PROCESSING", "COMPLETED", "FAILED", "EXPIRED"), allowNull: false, defaultValue: "QUEUED" },
  error_message: { type: DataTypes.STRING(500), allowNull: true },
  completed_at: { type: DataTypes.DATE, allowNull: true },
  expires_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: "export_jobs", underscored: true, indexes: [{ fields: ["user_id", "created_at"] }, { fields: ["status", "expires_at"] }] });
