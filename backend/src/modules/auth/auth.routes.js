import { Router } from "express";
import { currentUserController, loginController } from "./auth.controller.js";
import { asyncHandler } from "../../shared/http/async-handler.js";
import { requireAuth } from "../../shared/http/auth.middleware.js";

const router = Router();

router.post("/login", asyncHandler(loginController));
router.get("/me", requireAuth, currentUserController);

export default router;
