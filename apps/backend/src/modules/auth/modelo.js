import prisma from "../../config/db.js";

export const authModel = {
  findUserByUsername: async (usuario, institucion_id) => {
    return prisma.usuarios.findFirst({
      where: { usuario, institucion_id },
      include: { rol: true },
    });
  },

  findUserById: async (id) => {
    return prisma.usuarios.findUnique({
      where: { id },
      include: { rol: true, institucion: true },
    });
  },

  findSuperAdmin: async (usuario) => {
    return prisma.usuarios.findFirst({
      where: {
        usuario,
        rol: { nombre: "SUPER_ADMIN" },
      },
      include: { rol: true },
    });
  },
};
