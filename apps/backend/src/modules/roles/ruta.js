import { Router } from "express";
import { rolesController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();
router.use(authenticate);
router.get("/", authorize("ADMIN"), rolesController.listar);

export default router;
