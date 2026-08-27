import { obrasSocialesModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";

export const obrasSocialesService = {
  listar: async () => {
    return obrasSocialesModel.findAll();
  },

  obtener: async (id) => {
    const os = await obrasSocialesModel.findById(id);
    if (!os) throw new AppError("Obra social no encontrada", 404);
    return os;
  },

  crear: async ({ nombre }) => {
    if (!nombre) throw new AppError("El nombre es obligatorio", 400);
    const existe = await obrasSocialesModel.findByNombre(nombre);
    if (existe) throw new AppError("La obra social ya existe", 400);
    return obrasSocialesModel.create({ nombre });
  },

  actualizar: async (id, { nombre, estado }) => {
    const os = await obrasSocialesModel.findById(id);
    if (!os) throw new AppError("Obra social no encontrada", 404);
    if (nombre && nombre !== os.nombre) {
      const existe = await obrasSocialesModel.findByNombre(nombre);
      if (existe) throw new AppError("La obra social ya existe", 400);
    }
    return obrasSocialesModel.update(id, { ...(nombre && { nombre }), ...(estado && { estado }) });
  },

  eliminar: async (id) => {
    const os = await obrasSocialesModel.findById(id);
    if (!os) throw new AppError("Obra social no encontrada", 404);
    return obrasSocialesModel.delete(id);
  },
};
