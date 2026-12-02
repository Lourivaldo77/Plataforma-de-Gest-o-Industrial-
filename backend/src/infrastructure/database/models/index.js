import User from "./User.js";
import Role from "./Role.js";
import Permission from "./Permission.js";
import SetupState from "./SetupState.js";
import ExportJob from "./ExportJob.js";
import ExportTemplate from "./ExportTemplate.js";
import ExportLog from "./ExportLog.js";
import ExportSetting from "./ExportSetting.js";

User.belongsToMany(Role, { through: "user_roles", as: "roles", foreignKey: "user_id", otherKey: "role_id" });
Role.belongsToMany(User, { through: "user_roles", as: "users", foreignKey: "role_id", otherKey: "user_id" });
Role.belongsToMany(Permission, { through: "role_permissions", as: "permissions", foreignKey: "role_id", otherKey: "permission_id" });
Permission.belongsToMany(Role, { through: "role_permissions", as: "roles", foreignKey: "permission_id", otherKey: "role_id" });

export { User, Role, Permission, SetupState };
export { ExportJob, ExportTemplate, ExportLog, ExportSetting };
