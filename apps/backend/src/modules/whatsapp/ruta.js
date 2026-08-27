import { Router } from "express";
import { whatsappController } from "./controlador.js";
import { validateApiKey } from "./middleware.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const router = Router();

// Public routes - Meta webhook (no auth)
router.get("/webhook", whatsappController.verificarWebhook);
router.post("/webhook", whatsappController.recibirMensaje);

// n8n routes - authenticated by API Key
router.post("/n8n/buscar-paciente", validateApiKey, whatsappController.buscarPaciente);
router.post("/n8n/crear-paciente", validateApiKey, whatsappController.crearPaciente);
router.get("/n8n/especialidades", validateApiKey, whatsappController.listarEspecialidades);
router.get("/n8n/especialistas", validateApiKey, whatsappController.listarEspecialistas);
router.get("/n8n/disponibilidad", validateApiKey, whatsappController.disponibilidad);
router.post("/n8n/crear-turno", validateApiKey, whatsappController.crearTurno);

// Frontend routes - authenticated by JWT
router.use(authenticate);
router.get("/config", authorize("ADMIN"), whatsappController.getConfig);
router.put("/config", authorize("ADMIN"), whatsappController.saveConfig);

export default router;
