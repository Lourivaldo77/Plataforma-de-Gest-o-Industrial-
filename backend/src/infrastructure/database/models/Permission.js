import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

const Permission = sequelize.define("Permission", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  module: { type: DataTypes.STRING(50), allowNull: false },
  action: { type: DataTypes.ENUM("VIEW", "CREATE", "UPDATE", "DELETE", "EXECUTE", "MANAGE"), allowNull: false },
  description: { type: DataTypes.STRING(160), allowNull: false },
}, {
  tableName: "permissions",
  timestamps: false,
  underscored: true,
  indexes: [{ unique: true, fields: ["module", "action"] }],
});

export default Permission;
