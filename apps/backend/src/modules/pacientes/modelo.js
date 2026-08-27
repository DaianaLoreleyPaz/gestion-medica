import prisma from "../../config/db.js";

export const pacientesModel = {
  findAll: async (institucion_id, busqueda, page, limit) => {
    const where = { institucion_id };
    if (busqueda) {
      where.OR = [
        { apellido: { contains: busqueda } },
        { nombre: { contains: busqueda } },
        { dni: { contains: busqueda } },
      ];
    }

    const p = page ? Number(page) : null;
    const l = Number(limit) || 20;

    const queryOpts = {
      where,
      orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
    };

    if (p) {
      queryOpts.skip = (p - 1) * l;
      queryOpts.take = l;
    }

    const [data, total] = await Promise.all([
      prisma.pacientes.findMany(queryOpts),
      prisma.pacientes.count({ where }),
    ]);

    return { data, total, page: p || 1, limit: p ? l : total };
  },

  findById: async (id, institucion_id) => {
    return prisma.pacientes.findFirst({
      where: { id, institucion_id },
    });
  },

  findByDni: async (dni, institucion_id) => {
    return prisma.pacientes.findFirst({
      where: { dni, institucion_id },
    });
  },

  create: async (data) => {
    return prisma.pacientes.create({ data });
  },

  update: async (id, data) => {
    return prisma.pacientes.update({ where: { id }, data });
  },

  delete: async (id) => {
    return prisma.pacientes.update({
      where: { id },
      data: { estado: "inactivo" },
    });
  },
};
