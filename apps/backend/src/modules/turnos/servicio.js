import { turnosModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";
import prisma from "../../config/db.js";

function transform(t) {
  if (!t) return null;
  const ee = t.especialista?.especialista_especialidad?.[0];
  return {
    ...t,
    especialista: t.especialista ? { ...t.especialista, especialidad: ee ? { id: ee.especialidad.id, nombre: ee.especialidad.nombre } : null } : null,
  };
}

async function getEspecialistaIds(user) {
  if (user.rol === "ESPECIALISTA") {
    const esp = await prisma.especialistas.findFirst({ where: { usuario_id: user.id, institucion_id: user.institucion_id } });
    return esp ? [esp.id] : [];
  }
  if (user.rol === "SECRETARIO") {
    const rows = await prisma.secretario_especialista.findMany({
      where: { secretario_id: user.id, institucion_id: user.institucion_id },
    });
    return rows.map((r) => r.especialista_id);
  }
  return null;
}

export const turnosService = {
  listar: async (user, filtros) => {
    const ids = await getEspecialistaIds(user);
    if (ids !== null) filtros.especialista_ids = ids;

    if (user.rol === "SECRETARIO") {
      const rels = await prisma.secretario_especialista.findMany({
        where: { secretario_id: user.id, institucion_id: user.institucion_id, estado: "activo" },
        select: { especialidad_id: true },
      });
      const espIds = rels.map((r) => r.especialidad_id).filter(Boolean);
      if (espIds.length > 0 && espIds.length === rels.length) {
        filtros.especialidad_ids = espIds;
      }
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    await prisma.turnos.updateMany({
      where: {
        institucion_id: user.institucion_id,
        fecha_hora: { lt: hoy },
        estado: { in: ["pendiente", "confirmado"] },
        ...(ids !== null ? { especialista_id: { in: ids } } : {}),
      },
      data: { estado: "cancelado" },
    });

    const result = await turnosModel.findAll(user.institucion_id, filtros);
    return { ...result, data: result.data.map(transform) };
  },

  obtener: async (id, user) => {
    const turno = await turnosModel.findById(id, user.institucion_id);
    if (!turno) throw new AppError("Turno no encontrado", 404);
    if (user.rol === "ESPECIALISTA") {
      const esp = await prisma.especialistas.findFirst({ where: { usuario_id: user.id } });
      if (esp && turno.especialista_id !== esp.id) throw new AppError("No autorizado", 403);
    }
    if (user.rol === "SECRETARIO") {
      const rel = await prisma.secretario_especialista.findFirst({
        where: { secretario_id: user.id, especialista_id: turno.especialista_id },
      });
      if (!rel) throw new AppError("No autorizado", 403);
    }
    return transform(turno);
  },

  crear: async (data, user) => {
    const { paciente_id, especialista_id, especialidad_id, obra_social_id, fecha_hora, institucion_id } = data;

    if (!paciente_id || !especialista_id || !fecha_hora) {
      throw new AppError("paciente, especialista y fecha_hora son obligatorios", 400);
    }

    if (user.rol === "ESPECIALISTA") {
      const esp = await prisma.especialistas.findFirst({ where: { usuario_id: user.id } });
      if (!esp || esp.id !== Number(especialista_id)) throw new AppError("No puedes crear turnos para otro especialista", 403);
    }
    if (user.rol === "SECRETARIO") {
      const rel = await prisma.secretario_especialista.findFirst({
        where: { secretario_id: user.id, especialista_id: Number(especialista_id) },
      });
      if (!rel) throw new AppError("No estás autorizado para gestionar turnos de este especialista", 403);
    }

    const [datePart, timePart] = fecha_hora.split("T");
    const [year, month, day] = datePart.split("-").map(Number);
    const [hours, minutes] = (timePart || "00:00").split(":").map(Number);
    const fechaLocal = new Date(year, month - 1, day, hours, minutes);

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaSolo = new Date(year, month - 1, day);
    if (fechaSolo.getTime() < hoy.getTime()) {
      throw new AppError("No se pueden crear turnos en días anteriores", 400);
    }

    const dia_semana = fechaSolo.getDay();
    const horaStr = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    const horarioValido = await prisma.especialista_horarios.findFirst({
      where: {
        especialista_id: Number(especialista_id),
        especialidad_id: Number(especialidad_id) || undefined,
        institucion_id: user.institucion_id,
        dia_semana,
        hora_inicio: { lte: horaStr },
        hora_fin: { gt: horaStr },
      },
    });
    if (!horarioValido) throw new AppError("El especialista no atiende esa especialidad en ese horario", 400);

    // max_pacientes_por_dia validation (per specialty)
    if (especialidad_id) {
      const limite = await prisma.especialista_especialidad.findUnique({
        where: { especialista_id_especialidad_id: { especialista_id: Number(especialista_id), especialidad_id: Number(especialidad_id) } },
        select: { max_pacientes_por_dia: true },
      });
      if (limite?.max_pacientes_por_dia) {
        const count = await prisma.turnos.count({
          where: {
            especialista_id: Number(especialista_id),
            especialidad_id: Number(especialidad_id),
            institucion_id: user.institucion_id,
            fecha_hora: { gte: fechaSolo, lt: new Date(fechaSolo.getTime() + 86400000) },
            estado: { notIn: ["cancelado"] },
          },
        });
        if (count >= limite.max_pacientes_por_dia) {
          throw new AppError("No hay más turnos disponibles para esa especialidad en esa fecha", 400);
        }
      }
    }

    const [hIni, mIni] = horarioValido.hora_inicio.split(":").map(Number);
    const minDesdeInicio = (hours * 60 + minutes) - (hIni * 60 + mIni);
    if (minDesdeInicio % horarioValido.duracion_turno !== 0) {
      throw new AppError(`Los turnos deben ser cada ${horarioValido.duracion_turno} minutos`, 400);
    }

    const exists = await turnosModel.findConflicting(especialista_id, fecha_hora);
    if (exists) throw new AppError("El especialista ya tiene un turno en ese horario", 409);

    const duracion = horarioValido.duracion_turno;
    const pacienteOcupado = await turnosModel.findPatientConflict(paciente_id, fecha_hora, duracion);
    if (pacienteOcupado) throw new AppError("El paciente ya tiene un turno en un horario cercano", 409);

    let importe = data.importe !== undefined ? Number(data.importe) : null;
    if (importe === null && obra_social_id) {
      const osEsp = await prisma.especialista_obras_sociales.findFirst({
        where: { especialista_id, obra_social_id, estado: "activa" },
      });
      if (!osEsp) throw new AppError("El especialista no atiende esa obra social", 400);
      importe = osEsp.plus_consulta;
    }

    const creado = await turnosModel.create({
      paciente_id,
      especialista_id,
      especialidad_id: especialidad_id || null,
      obra_social_id: obra_social_id || null,
      fecha_hora: fechaLocal,
      institucion_id,
      motivo: data.motivo || null,
      observaciones: data.observaciones || null,
      importe,
      estado: "pendiente",
    });
    return transform(creado);
  },

  actualizar: async (id, user, data) => {
    const turno = await turnosModel.findById(id, user.institucion_id);
    if (!turno) throw new AppError("Turno no encontrado", 404);

    if (user.rol !== "ADMIN") {
      const ids = await getEspecialistaIds(user);
      if (ids && !ids.includes(turno.especialista_id)) throw new AppError("No autorizado", 403);
    }

    const updateData = {};
    for (const key of ["motivo", "observaciones", "estado", "importe"]) {
      if (data[key] !== undefined) updateData[key] = data[key];
    }

    if (data.fecha_hora) {
      const exists = await turnosModel.findConflicting(turno.especialista_id, data.fecha_hora, id);
      if (exists) throw new AppError("El especialista ya tiene un turno en ese horario", 409);

      const duracion = 30;
      const pacienteOcupado = await turnosModel.findPatientConflict(turno.paciente_id, data.fecha_hora, duracion, id);
      if (pacienteOcupado) throw new AppError("El paciente ya tiene un turno en un horario cercano", 409);

      updateData.fecha_hora = new Date(data.fecha_hora);
    }

    if (data.obra_social_id && data.obra_social_id !== turno.obra_social_id) {
      const osEsp = await prisma.especialista_obras_sociales.findFirst({
        where: { especialista_id: turno.especialista_id, obra_social_id: data.obra_social_id, estado: "activa" },
      });
      if (!osEsp) throw new AppError("El especialista no atiende esa obra social", 400);
      updateData.obra_social_id = data.obra_social_id;
      updateData.importe = osEsp.plus_consulta;
    }

    const actualizado = await turnosModel.update(id, updateData);
    return transform(actualizado);
  },

  llamarSiguiente: async (especialista_id, user) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const turnoActual = await prisma.turnos.findFirst({
      where: {
        especialista_id,
        institucion_id: user.institucion_id,
        fecha_hora: { gte: hoy, lt: manana },
        estado: { in: ["llamando", "en_curso"] },
      },
    });

    if (turnoActual) {
      await turnosModel.update(turnoActual.id, { estado: "atendido" });
    }

    const siguiente = await prisma.turnos.findFirst({
      where: {
        especialista_id,
        institucion_id: user.institucion_id,
        fecha_hora: { gte: hoy, lt: manana },
        estado: "confirmado",
      },
      orderBy: { fecha_hora: "asc" },
    });

    if (!siguiente) throw new AppError("No hay pacientes en espera", 404);

    const llamado = await turnosModel.update(siguiente.id, { estado: "llamando" });
    return transform(llamado);
  },

  llamarPaciente: async (turno_id, user) => {
    const turno = await turnosModel.findById(turno_id, user.institucion_id);
    if (!turno) throw new AppError("Turno no encontrado", 404);

    if (turno.estado !== "llamando") throw new AppError("El turno no está en estado llamando", 400);

    const actualizado = await turnosModel.update(turno_id, { estado: "en_curso" });
    return transform(actualizado);
  },

  llamarAnterior: async (especialista_id, user) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const turnoActual = await prisma.turnos.findFirst({
      where: {
        especialista_id,
        institucion_id: user.institucion_id,
        fecha_hora: { gte: hoy, lt: manana },
        estado: { in: ["llamando", "en_curso"] },
      },
      orderBy: { fecha_hora: "desc" },
    });

    if (!turnoActual) throw new AppError("No hay paciente siendo atendido", 400);

    const anterior = await prisma.turnos.findFirst({
      where: {
        especialista_id,
        institucion_id: user.institucion_id,
        fecha_hora: { gte: hoy, lt: manana },
        estado: "atendido",
      },
      orderBy: { fecha_hora: "desc" },
    });

    if (!anterior) throw new AppError("No hay paciente anterior para volver a llamar", 400);

    await turnosModel.update(turnoActual.id, { estado: "confirmado" });
    const restaurado = await turnosModel.update(anterior.id, { estado: "llamando" });
    return transform(restaurado);
  },

  cancelar: async (id, user) => {
    const turno = await turnosModel.findById(id, user.institucion_id);
    if (!turno) throw new AppError("Turno no encontrado", 404);

    if (user.rol !== "ADMIN") {
      const ids = await getEspecialistaIds(user);
      if (ids && !ids.includes(turno.especialista_id)) throw new AppError("No autorizado", 403);
    }

    const cancelado = await turnosModel.update(id, { estado: "cancelado" });
    return transform(cancelado);
  },

  disponibilidad: async (especialista_id, fecha) => {
    return turnosModel.getDisponibilidad(Number(especialista_id), fecha);
  },

  misIngresos: async (user) => {
    if (user.rol !== "ESPECIALISTA") throw new AppError("Solo disponible para especialistas", 403);
    const esp = await prisma.especialistas.findFirst({ where: { usuario_id: user.id, institucion_id: user.institucion_id } });
    if (!esp) throw new AppError("Perfil de especialista no encontrado", 404);

    const result = await prisma.turnos.aggregate({
      where: { especialista_id: esp.id, institucion_id: user.institucion_id, estado: "atendido" },
      _sum: { importe: true },
      _count: true,
    });
    return { total: Number(result._sum.importe) || 0, atendidos: result._count };
  },

  pantalla: async (institucion_id) => {
    const ahora = new Date();
    const diaSemana = ahora.getDay();
    const horaActual = `${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}`;

    const hoyInicio = new Date(ahora);
    hoyInicio.setHours(0, 0, 0, 0);
    const hoyFin = new Date(hoyInicio);
    hoyFin.setDate(hoyFin.getDate() + 1);

    const horariosHoy = await prisma.especialista_horarios.findMany({
      where: {
        institucion_id,
        dia_semana: diaSemana,
        hora_inicio: { lte: horaActual },
        hora_fin: { gt: horaActual },
      },
      select: { especialista_id: true },
      distinct: ["especialista_id"],
    });

    const idsEnHorario = horariosHoy.map((h) => h.especialista_id);

    const especialistasConTurnosActivos = await prisma.turnos.findMany({
      where: {
        institucion_id,
        estado: { in: ["llamando", "en_curso"] },
        fecha_hora: { gte: hoyInicio, lt: hoyFin },
      },
      select: { especialista_id: true },
      distinct: ["especialista_id"],
    });

    const idsActivos = [...new Set([...idsEnHorario, ...especialistasConTurnosActivos.map((t) => t.especialista_id)])];

    if (idsActivos.length === 0) return [];

    const especialistas = await prisma.especialistas.findMany({
      where: { id: { in: idsActivos }, institucion_id, estado: "activo" },
      include: {
        usuario: { select: { nombre: true, apellido: true } },
        especialista_especialidad: { include: { especialidad: true } },
      },
    });

    const resultado = [];

    for (const esp of especialistas) {
      const turnosHoy = await prisma.turnos.findMany({
        where: {
          especialista_id: esp.id,
          institucion_id,
          fecha_hora: { gte: hoyInicio, lt: hoyFin },
          estado: { in: ["confirmado", "llamando", "en_curso", "atendido"] },
        },
        include: { paciente: { select: { id: true, nombre: true, apellido: true, dni: true } } },
        orderBy: { fecha_hora: "asc" },
      });

      const enCurso = turnosHoy.find((t) => t.estado === "en_curso");
      const llamando = turnosHoy.find((t) => t.estado === "llamando");
      const siguiente = turnosHoy.find((t) => t.estado === "confirmado");
      const enEspera = turnosHoy.filter((t) => t.estado === "confirmado").length;

      resultado.push({
        especialista: {
          id: esp.id,
          nombre: esp.nombre,
          apellido: esp.apellido,
          especialidad: esp.especialista_especialidad?.[0]?.especialidad?.nombre || "",
        },
        enCurso: enCurso ? { paciente: enCurso.paciente, hora: enCurso.fecha_hora } : null,
        llamando: llamando ? { paciente: llamando.paciente, hora: llamando.fecha_hora } : null,
        siguiente: siguiente ? { paciente: siguiente.paciente, hora: siguiente.fecha_hora } : null,
        enEspera,
      });
    }

    return resultado;
  },
};
