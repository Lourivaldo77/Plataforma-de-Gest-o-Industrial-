import { Router } from "express";
import {
  createUserController,
  getUserController,
  listUsersController,
  updateUserController,
  updateUserStatusController,
} from "./users.controller.js";
import { asyncHandler } from "../../shared/http/async-handler.js";
import { requireAuth, requireRole } from "../../shared/http/auth.middleware.js";

const router = Router();
router.use(requireAuth, requireRole("ADMIN"));
router.get("/", asyncHandler(listUsersController));
router.get("/:id", asyncHandler(getUserController));
router.post("/", asyncHandler(createUserController));
router.put("/:id", asyncHandler(updateUserController));
router.patch("/:id/status", asyncHandler(updateUserStatusController));

export default router;
