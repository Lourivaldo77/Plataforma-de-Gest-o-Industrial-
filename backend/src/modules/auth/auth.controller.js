import { authenticateUser } from "../users/users.service.js";

export async function loginController(req, res) {
  const { email, password } = req.body || {};
  const result = await authenticateUser(email, password);
  return res.json({
    success: true,
    message: "Login realizado com sucesso.",
    token: result.token,
    user: result.user,
  });
}

export function currentUserController(req, res) {
  return res.json({ success: true, user: req.auth });
}
