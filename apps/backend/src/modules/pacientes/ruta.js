import { Router } from "express";
import { pacientesController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/", pacientesController.listar);
router.get("/:id", pacientesController.obtener);
router.post("/", authorize("ADMIN", "SECRETARIO"), pacientesController.crear);
router.put("/:id", authorize("ADMIN", "SECRETARIO"), pacientesController.actualizar);
router.delete("/:id", authorize("ADMIN"), pacientesController.eliminar);

export default router;
