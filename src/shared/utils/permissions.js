export function can(user, module, action = "VIEW") {
  if (!user) return false;
  if (user.roles?.includes("ADMIN")) return true;
  return user.permissions?.includes(`${module}:${action}`) ?? false;
}
