import { historiaClinicaModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";
import prisma from "../../config/db.js";

async function getEspecialistaId(usuario_id, institucion_id) {
  const esp = await prisma.especialistas.findFirst({
    where: { usuario_id, institucion_id },
    select: { id: true },
  });
  return esp?.id || null;
}

export const historiaClinicaService = {
  listar: async (paciente_id, user, page, limit) => {
    if (!paciente_id) throw new AppError("paciente_id es requerido", 400);

    if (user.rol === "ESPECIALISTA") {
      const espId = await getEspecialistaId(user.id, user.institucion_id);
      if (!espId) throw new AppError("Perfil de especialista no encontrado. Configurá tu perfil de especialista primero.", 400);
      return historiaClinicaModel.findByPacienteAndEspecialista(Number(paciente_id), espId, user.institucion_id, page, limit);
    }

    return historiaClinicaModel.findByPaciente(Number(paciente_id), user.institucion_id, page, limit);
  },

  obtener: async (id, institucion_id) => {
    const hc = await historiaClinicaModel.findById(id, institucion_id);
    if (!hc) throw new AppError("Historia clínica no encontrada", 404);
    return hc;
  },

  crear: async (data) => {
    const { paciente_id, tipo, descripcion, diagnostico, observaciones, tratamiento, archivos, usuario_id, institucion_id } = data;
    if (!paciente_id) throw new AppError("paciente_id es requerido", 400);

    const especialista_id = await getEspecialistaId(usuario_id, institucion_id);
    if (!especialista_id) throw new AppError("Perfil de especialista no encontrado. Completá tu registro primero.", 400);

    const hc = await historiaClinicaModel.create({
      paciente_id: Number(paciente_id),
      especialista_id,
      institucion_id,
      tipo: tipo || "consulta",
      diagnostico: diagnostico || descripcion || null,
      descripcion: descripcion || null,
      observaciones: observaciones || null,
      tratamiento: tratamiento || null,
    });

    if (archivos?.length > 0) {
      await historiaClinicaModel.createArchivos(
        archivos.map((a) => ({
          historia_clinica_id: hc.id,
          institucion_id,
          nombre_original: a.originalname,
          nombre_archivo: a.filename,
          tipo: a.mimetype,
          tamaño: a.size,
        }))
      );
    }

    return historiaClinicaModel.findById(hc.id, institucion_id);
  },

  actualizar: async (id, institucion_id, data) => {
    const hc = await historiaClinicaModel.findById(id, institucion_id);
    if (!hc) throw new AppError("Historia clínica no encontrada", 404);

    const updateData = {};
    for (const key of ["tipo", "diagnostico", "descripcion", "observaciones", "tratamiento"]) {
      if (data[key] !== undefined) updateData[key] = data[key];
    }
    return historiaClinicaModel.update(id, updateData);
  },

  adjuntarArchivo: async (historia_clinica_id, institucion_id, archivos) => {
    if (!archivos?.length) throw new AppError("Archivos requeridos", 400);

    const allowed = ["application/pdf", "image/jpeg", "image/png", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

    for (const archivo of archivos) {
      if (!allowed.includes(archivo.mimetype)) {
        throw new AppError(`Tipo de archivo no permitido: ${archivo.mimetype}. Usar PDF, JPG, PNG o DOCX`, 400);
      }
    }

    return historiaClinicaModel.createArchivos(
      archivos.map((a) => ({
        historia_clinica_id,
        institucion_id,
        nombre_original: a.originalname,
        nombre_archivo: a.filename,
        tipo: a.mimetype,
        tamaño: a.size,
      }))
    );
  },
};
