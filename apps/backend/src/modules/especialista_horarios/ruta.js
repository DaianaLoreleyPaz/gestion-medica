import { Router } from "express";
import { horariosController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/disponibilidad", horariosController.slotsDisponibles);
router.get("/:especialista_id", horariosController.listar);
router.post("/", authorize("ESPECIALISTA", "ADMIN"), horariosController.crear);
router.put("/:id", authorize("ESPECIALISTA", "ADMIN"), horariosController.actualizar);
router.delete("/:id", authorize("ESPECIALISTA", "ADMIN"), horariosController.eliminar);

export default router;
