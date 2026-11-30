import { Router } from "express";
import { asyncHandler } from "../../shared/http/async-handler.js";
import { setupStatusController, initialAdminController } from "./setup.controller.js";

const router = Router();

router.get("/status", asyncHandler(setupStatusController));
router.post("/initial-admin", asyncHandler(initialAdminController));

export default router;
