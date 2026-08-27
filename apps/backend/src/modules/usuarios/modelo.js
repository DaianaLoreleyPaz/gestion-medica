import prisma from "../../config/db.js";

export const usuariosModel = {
  findAll: async (institucion_id, filtros = {}) => {
    const where = { institucion_id };
    if (filtros.rol) {
      const rolRec = await prisma.roles.findFirst({ where: { nombre: filtros.rol } });
      if (rolRec) where.rol_id = rolRec.id;
    }
    if (filtros.estado) where.estado = filtros.estado;
    return prisma.usuarios.findMany({
      where,
      include: { rol: true },
      orderBy: { id: "asc" },
    });
  },

  findById: async (id, institucion_id) => {
    return prisma.usuarios.findFirst({
      where: { id, institucion_id },
      include: { rol: true },
    });
  },

  findByUsername: async (usuario, institucion_id) => {
    return prisma.usuarios.findFirst({
      where: { usuario, institucion_id },
    });
  },

  create: async (data) => {
    return prisma.usuarios.create({ data });
  },

  update: async (id, institucion_id, data) => {
    return prisma.usuarios.update({
      where: { id },
      data,
    });
  },

  delete: async (id) => {
    return prisma.usuarios.update({
      where: { id },
      data: { estado: "inactivo" },
    });
  },
};
