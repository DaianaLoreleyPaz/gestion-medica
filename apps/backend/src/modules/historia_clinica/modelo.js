import prisma from "../../config/db.js";

export const historiaClinicaModel = {
  findByPacienteAndEspecialista: async (paciente_id, especialista_id, institucion_id, page, limit) => {
    const where = { paciente_id, especialista_id, institucion_id };
    const p = page ? Number(page) : null;
    const l = Number(limit) || 20;

    const queryOpts = {
      where,
      include: {
        especialista: { select: { id: true, apellido: true, nombre: true } },
        archivos_medicos: { select: { id: true, nombre_original: true, nombre_archivo: true, tipo: true, created_at: true } },
      },
      orderBy: { created_at: "desc" },
    };

    if (p) {
      queryOpts.skip = (p - 1) * l;
      queryOpts.take = l;
    }

    const [data, total] = await Promise.all([
      prisma.historia_clinica.findMany(queryOpts),
      prisma.historia_clinica.count({ where }),
    ]);

    return { data, total, page: p || 1, limit: p ? l : total };
  },

  findByPaciente: async (paciente_id, institucion_id, page, limit) => {
    const where = { paciente_id, institucion_id };
    const p = page ? Number(page) : null;
    const l = Number(limit) || 20;

    const queryOpts = {
      where,
      include: {
        especialista: { select: { id: true, apellido: true, nombre: true } },
        archivos_medicos: { select: { id: true, nombre_original: true, nombre_archivo: true, tipo: true, created_at: true } },
      },
      orderBy: { created_at: "desc" },
    };

    if (p) {
      queryOpts.skip = (p - 1) * l;
      queryOpts.take = l;
    }

    const [data, total] = await Promise.all([
      prisma.historia_clinica.findMany(queryOpts),
      prisma.historia_clinica.count({ where }),
    ]);

    return { data, total, page: p || 1, limit: p ? l : total };
  },

  findById: async (id, institucion_id) => {
    return prisma.historia_clinica.findFirst({
      where: { id, institucion_id },
      include: {
        especialista: { select: { id: true, apellido: true, nombre: true } },
        archivos_medicos: true,
      },
    });
  },

  create: async (data) => {
    return prisma.historia_clinica.create({
      data,
      include: {
        especialista: { select: { id: true, apellido: true, nombre: true } },
      },
    });
  },

  update: async (id, data) => {
    return prisma.historia_clinica.update({ where: { id }, data });
  },

  createArchivo: async (data) => {
    return prisma.archivos_medicos.create({ data });
  },

  createArchivos: async (dataArray) => {
    return prisma.archivos_medicos.createMany({ data: dataArray });
  },
};
