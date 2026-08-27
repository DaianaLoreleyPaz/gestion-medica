import { horariosModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";
import prisma from "../../config/db.js";

export const horariosService = {
  listar: async (especialista_id, institucion_id) => {
    return horariosModel.findByEspecialista(Number(especialista_id), institucion_id);
  },

  crear: async (data, user) => {
    const { especialista_id, especialidad_id, dia_semana, hora_inicio, hora_fin, duracion_turno } = data;

    if (!especialista_id || especialidad_id === undefined || dia_semana === undefined || !hora_inicio || !hora_fin) {
      throw new AppError("Todos los campos son obligatorios", 400);
    }

    const conflicto = await horariosModel.findConflicting(especialista_id, dia_semana, hora_inicio);
    if (conflicto) throw new AppError("Ya existe un horario en ese día y hora", 409);

    return horariosModel.create({
      especialista_id: Number(especialista_id),
      especialidad_id: Number(especialidad_id),
      dia_semana: Number(dia_semana),
      hora_inicio,
      hora_fin,
      duracion_turno: Number(duracion_turno) || 30,
      institucion_id: user.institucion_id,
    });
  },

  actualizar: async (id, data, user) => {
    const existing = await prisma.especialista_horarios.findFirst({ where: { id, institucion_id: user.institucion_id } });
    if (!existing) throw new AppError("Horario no encontrado", 404);

    const conflicto = await horariosModel.findConflicting(
      existing.especialista_id,
      data.dia_semana ?? existing.dia_semana,
      data.hora_inicio ?? existing.hora_inicio,
      Number(id)
    );
    if (conflicto) throw new AppError("Ya existe un horario en ese día y hora", 409);

    return horariosModel.update(Number(id), {
      ...(data.especialidad_id !== undefined && { especialidad_id: Number(data.especialidad_id) }),
      ...(data.dia_semana !== undefined && { dia_semana: Number(data.dia_semana) }),
      ...(data.hora_inicio && { hora_inicio: data.hora_inicio }),
      ...(data.hora_fin && { hora_fin: data.hora_fin }),
    });
  },

  eliminar: async (id, user) => {
    const existing = await prisma.especialista_horarios.findFirst({ where: { id, institucion_id: user.institucion_id } });
    if (!existing) throw new AppError("Horario no encontrado", 404);
    return horariosModel.delete(Number(id));
  },

  slotsDisponibles: async (especialista_id, especialidad_id, fecha, institucion_id) => {
    const [y, m, d] = fecha.split("T")[0].split("-").map(Number);
    if (!y || !m || !d) throw new AppError("Fecha inválida", 400);
    const fechaObj = new Date(y, m - 1, d);
    const dia_semana = fechaObj.getDay();

    const horarios = await prisma.especialista_horarios.findMany({
      where: {
        especialista_id: Number(especialista_id),
        especialidad_id: Number(especialidad_id),
        dia_semana,
        institucion_id,
      },
      orderBy: { hora_inicio: "asc" },
    });

    if (horarios.length === 0) return [];

    const ocupados = await prisma.turnos.findMany({
      where: {
        especialista_id: Number(especialista_id),
        institucion_id,
        fecha_hora: {
          gte: new Date(fechaObj.getFullYear(), fechaObj.getMonth(), fechaObj.getDate(), 0, 0, 0),
          lt: new Date(fechaObj.getFullYear(), fechaObj.getMonth(), fechaObj.getDate() + 1, 0, 0, 0),
        },
        estado: { notIn: ["cancelado"] },
      },
      select: { fecha_hora: true },
    });

    const ocupadosSet = new Set(
      ocupados.map((t) => {
        const d = new Date(t.fecha_hora);
        return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      })
    );

    const slots = [];
    for (const h of horarios) {
      const [hInicio, mInicio] = h.hora_inicio.split(":").map(Number);
      const [hFin, mFin] = h.hora_fin.split(":").map(Number);
      const inicioMin = hInicio * 60 + mInicio;
      const finMin = hFin * 60 + mFin;

      for (let min = inicioMin; min < finMin; min += h.duracion_turno) {
        const hh = String(Math.floor(min / 60)).padStart(2, "0");
        const mm = String(min % 60).padStart(2, "0");
        const slot = `${hh}:${mm}`;
        if (!ocupadosSet.has(slot)) {
          slots.push(slot);
        }
      }
    }

    return slots;
  },
};
