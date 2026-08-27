import { Router } from "express";
import multer from "multer";
import path from "path";
import { historiaClinicaController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});
const upload = multer({ storage });

const router = Router();
router.use(authenticate);

router.get("/", authorize("ADMIN", "ESPECIALISTA"), historiaClinicaController.listar);
router.get("/:id", authorize("ADMIN", "ESPECIALISTA"), historiaClinicaController.obtener);
router.post("/", authorize("ADMIN", "ESPECIALISTA"), upload.array("archivos", 10), historiaClinicaController.crear);
router.put("/:id", authorize("ADMIN", "ESPECIALISTA"), historiaClinicaController.actualizar);
router.post("/:id/archivos", authorize("ADMIN", "ESPECIALISTA"), upload.array("archivos", 10), historiaClinicaController.adjuntarArchivo);

export default router;
