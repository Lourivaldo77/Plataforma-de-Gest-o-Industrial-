import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

export default sequelize.define("ExportSetting", {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  key: { type: DataTypes.STRING(80), allowNull: false, unique: true },
  value: { type: DataTypes.JSON, allowNull: false },
}, { tableName: "export_settings", underscored: true });
