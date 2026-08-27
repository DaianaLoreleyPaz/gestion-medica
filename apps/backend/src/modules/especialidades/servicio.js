import { especialidadesModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";

export const especialidadesService = {
  listar: async () => {
    return especialidadesModel.findAll();
  },

  obtener: async (id) => {
    const esp = await especialidadesModel.findById(id);
    if (!esp) throw new AppError("Especialidad no encontrada", 404);
    return esp;
  },

  crear: async ({ nombre }) => {
    if (!nombre) throw new AppError("El nombre es obligatorio", 400);
    const existe = await especialidadesModel.findByNombre(nombre);
    if (existe) throw new AppError("La especialidad ya existe", 400);
    return especialidadesModel.create({ nombre });
  },

  actualizar: async (id, { nombre, estado }) => {
    const esp = await especialidadesModel.findById(id);
    if (!esp) throw new AppError("Especialidad no encontrada", 404);
    if (nombre && nombre !== esp.nombre) {
      const existe = await especialidadesModel.findByNombre(nombre);
      if (existe) throw new AppError("La especialidad ya existe", 400);
    }
    return especialidadesModel.update(id, { ...(nombre && { nombre }), ...(estado && { estado }) });
  },

  eliminar: async (id) => {
    const esp = await especialidadesModel.findById(id);
    if (!esp) throw new AppError("Especialidad no encontrada", 404);
    return especialidadesModel.delete(id);
  },
};
