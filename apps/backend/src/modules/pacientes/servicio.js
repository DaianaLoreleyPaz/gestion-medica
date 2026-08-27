import { pacientesModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";

export const pacientesService = {
  listar: async (institucion_id, busqueda, page, limit) => {
    return pacientesModel.findAll(institucion_id, busqueda, page, limit);
  },

  obtener: async (id, institucion_id) => {
    const paciente = await pacientesModel.findById(id, institucion_id);
    if (!paciente) throw new AppError("Paciente no encontrado", 404);
    return paciente;
  },

  crear: async (data) => {
    const existe = await pacientesModel.findByDni(data.dni, data.institucion_id);
    if (existe) throw new AppError("El DNI ya existe en esta institución", 400);

    if (!data.apellido || !data.nombre || !data.dni) {
      throw new AppError("apellido, nombre y dni son obligatorios", 400);
    }

    return pacientesModel.create({
      apellido: data.apellido,
      nombre: data.nombre,
      dni: data.dni,
      telefono: data.telefono || null,
      fecha_nacimiento: data.fecha_nacimiento ? new Date(data.fecha_nacimiento) : null,
      direccion: data.direccion || null,
      email: data.email || null,
      observaciones: data.observaciones || null,
      institucion_id: data.institucion_id,
    });
  },

  actualizar: async (id, institucion_id, data) => {
    const paciente = await pacientesModel.findById(id, institucion_id);
    if (!paciente) throw new AppError("Paciente no encontrado", 404);

    if (data.dni && data.dni !== paciente.dni) {
      const existe = await pacientesModel.findByDni(data.dni, institucion_id);
      if (existe) throw new AppError("El DNI ya existe en esta institución", 400);
    }

    const updateData = {};
    for (const key of ["apellido", "nombre", "dni", "telefono", "direccion", "email", "observaciones"]) {
      if (data[key] !== undefined) updateData[key] = data[key];
    }
    if (data.fecha_nacimiento) updateData.fecha_nacimiento = new Date(data.fecha_nacimiento);

    return pacientesModel.update(id, updateData);
  },

  eliminar: async (id, institucion_id) => {
    const paciente = await pacientesModel.findById(id, institucion_id);
    if (!paciente) throw new AppError("Paciente no encontrado", 404);
    return pacientesModel.delete(id);
  },
};
