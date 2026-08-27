import prisma from "../../config/db.js";

export const institucionesModel = {
  findAll: async () => prisma.instituciones.findMany({ orderBy: { nombre: "asc" } }),

  findById: async (id) => prisma.instituciones.findUnique({ where: { id } }),

  create: async (data) => prisma.instituciones.create({ data }),

  update: async (id, data) => prisma.instituciones.update({ where: { id }, data }),
};
