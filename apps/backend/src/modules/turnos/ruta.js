import { Router } from "express";
import { turnosController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();

router.get("/pantalla", turnosController.pantalla);

router.use(authenticate);

router.get("/disponibilidad", turnosController.disponibilidad);
router.get("/mis-ingresos", authorize("ESPECIALISTA"), turnosController.misIngresos);
router.get("/", turnosController.listar);
router.get("/:id", turnosController.obtener);
router.post("/", authorize("ADMIN", "SECRETARIO"), turnosController.crear);
router.put("/:id", authorize("ADMIN", "SECRETARIO", "ESPECIALISTA"), turnosController.actualizar);
router.patch("/:id/cancelar", authorize("ADMIN", "SECRETARIO"), turnosController.cancelar);
router.post("/llamar-siguiente/:especialista_id", authorize("ESPECIALISTA"), turnosController.llamarSiguiente);
router.post("/llamar-anterior/:especialista_id", authorize("ESPECIALISTA"), turnosController.llamarAnterior);
router.patch("/:id/llamar-paciente", authorize("ESPECIALISTA"), turnosController.llamarPaciente);

export default router;
