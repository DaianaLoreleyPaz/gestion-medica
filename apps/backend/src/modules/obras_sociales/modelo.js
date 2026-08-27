import prisma from "../../config/db.js";

export const obrasSocialesModel = {
  findAll: async () => {
    return prisma.obras_sociales.findMany({ orderBy: { nombre: "asc" } });
  },

  findById: async (id) => {
    return prisma.obras_sociales.findUnique({ where: { id } });
  },

  findByNombre: async (nombre) => {
    return prisma.obras_sociales.findUnique({ where: { nombre } });
  },

  create: async (data) => {
    return prisma.obras_sociales.create({ data });
  },

  update: async (id, data) => {
    return prisma.obras_sociales.update({ where: { id }, data });
  },

  delete: async (id) => {
    return prisma.obras_sociales.update({
      where: { id },
      data: { estado: "suspendida" },
    });
  },
};
