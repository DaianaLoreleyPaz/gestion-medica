import { Router } from "express";
import multer from "multer";
import path from "path";
import { institucionesController } from "./controlador.js";
import { authenticate, authorize } from "../../middleware/auth.js";

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `logo-${Date.now()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [".png", ".jpg", ".jpeg", ".svg", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
});

const router = Router();

router.get("/public/:id", institucionesController.publicInfo);

router.use(authenticate);

router.get("/", authorize("SUPER_ADMIN"), institucionesController.listarTodas);
router.post("/", authorize("SUPER_ADMIN"), institucionesController.crear);
router.get("/mi-institucion", institucionesController.miInstitucion);
router.put("/mi-institucion", authorize("ADMIN"), institucionesController.actualizar);
router.put("/:id", authorize("SUPER_ADMIN"), institucionesController.actualizar);
router.post("/:id/upload-logo", authorize("SUPER_ADMIN"), upload.single("logo"), institucionesController.subirLogo);
router.post("/upload-logo", authorize("ADMIN"), upload.single("logo"), institucionesController.subirLogo);

export default router;
