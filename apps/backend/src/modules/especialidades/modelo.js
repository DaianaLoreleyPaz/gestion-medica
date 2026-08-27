import prisma from "../../config/db.js";

export const especialidadesModel = {
  findAll: async () => {
    return prisma.especialidades.findMany({ orderBy: { nombre: "asc" } });
  },

  findById: async (id) => {
    return prisma.especialidades.findUnique({ where: { id } });
  },

  findByNombre: async (nombre) => {
    return prisma.especialidades.findUnique({ where: { nombre } });
  },

  create: async (data) => {
    return prisma.especialidades.create({ data });
  },

  update: async (id, data) => {
    return prisma.especialidades.update({ where: { id }, data });
  },

  delete: async (id) => {
    return prisma.especialidades.update({
      where: { id },
      data: { estado: "inactiva" },
    });
  },
};
