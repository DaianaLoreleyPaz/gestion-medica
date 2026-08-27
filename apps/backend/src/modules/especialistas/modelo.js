import prisma from "../../config/db.js";

export const especialistasModel = {
  findAll: async (institucion_id) => {
    return prisma.especialistas.findMany({
      where: { institucion_id },
      include: {
        especialista_especialidad: {
          include: { especialidad: true },
        },
        especialista_obras_sociales: {
          include: { obra_social: true },
        },
      },
      orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
    });
  },

  findById: async (id, institucion_id) => {
    return prisma.especialistas.findFirst({
      where: { id, institucion_id },
      include: {
        especialista_especialidad: {
          include: { especialidad: true },
        },
        especialista_obras_sociales: {
          include: { obra_social: true },
        },
      },
    });
  },

  findByUsuario: async (usuario_id, institucion_id) => {
    return prisma.especialistas.findFirst({
      where: { usuario_id, institucion_id },
      include: {
        especialista_especialidad: { include: { especialidad: true } },
        especialista_obras_sociales: { include: { obra_social: true } },
        especialidad_precios: { include: { obra_social: true, especialidad: true } },
      },
    });
  },

  findByMatricula: async (matricula, institucion_id) => {
    return prisma.especialistas.findFirst({
      where: { matricula, institucion_id },
    });
  },

  findByInvitationToken: async (token) => {
    return prisma.especialistas.findFirst({
      where: { invitation_token: token },
      include: { institucion: true },
    });
  },

  findByEmail: async (email, institucion_id) => {
    return prisma.especialistas.findFirst({
      where: { email, institucion_id },
    });
  },

  create: async (data) => {
    return prisma.especialistas.create({ data });
  },

  update: async (id, data) => {
    return prisma.especialistas.update({ where: { id }, data });
  },

  delete: async (id) => {
    return prisma.especialistas.update({
      where: { id },
      data: { estado: "inactivo" },
    });
  },

  setEspecialidades: async (especialista_id, especialidad_ids) => {
    await prisma.especialista_especialidad.deleteMany({
      where: { especialista_id },
    });
    if (especialidad_ids.length > 0) {
      await prisma.especialista_especialidad.createMany({
        data: especialidad_ids.map((especialidad_id) => ({
          especialista_id,
          especialidad_id,
        })),
      });
    }
  },

  setObrasSociales: async (especialista_id, obras) => {
    await prisma.especialista_obras_sociales.deleteMany({
      where: { especialista_id },
    });
    if (obras.length > 0) {
      await prisma.especialista_obras_sociales.createMany({
        data: obras.map((o) => ({
          especialista_id,
          obra_social_id: o.obra_social_id,
          plus_consulta: o.plus_consulta || 0,
        })),
      });
    }
  },
};
