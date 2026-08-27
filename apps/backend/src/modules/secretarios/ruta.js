import { Router } from "express";
import { secretariosController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/", authorize("ADMIN"), secretariosController.listar);
router.post("/", authorize("ADMIN"), secretariosController.crear);
router.patch("/:id/toggle-estado", authorize("ADMIN"), secretariosController.toggleEstado);

export default router;
