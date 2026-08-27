import { Router } from "express";
import { especialidadesController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/", especialidadesController.listar);
router.get("/:id", especialidadesController.obtener);
router.post("/", authorize("ADMIN"), especialidadesController.crear);
router.put("/:id", authorize("ADMIN"), especialidadesController.actualizar);
router.delete("/:id", authorize("ADMIN"), especialidadesController.eliminar);

export default router;
