import bcrypt from "bcrypt";
import crypto from "crypto";
import { especialistasModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";
import { sendBienvenidaEspecialista, sendVerificacionEmail } from "../../services/email.js";
import prisma from "../../config/db.js";
import { env } from "../../config/env.js";

function transform(esp) {
  if (!esp) return null;
  const ee = esp.especialista_especialidad?.[0];
  return { ...esp, especialidad: ee ? { id: ee.especialidad.id, nombre: ee.especialidad.nombre } : null };
}

export const especialistasService = {
  listar: async (institucion_id) => {
    const list = await especialistasModel.findAll(institucion_id);
    return list.map(transform);
  },

  obtener: async (id, institucion_id) => {
    const esp = await especialistasModel.findById(id, institucion_id);
    if (!esp) throw new AppError("Especialista no encontrado", 404);
    return transform(esp);
  },

  crear: async (data) => {
    if (!data.apellido || !data.nombre || !data.matricula) {
      throw new AppError("apellido, nombre y matrícula son obligatorios", 400);
    }

    const existe = await especialistasModel.findByMatricula(data.matricula, data.institucion_id);
    if (existe) throw new AppError("La matrícula ya existe en esta institución", 400);

    const { especialidad_ids, obras_sociales, usuario, password, ...rest } = data;

    if (usuario && password) {
      const rolRec = await prisma.roles.findFirst({ where: { nombre: "ESPECIALISTA" } });
      if (!rolRec) throw new AppError("Rol ESPECIALISTA no encontrado", 500);

      const existeUser = await prisma.usuarios.findFirst({
        where: { usuario, institucion_id: data.institucion_id },
      });
      if (existeUser) throw new AppError("El nombre de usuario ya existe", 400);

      const hash = await bcrypt.hash(password, 10);
      const newUser = await prisma.usuarios.create({
        data: {
          usuario,
          password: hash,
          nombre: data.nombre,
          apellido: data.apellido,
          rol_id: rolRec.id,
          institucion_id: data.institucion_id,
        },
      });
      rest.usuario_id = newUser.id;
    }

    const especialista = await especialistasModel.create(rest);

    if (especialidad_ids?.length) {
      await especialistasModel.setEspecialidades(especialista.id, especialidad_ids);
    }
    if (obras_sociales?.length) {
      await especialistasModel.setObrasSociales(especialista.id, obras_sociales);
    }

    return especialistasModel.findById(especialista.id, data.institucion_id);
  },

  invitar: async (admin_id, data) => {
    if (!data.apellido || !data.nombre) {
      throw new AppError("apellido y nombre son obligatorios", 400);
    }

    const token = crypto.randomBytes(32).toString("hex");

    const especialista = await especialistasModel.create({
      nombre: data.nombre,
      apellido: data.apellido,
      matricula: "",
      telefono: data.telefono || null,
      email: data.email || null,
      telefono_whatsapp: data.telefono_whatsapp || null,
      estado: "invitado",
      invitation_token: token,
      invitado_por: admin_id,
      institucion_id: data.institucion_id,
    });

    return {
      id: especialista.id,
      token,
      link: `${env.appUrl}/registro-especialista/${token}`,
    };
  },

  actualizar: async (id, institucion_id, data) => {
    const esp = await especialistasModel.findById(id, institucion_id);
    if (!esp) throw new AppError("Especialista no encontrado", 404);

    if (data.matricula && data.matricula !== esp.matricula) {
      const existe = await especialistasModel.findByMatricula(data.matricula, institucion_id);
      if (existe) throw new AppError("La matrícula ya existe en esta institución", 400);
    }

    const { especialidad_ids, obras_sociales, ...rest } = data;
    const updateData = {};
    for (const key of ["apellido", "nombre", "matricula", "telefono", "email", "estado", "usuario_id", "importe_particular"]) {
      if (rest[key] !== undefined) updateData[key] = rest[key];
    }

    if (Object.keys(updateData).length > 0) {
      await especialistasModel.update(id, updateData);
    }
    if (especialidad_ids) {
      await especialistasModel.setEspecialidades(id, especialidad_ids);
    }
    if (obras_sociales) {
      await especialistasModel.setObrasSociales(id, obras_sociales);
    }

    return especialistasModel.findById(id, institucion_id);
  },

  eliminar: async (id, institucion_id) => {
    const esp = await especialistasModel.findById(id, institucion_id);
    if (!esp) throw new AppError("Especialista no encontrado", 404);
    return especialistasModel.delete(id);
  },

  miPerfil: async (usuario_id, institucion_id) => {
    const esp = await especialistasModel.findByUsuario(usuario_id, institucion_id);
    if (!esp) return null;
    return transform(esp);
  },

  actualizarMiPerfil: async (usuario_id, institucion_id, data) => {
    const esp = await especialistasModel.findByUsuario(usuario_id, institucion_id);
    if (!esp) throw new AppError("Perfil de especialista no encontrado", 404);

    const updateData = {};
    for (const key of ["nombre", "apellido", "telefono", "email"]) {
      if (data[key] !== undefined) updateData[key] = data[key];
    }
    if (Object.keys(updateData).length === 0) throw new AppError("No hay datos para actualizar", 400);

    await especialistasModel.update(esp.id, updateData);
    const actualizado = await especialistasModel.findById(esp.id, institucion_id);
    return transform(actualizado);
  },

  actualizarLimites: async (usuario_id, institucion_id, limites) => {
    const esp = await especialistasModel.findByUsuario(usuario_id, institucion_id);
    if (!esp) throw new AppError("Perfil de especialista no encontrado", 404);

    if (!Array.isArray(limites)) throw new AppError("Se requiere un array de límites", 400);

    for (const item of limites) {
      if (!item.especialidad_id) continue;
      await prisma.especialista_especialidad.upsert({
        where: { especialista_id_especialidad_id: { especialista_id: esp.id, especialidad_id: item.especialidad_id } },
        update: { max_pacientes_por_dia: item.max_pacientes_por_dia ?? null },
        create: { especialista_id: esp.id, especialidad_id: item.especialidad_id, max_pacientes_por_dia: item.max_pacientes_por_dia ?? null },
      });
    }

    return { ok: true };
  },

  registro: async (usuario_id, data) => {
    const { especialidad_ids, ...campos } = data;
    if (!campos.apellido || !campos.nombre || !campos.matricula) {
      throw new AppError("apellido, nombre y matrícula son obligatorios", 400);
    }

    const existe = await especialistasModel.findByMatricula(campos.matricula, data.institucion_id);
    if (existe) throw new AppError("La matrícula ya existe en esta institución", 400);

    const especialista = await especialistasModel.create({ ...campos, usuario_id, estado: "activo" });

    if (especialidad_ids?.length) {
      await especialistasModel.setEspecialidades(especialista.id, especialidad_ids);
    }

    const inst = await prisma.instituciones.findUnique({ where: { id: data.institucion_id } });
    if (campos.email) {
      sendBienvenidaEspecialista(campos.email, `${campos.nombre} ${campos.apellido}`, inst?.nombre || "la clínica");
    }

    const esp = await especialistasModel.findById(especialista.id, data.institucion_id);
    return transform(esp);
  },
};
