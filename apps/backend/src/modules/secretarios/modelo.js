import prisma from "../../config/db.js";

export const secretariosModel = {
  findAll: async (institucion_id) => {
    const rolRec = await prisma.roles.findFirst({ where: { nombre: "SECRETARIO" } });
    if (!rolRec) return [];
    return prisma.usuarios.findMany({
      where: { institucion_id, rol_id: rolRec.id },
      select: { id: true, usuario: true, nombre: true, apellido: true, estado: true, created_at: true },
      orderBy: { id: "asc" },
    });
  },
};
