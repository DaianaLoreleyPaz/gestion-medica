import { Router } from "express";
import { usuariosController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/", authorize("SUPER_ADMIN", "ADMIN", "ESPECIALISTA", "SECRETARIO"), usuariosController.listar);
router.get("/mi-perfil", usuariosController.miPerfil);
router.put("/mi-perfil", usuariosController.actualizarMiPerfil);
router.put("/cambiar-password", usuariosController.cambiarPassword);
router.get("/:id", authorize("SUPER_ADMIN", "ADMIN"), usuariosController.obtener);
router.post("/", authorize("SUPER_ADMIN", "ADMIN"), usuariosController.crear);
router.put("/:id", authorize("SUPER_ADMIN", "ADMIN"), usuariosController.actualizar);
router.delete("/:id", authorize("SUPER_ADMIN", "ADMIN"), usuariosController.eliminar);

export default router;
