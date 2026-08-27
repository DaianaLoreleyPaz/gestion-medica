import prisma from "../../config/db.js";

export const secretarioEspecialistaModel = {
  findByEspecialista: async (especialista_id, institucion_id) => {
    return prisma.secretario_especialista.findMany({
      where: { especialista_id, institucion_id },
      include: { secretario_rel: { select: { id: true, usuario: true } } },
    });
  },

  findBySecretario: async (secretario_id, institucion_id) => {
    return prisma.secretario_especialista.findMany({
      where: { secretario_id, institucion_id },
      include: {
        especialista_rel: {
          select: { id: true, apellido: true, nombre: true },
        },
      },
    });
  },

  create: async (data) => {
    return prisma.secretario_especialista.create({ data });
  },

  delete: async (id) => {
    return prisma.secretario_especialista.delete({ where: { id } });
  },

  findById: async (id) => {
    return prisma.secretario_especialista.findUnique({ where: { id } });
  },
};
