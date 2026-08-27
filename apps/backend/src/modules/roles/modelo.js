import prisma from "../../config/db.js";

export const rolesModel = {
  findAll: async () => {
    return prisma.roles.findMany({ orderBy: { nombre: "asc" } });
  },
};
