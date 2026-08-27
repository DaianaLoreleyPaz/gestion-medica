import { institucionesModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";

const PUBLIC_FIELDS = ["nombre", "razon_social", "cuit", "telefono", "email", "direccion", "logo"];

export const institucionesService = {
  listarTodas: async () => {
    return institucionesModel.findAll();
  },

  obtener: async (id) => {
    const inst = await institucionesModel.findById(id);
    if (!inst) throw new AppError("Institución no encontrada", 404);
    return inst;
  },

  crear: async (data) => {
    const allowed = {};
    for (const key of PUBLIC_FIELDS) {
      if (data[key] !== undefined) allowed[key] = data[key];
    }
    if (!allowed.nombre) throw new AppError("El nombre es requerido", 400);
    return institucionesModel.create(allowed);
  },

  actualizar: async (id, data) => {
    const allowed = {};
    for (const key of PUBLIC_FIELDS) {
      if (data[key] !== undefined) allowed[key] = data[key];
    }
    return institucionesModel.update(id, allowed);
  },
};
