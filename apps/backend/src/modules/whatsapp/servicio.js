import prisma from "../../config/db.js";
import { AppError } from "../../middleware/errorHandler.js";
import { whatsappModel } from "./modelo.js";
import { env } from "../../config/env.js";

function transformPaciente(p) {
  if (!p) return null;
  return { id: p.id, apellido: p.apellido, nombre: p.nombre, dni: p.dni, telefono: p.telefono, email: p.email };
}

function transformEspecialidad(e) {
  return { id: e.id, nombre: e.nombre };
}

function transformEspecialista(e) {
  return {
    id: e.id,
    apellido: e.apellido,
    nombre: e.nombre,
    matricula: e.matricula,
    especialidad: e.especialista_especialidad?.[0]?.especialidad?.nombre || "",
  };
}

export const whatsappService = {
  verificarWebhook: async (query) => {
    const { "hub.mode": mode, "hub.verify_token": token, "hub.challenge": challenge } = query;

    if (!mode || !token) {
      throw new AppError("Parámetros de verificación faltantes", 400);
    }

    // Find config with matching verify_token
    const config = await prisma.whatsapp_config.findFirst({
      where: { verify_token: token, estado: "activa" },
    });

    if (!config) throw new AppError("Token de verificación inválido", 403);

    return challenge;
  },

  sendMessage: async (phoneNumberId, accessToken, to, text) => {
    const url = `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`;
    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: text },
      }),
    });
    if (!resp.ok) {
      const errBody = await resp.text();
      console.warn("[WHATSAPP] Error al enviar mensaje:", errBody);
    }
    return resp.ok;
  },

  procesarMensaje: async (body) => {
    const entry = body?.entry?.[0];
    const change = entry?.changes?.[0];
    const value = change?.value;
    const metadata = value?.metadata;
    const messages = value?.messages;

    if (!metadata || !messages?.length) return;

    const phoneNumberId = metadata.phone_number_id;
    const from = messages[0].from;
    const text = messages[0].text?.body || "";

    const config = await whatsappModel.findByPhoneNumberId(phoneNumberId);
    if (!config) return;

    // Detect specialist by WhatsApp number
    const especialista = await prisma.especialistas.findFirst({
      where: { telefono_whatsapp: from, institucion_id: config.institucion_id, estado: "activo" },
      include: { especialista_especialidad: { include: { especialidad: true }, take: 1 } },
    });

    const especialidadNombre = especialista?.especialista_especialidad?.[0]?.especialidad?.nombre || "";
    const linkBase = `${env.appUrl}/agendar?institucion=${config.institucion_id}`;
    const link = especialista
      ? `${env.appUrl}/agendar/${especialista.id}?institucion=${config.institucion_id}`
      : linkBase;

    const saludo = especialista
      ? `Turnos con Dr/a. ${especialista.apellido}, ${especialista.nombre}`
      : "Reservá tu turno";

    const reply = `Hola 👋\n\n${saludo}.\n\nHacé clic en el siguiente enlace para ver los horarios disponibles y reservar:\n\n${link}\n\nCualquier duda, consultanos.`;

    await this.sendMessage(phoneNumberId, config.token_acceso, from, reply);

    return { institucion_id: config.institucion_id, from, text, especialista_id: especialista?.id, reply_sent: true };
  },

  buscarPaciente: async (institucion_id, dni) => {
    const paciente = await prisma.pacientes.findFirst({
      where: { dni, institucion_id, estado: "activo" },
    });
    if (!paciente) return null;
    return transformPaciente(paciente);
  },

  crearPaciente: async (institucion_id, data) => {
    const { apellido, nombre, dni, telefono } = data;
    if (!apellido || !nombre || !dni) throw new AppError("apellido, nombre y dni son requeridos", 400);

    const exists = await prisma.pacientes.findFirst({
      where: { dni, institucion_id },
    });
    if (exists) throw new AppError("El paciente ya existe con ese DNI", 409);

    const paciente = await prisma.pacientes.create({
      data: {
        apellido,
        nombre,
        dni,
        telefono: telefono || null,
        institucion_id,
        estado: "activo",
      },
    });

    return transformPaciente(paciente);
  },

  listarEspecialidades: async (institucion_id) => {
    const especialistas = await prisma.especialistas.findMany({
      where: { institucion_id, estado: "activo" },
      include: { especialista_especialidad: { include: { especialidad: true } } },
    });

    const map = new Map();
    for (const esp of especialistas) {
      for (const ee of esp.especialista_especialidad || []) {
        if (!map.has(ee.especialidad.id)) {
          map.set(ee.especialidad.id, ee.especialidad);
        }
      }
    }

    return Array.from(map.values()).map(transformEspecialidad);
  },

  listarEspecialistas: async (institucion_id, especialidad_id) => {
    const where = { institucion_id, estado: "activo" };
    if (especialidad_id) {
      where.especialista_especialidad = {
        some: { especialidad_id: Number(especialidad_id) },
      };
    }

    const especialistas = await prisma.especialistas.findMany({
      where,
      include: {
        especialista_especialidad: { include: { especialidad: true }, take: 1 },
      },
    });

    return especialistas.map(transformEspecialista);
  },

  disponibilidad: async (institucion_id, especialista_id, especialidad_id, fecha) => {
    const [y, m, d] = fecha.split("T")[0].split("-").map(Number);
    const fechaObj = new Date(y, m - 1, d);
    const dia_semana = fechaObj.getDay();

    // Check daily limit per specialty
    if (especialidad_id) {
      const limite = await prisma.especialista_especialidad.findUnique({
        where: { especialista_id_especialidad_id: { especialista_id: Number(especialista_id), especialidad_id: Number(especialidad_id) } },
        select: { max_pacientes_por_dia: true },
      });
      if (limite?.max_pacientes_por_dia) {
        const hoyInicio = new Date(y, m - 1, d, 0, 0, 0);
        const hoyFin = new Date(y, m - 1, d + 1, 0, 0, 0);
        const count = await prisma.turnos.count({
          where: {
            especialista_id: Number(especialista_id),
            especialidad_id: Number(especialidad_id),
            institucion_id,
            fecha_hora: { gte: hoyInicio, lt: hoyFin },
            estado: { notIn: ["cancelado"] },
          },
        });
        if (count >= limite.max_pacientes_por_dia) return [];
      }
    }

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

    const hoyInicio = new Date(y, m - 1, d, 0, 0, 0);
    const hoyFin = new Date(y, m - 1, d + 1, 0, 0, 0);

    const ocupados = await prisma.turnos.findMany({
      where: {
        especialista_id: Number(especialista_id),
        institucion_id,
        fecha_hora: { gte: hoyInicio, lt: hoyFin },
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
        if (!ocupadosSet.has(slot)) slots.push(slot);
      }
    }

    return slots;
  },

  crearTurno: async (institucion_id, data) => {
    const { paciente_id, especialista_id, especialidad_id, fecha_hora, motivo } = data;

    const dia_semana = new Date(fecha_hora).getDay();
    const horaStr = fecha_hora.split("T")[1]?.substring(0, 5) || "";

    const horarioValido = await prisma.especialista_horarios.findFirst({
      where: {
        especialista_id: Number(especialista_id),
        especialidad_id: Number(especialidad_id),
        institucion_id,
        dia_semana,
        hora_inicio: { lte: horaStr },
        hora_fin: { gt: horaStr },
      },
    });

    if (!horarioValido) throw new AppError("El especialista no atiende esa especialidad en ese horario", 400);

    // Check max_pacientes_por_dia (per specialty)
    if (especialidad_id) {
      const limite = await prisma.especialista_especialidad.findUnique({
        where: { especialista_id_especialidad_id: { especialista_id: Number(especialista_id), especialidad_id: Number(especialidad_id) } },
        select: { max_pacientes_por_dia: true },
      });
      if (limite?.max_pacientes_por_dia) {
        const fecha = new Date(fecha_hora);
        fecha.setHours(0, 0, 0, 0);
        const fin = new Date(fecha);
        fin.setDate(fin.getDate() + 1);

        const count = await prisma.turnos.count({
          where: {
            especialista_id: Number(especialista_id),
            especialidad_id: Number(especialidad_id),
            institucion_id,
            fecha_hora: { gte: fecha, lt: fin },
            estado: { notIn: ["cancelado"] },
          },
        });

        if (count >= limite.max_pacientes_por_dia) {
          throw new AppError("No hay más turnos disponibles para esa especialidad en esa fecha", 400);
        }
      }
    }

    // Check patient time conflict (same patient, close appointment)
    const duracion = horarioValido.duracion_turno;
    const fechaTurno = new Date(fecha_hora);
    const ventanaInicio = new Date(fechaTurno.getTime() - duracion * 60000);
    const ventanaFin = new Date(fechaTurno.getTime() + duracion * 60000);
    const pacienteOcupado = await prisma.turnos.findFirst({
      where: {
        paciente_id: Number(paciente_id),
        institucion_id,
        estado: { notIn: ["cancelado"] },
        fecha_hora: { gte: ventanaInicio, lt: ventanaFin },
      },
      orderBy: { fecha_hora: "asc" },
    });
    if (pacienteOcupado) throw new AppError("El paciente ya tiene un turno en un horario cercano", 409);

    const turno = await prisma.turnos.create({
      data: {
        paciente_id: Number(paciente_id),
        especialista_id: Number(especialista_id),
        especialidad_id: especialidad_id ? Number(especialidad_id) : null,
        fecha_hora: new Date(fecha_hora),
        motivo: motivo || null,
        institucion_id,
        origen: "whatsapp",
        estado: "pendiente",
      },
      include: {
        paciente: { select: { id: true, apellido: true, nombre: true, dni: true } },
        especialista: { select: { id: true, apellido: true, nombre: true } },
        especialidad: { select: { id: true, nombre: true } },
      },
    });

    return turno;
  },

  getConfig: async (institucion_id) => {
    const config = await whatsappModel.findByInstitucion(institucion_id);
    if (!config) return null;
    // Never expose api_key or token in frontend responses
    const { api_key, token_acceso, app_secret, verify_token, ...safe } = config;
    return safe;
  },

  saveConfig: async (institucion_id, data) => {
    const config = await whatsappModel.upsert(institucion_id, data);
    const { api_key, token_acceso, app_secret, verify_token, ...safe } = config;
    return safe;
  },
};
