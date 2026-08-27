import { Router } from "express";
import { secretarioEspecialistaController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/mis-especialistas", authorize("SECRETARIO"), secretarioEspecialistaController.misEspecialistas);
router.get("/mis-secretarios", authorize("ESPECIALISTA"), secretarioEspecialistaController.misSecretarios);
router.get("/:especialista_id/secretarios", authorize("ESPECIALISTA"), secretarioEspecialistaController.misSecretarios);
router.post("/", authorize("ADMIN", "ESPECIALISTA"), secretarioEspecialistaController.crear);
router.patch("/toggle-estado", authorize("ADMIN"), secretarioEspecialistaController.toggleEstado);
router.put("/:especialista_id/precios", authorize("SECRETARIO"), secretarioEspecialistaController.actualizarPrecios);

export default router;
