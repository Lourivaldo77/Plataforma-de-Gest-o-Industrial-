import { AppError, UserInputError } from "../../core/errors/app-error.js";
import {
  createInitialAdmin,
  initialAdminSetupAvailable,
} from "../users/users.service.js";

export async function setupStatusController(req, res) {
  return res.json({ available: await initialAdminSetupAvailable() });
}

export async function initialAdminController(req, res) {
  try {
    const user = await createInitialAdmin(req.body || {});
    return res.status(201).json({
      success: true,
      message: "Administrador inicial criado. Inicie sessão para continuar.",
      user: { id: user.id, name: user.name, email: user.email, role: "ADMIN" },
    });
  } catch (error) {
    if (error instanceof UserInputError) {
      return res.status(400).json({ success: false, message: error.message });
    }
    if (error.message === "INITIAL_ADMIN_ALREADY_CONFIGURED") {
      return res.status(409).json({
        success: false,
        message: "A configuração inicial já foi concluída ou já existem utilizadores.",
      });
    }
    throw new AppError("Não foi possível concluir a configuração inicial.", 500);
  }
}
