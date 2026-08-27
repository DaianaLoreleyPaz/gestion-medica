import prisma from "../../config/db.js";

export const turnosModel = {
  findAll: async (institucion_id, filtros = {}) => {
    const where = { institucion_id };
    if (filtros.especialista_id) where.especialista_id = Number(filtros.especialista_id);
    if (filtros.especialista_ids) where.especialista_id = { in: filtros.especialista_ids.map(Number) };
    if (filtros.paciente_id) where.paciente_id = Number(filtros.paciente_id);
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.origen) where.origen = filtros.origen;
    if (filtros.especialidad_id) where.especialidad_id = Number(filtros.especialidad_id);
    if (filtros.especialidad_ids) where.especialidad_id = { in: filtros.especialidad_ids.map(Number) };
    if (filtros.fecha) {
      const start = new Date(`${filtros.fecha}T00:00:00`);
      const end = new Date(`${filtros.fecha}T23:59:59`);
      where.fecha_hora = { gte: start, lte: end };
    }
    if (filtros.desde || filtros.hasta) {
      const range = {};
      if (filtros.desde) {
        const d = filtros.desde.split("T")[0].split("-").map(Number);
        range.gte = new Date(d[0], d[1] - 1, d[2], 0, 0, 0);
      }
      if (filtros.hasta) {
        const h = filtros.hasta.split("T")[0].split("-").map(Number);
        range.lte = new Date(h[0], h[1] - 1, h[2], 23, 59, 59);
      }
      where.fecha_hora = range;
    }

    const page = filtros.page ? Number(filtros.page) : null;
    const limit = Number(filtros.limit) || 20;

    const queryOpts = {
      where,
      include: {
        paciente: { select: { id: true, apellido: true, nombre: true, dni: true } },
        especialista: {
          select: {
            id: true, apellido: true, nombre: true, matricula: true,
            especialista_especialidad: { select: { especialidad: { select: { id: true, nombre: true } } }, take: 1 },
          },
        },
        especialidad: { select: { id: true, nombre: true } },
        obra_social: { select: { id: true, nombre: true } },
      },
      orderBy: { fecha_hora: "asc" },
    };

    if (page) {
      queryOpts.skip = (page - 1) * limit;
      queryOpts.take = limit;
    }

    const [data, total] = await Promise.all([
      prisma.turnos.findMany(queryOpts),
      prisma.turnos.count({ where }),
    ]);

    return { data, total, page: page || 1, limit: page ? limit : total };
  },

  findById: async (id, institucion_id) => {
    return prisma.turnos.findFirst({
      where: { id, institucion_id },
      include: {
        paciente: { select: { id: true, apellido: true, nombre: true, dni: true } },
        especialista: {
          select: { id: true, apellido: true, nombre: true, matricula: true },
        },
        obra_social: { select: { id: true, nombre: true } },
      },
    });
  },

  findConflicting: async (especialista_id, fecha_hora, excludeId) => {
    const where = {
      especialista_id,
      estado: { notIn: ["cancelado"] },
      fecha_hora: new Date(fecha_hora),
    };
    if (excludeId) where.id = { not: excludeId };
    return prisma.turnos.findFirst({ where });
  },

  findPatientConflict: async (paciente_id, fecha_hora, duracion = 30, excludeId) => {
    const fecha = new Date(fecha_hora);
    const inicio = new Date(fecha.getTime() - duracion * 60000);
    const fin = new Date(fecha.getTime() + duracion * 60000);

    const where = {
      paciente_id,
      estado: { notIn: ["cancelado"] },
      fecha_hora: { gte: inicio, lt: fin },
    };
    if (excludeId) where.id = { not: excludeId };
    return prisma.turnos.findFirst({ where, orderBy: { fecha_hora: "asc" } });
  },

  create: async (data) => {
    return prisma.turnos.create({
      data,
      include: {
        paciente: { select: { id: true, apellido: true, nombre: true } },
        especialista: { select: { id: true, apellido: true, nombre: true } },
        especialidad: { select: { id: true, nombre: true } },
        obra_social: { select: { id: true, nombre: true } },
      },
    });
  },

  update: async (id, data) => {
    return prisma.turnos.update({
      where: { id },
      data,
      include: {
        paciente: { select: { id: true, apellido: true, nombre: true } },
        especialista: { select: { id: true, apellido: true, nombre: true } },
        especialidad: { select: { id: true, nombre: true } },
        obra_social: { select: { id: true, nombre: true } },
      },
    });
  },

  getDisponibilidad: async (especialista_id, fecha) => {
    const start = new Date(`${fecha}T00:00:00`);
    const end = new Date(`${fecha}T23:59:59`);

    const turnos = await prisma.turnos.findMany({
      where: {
        especialista_id,
        fecha_hora: { gte: start, lte: end },
        estado: { notIn: ["cancelado"] },
      },
      select: { fecha_hora: true },
    });

    return turnos.map((t) => t.fecha_hora);
  },
};
