import { Router } from "express";
import { authController } from "./controlador.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.post("/login", authController.login);
router.get("/me", authenticate, authController.me);
router.post("/refresh", authenticate, authController.refreshToken);

export default router;
