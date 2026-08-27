import prisma from "../../config/db.js";

export const horariosModel = {
  findByEspecialista: async (especialista_id, institucion_id) => {
    return prisma.especialista_horarios.findMany({
      where: { especialista_id, institucion_id },
      include: { especialidad: true },
      orderBy: [{ dia_semana: "asc" }, { hora_inicio: "asc" }],
    });
  },

  create: async (data) => {
    return prisma.especialista_horarios.create({ data });
  },

  update: async (id, data) => {
    return prisma.especialista_horarios.update({ where: { id }, data });
  },

  delete: async (id) => {
    return prisma.especialista_horarios.delete({ where: { id } });
  },

  findConflicting: async (especialista_id, dia_semana, hora_inicio, excludeId) => {
    const where = { especialista_id, dia_semana, hora_inicio };
    if (excludeId) where.id = { not: excludeId };
    return prisma.especialista_horarios.findFirst({ where });
  },
};
