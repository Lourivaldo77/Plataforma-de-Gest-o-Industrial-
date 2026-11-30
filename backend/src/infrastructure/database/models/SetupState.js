import { DataTypes } from "sequelize";
import sequelize from "../../../config/database.js";

const SetupState = sequelize.define("SetupState", {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  initial_admin_created: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: "setup_state", timestamps: false, underscored: true });

export default SetupState;
