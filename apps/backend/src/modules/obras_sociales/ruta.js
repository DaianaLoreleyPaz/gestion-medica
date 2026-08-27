import { Router } from "express";
import { obrasSocialesController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/", obrasSocialesController.listar);
router.get("/:id", obrasSocialesController.obtener);
router.post("/", authorize("ADMIN"), obrasSocialesController.crear);
router.put("/:id", authorize("ADMIN"), obrasSocialesController.actualizar);
router.delete("/:id", authorize("ADMIN"), obrasSocialesController.eliminar);

export default router;
