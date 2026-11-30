import { Router } from "express";
import { asyncHandler } from "../../shared/http/async-handler.js";
import { requireAuth, requireRole } from "../../shared/http/auth.middleware.js";
import {
  listRolesController,
  listPermissionsController,
  updateRolePermissionsController,
} from "./roles.controller.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/", asyncHandler(listRolesController));
router.get("/permissions", asyncHandler(listPermissionsController));
router.put("/:roleId/permissions", asyncHandler(updateRolePermissionsController));

export default router;
