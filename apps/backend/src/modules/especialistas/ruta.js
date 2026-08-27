import { Router } from "express";
import { especialistasController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/mi-perfil", authorize("ESPECIALISTA"), especialistasController.miPerfil);
router.put("/mi-perfil", authorize("ESPECIALISTA"), especialistasController.actualizarMiPerfil);
router.put("/mi-perfil/limites", authorize("ESPECIALISTA"), especialistasController.actualizarLimites);
router.post("/registro", authorize("ESPECIALISTA"), especialistasController.registro);
router.get("/", authorize("ADMIN", "SECRETARIO"), especialistasController.listar);
router.get("/:id", authorize("ADMIN"), especialistasController.obtener);
router.post("/", authorize("ADMIN"), especialistasController.crear);
router.post("/invitar", authorize("ADMIN"), especialistasController.invitar);
router.put("/:id", authorize("ADMIN"), especialistasController.actualizar);
router.delete("/:id", authorize("ADMIN"), especialistasController.eliminar);

export default router;
