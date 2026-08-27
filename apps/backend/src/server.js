import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./modules/auth/ruta.js";
import usuariosRoutes from "./modules/usuarios/ruta.js";
import pacientesRoutes from "./modules/pacientes/ruta.js";
import obrasSocialesRoutes from "./modules/obras_sociales/ruta.js";
import especialidadesRoutes from "./modules/especialidades/ruta.js";
import especialistasRoutes from "./modules/especialistas/ruta.js";
import rolesRoutes from "./modules/roles/ruta.js";
import turnosRoutes from "./modules/turnos/ruta.js";
import historiaClinicaRoutes from "./modules/historia_clinica/ruta.js";
import secretarioEspecialistaRoutes from "./modules/secretario_especialista/ruta.js";
import institucionesRoutes from "./modules/instituciones/ruta.js";
import secretariosRoutes from "./modules/secretarios/ruta.js";
import horariosRoutes from "./modules/especialista_horarios/ruta.js";
import whatsappRoutes from "./modules/whatsapp/ruta.js";
import publicoRoutes from "./modules/publico/ruta.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors({ origin: env.corsOrigin.split(","), credentials: true }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "API funcionando" });
});

app.use("/api/auth", authRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/pacientes", pacientesRoutes);
app.use("/api/obras-sociales", obrasSocialesRoutes);
app.use("/api/especialidades", especialidadesRoutes);
app.use("/api/especialistas", especialistasRoutes);
app.use("/api/roles", rolesRoutes);
app.use("/api/turnos", turnosRoutes);
app.use("/api/historia-clinica", historiaClinicaRoutes);
app.use("/api/secretario-especialista", secretarioEspecialistaRoutes);
app.use("/api/instituciones", institucionesRoutes);
app.use("/api/secretarios", secretariosRoutes);
app.use("/api/especialista-horarios", horariosRoutes);
app.use("/api/whatsapp", whatsappRoutes);
app.use("/api/public", publicoRoutes);
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Frontend desplegado aparte (turnerosports.io), no se sirve desde acá

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Servidor corriendo en puerto ${env.port}`);
});
