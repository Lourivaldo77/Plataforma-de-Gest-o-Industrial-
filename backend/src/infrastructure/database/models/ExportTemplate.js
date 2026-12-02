import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

export default sequelize.define("ExportTemplate", {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, references: { model: "utilizadores", key: "id_utilizador" } },
  name: { type: DataTypes.STRING(120), allowNull: false },
  description: { type: DataTypes.STRING(500), allowNull: false, defaultValue: "" },
  module: { type: DataTypes.STRING(40), allowNull: false },
  selected_fields: { type: DataTypes.JSON, allowNull: false },
  filters: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
  format: { type: DataTypes.STRING(10), allowNull: false },
}, { tableName: "export_templates", underscored: true, indexes: [{ fields: ["user_id", "name"] }] });
