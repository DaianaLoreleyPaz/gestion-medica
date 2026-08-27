import prisma from "../../config/db.js";
import { AppError } from "../../middleware/errorHandler.js";

export const secretarioEspecialistaService = {
  encontrarEspecialistaPorUsuario: async (usuario_id, institucion_id) => {
    return prisma.especialistas.findFirst({
      where: { usuario_id, institucion_id },
    });
  },

  misSecretariosPorUsuario: async (usuario_id, institucion_id) => {
    const esp = await prisma.especialistas.findFirst({
      where: { usuario_id, institucion_id },
    });
    if (!esp) throw new AppError("Perfil de especialista no encontrado", 404);

    const rels = await prisma.secretario_especialista.findMany({
      where: { especialista_id: esp.id, institucion_id },
      include: { secretario_rel: { select: { id: true, usuario: true, nombre: true } }, especialidad: { select: { id: true, nombre: true } } },
      orderBy: { created_at: "desc" },
    });
    return rels.map((r) => ({ id: r.secretario_rel.id, usuario: r.secretario_rel.usuario, nombre: r.secretario_rel.nombre, estado: r.estado, relacion_id: r.id, especialidad: r.especialidad }));
  },

  misSecretarios: async (especialista_id, institucion_id) => {
    const rels = await prisma.secretario_especialista.findMany({
      where: { especialista_id, institucion_id },
      include: { secretario_rel: { select: { id: true, usuario: true, nombre: true } }, especialidad: { select: { id: true, nombre: true } } },
    });
    return rels.map((r) => ({ ...r.secretario_rel, especialidad: r.especialidad, relacion_id: r.id }));
  },

  misEspecialistas: async (secretario_id, institucion_id) => {
    const rels = await prisma.secretario_especialista.findMany({
      where: { secretario_id, institucion_id, estado: "activo" },
      include: {
        especialidad: { select: { id: true, nombre: true } },
        especialista_rel: {
          select: {
            id: true, nombre: true, apellido: true,
            especialista_especialidad: { include: { especialidad: true } },
            especialista_obras_sociales: { include: { obra_social: true }, where: { estado: "activa" } },
            especialidad_precios: { include: { obra_social: true } },
            horarios: { include: { especialidad: true }, orderBy: [{ dia_semana: "asc" }, { hora_inicio: "asc" }] },
          },
        },
      },
    });
    return rels.map((r) => {
      const e = r.especialista_rel;
      const especialidades = e.especialista_especialidad.map((ee) => ({ id: ee.especialidad.id, nombre: ee.especialidad.nombre }));
      return { ...e, especialidad: especialidades[0] || null, especialidades, especialidad_filtro: r.especialidad, horarios: e.horarios };
    });
  },

  crear: async ({ especialista_id, secretario_id, especialidad_id, institucion_id }) => {
    const secretario = await prisma.usuarios.findUnique({
      where: { id: secretario_id },
      include: { rol: true },
    });
    if (!secretario || secretario.rol.nombre !== "SECRETARIO") {
      throw new AppError("El usuario seleccionado no es un secretario", 400);
    }

    const existing = await prisma.secretario_especialista.findUnique({
      where: { especialista_id_secretario_id: { especialista_id, secretario_id } },
    });
    if (existing) {
      if (existing.estado === "inactivo") {
        return prisma.secretario_especialista.update({
          where: { id: existing.id },
          data: { estado: "activo" },
        });
      }
      throw new AppError("El secretario ya está vinculado a este especialista", 409);
    }

    return prisma.secretario_especialista.create({
      data: { especialista_id, secretario_id, especialidad_id: especialidad_id || null, institucion_id },
    });
  },

  actualizarPrecios: async (especialista_id, secretario_id, institucion_id, data) => {
    const rel = await prisma.secretario_especialista.findFirst({
      where: { especialista_id, secretario_id, institucion_id, estado: "activo" },
    });
    if (!rel) throw new AppError("No estás autorizado para gestionar este especialista", 403);

    if (data.precios) {
      for (const p of data.precios) {
        const where = {
          especialista_id: Number(especialista_id),
          especialidad_id: p.especialidad_id,
          obra_social_id: p.obra_social_id || null,
        };
        const existing = await prisma.especialista_especialidad_precios.findFirst({ where });
        if (existing) {
          await prisma.especialista_especialidad_precios.update({
            where: { id: existing.id },
            data: { importe: Number(p.importe) || 0 },
          });
        } else {
          await prisma.especialista_especialidad_precios.create({
            data: {
              especialista_id: Number(especialista_id),
              especialidad_id: p.especialidad_id,
              obra_social_id: p.obra_social_id || null,
              importe: Number(p.importe) || 0,
              institucion_id,
            },
          });
        }
      }
    }

    return prisma.especialistas.findUnique({
      where: { id: Number(especialista_id) },
      include: {
        especialidad_precios: { include: { obra_social: true } },
        especialista_obras_sociales: { include: { obra_social: true }, where: { estado: "activa" } },
      },
    });
  },

  toggleEstado: async (especialista_id, secretario_id) => {
    const rel = await prisma.secretario_especialista.findUnique({
      where: { especialista_id_secretario_id: { especialista_id, secretario_id } },
    });
    if (!rel) throw new AppError("Relación no encontrada", 404);

    return prisma.secretario_especialista.update({
      where: { id: rel.id },
      data: { estado: rel.estado === "activo" ? "inactivo" : "activo" },
    });
  },
};
