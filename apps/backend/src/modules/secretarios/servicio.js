import bcrypt from "bcrypt";
import prisma from "../../config/db.js";
import { secretariosModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";

export const secretariosService = {
  listar: async (institucion_id) => {
    return secretariosModel.findAll(institucion_id);
  },

  crear: async ({ nombre, apellido, usuario, password, institucion_id }) => {
    const rolRec = await prisma.roles.findFirst({ where: { nombre: "SECRETARIO" } });
    if (!rolRec) throw new AppError("Rol SECRETARIO no encontrado", 500);

    const existe = await prisma.usuarios.findFirst({
      where: { usuario, institucion_id },
    });
    if (existe) throw new AppError("El nombre de usuario ya existe", 400);

    const hash = await bcrypt.hash(password, 10);
    return prisma.usuarios.create({
      data: {
        usuario,
        password: hash,
        nombre: nombre || null,
        apellido: apellido || null,
        rol_id: rolRec.id,
        institucion_id,
      },
      select: { id: true, usuario: true, nombre: true, apellido: true, estado: true },
    });
  },

  toggleEstado: async (id, institucion_id) => {
    const user = await prisma.usuarios.findFirst({
      where: { id, institucion_id },
      include: { rol: true },
    });
    if (!user) throw new AppError("Usuario no encontrado", 404);
    if (user.rol.nombre !== "SECRETARIO") throw new AppError("El usuario no es un secretario", 400);

    const nuevoEstado = user.estado === "activo" ? "inactivo" : "activo";
    return prisma.usuarios.update({
      where: { id },
      data: { estado: nuevoEstado },
      select: { id: true, usuario: true, nombre: true, apellido: true, estado: true },
    });
  },
};
