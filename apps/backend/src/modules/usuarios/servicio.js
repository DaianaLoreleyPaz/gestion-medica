import bcrypt from "bcrypt";
import { usuariosModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";

export const usuariosService = {
  stripPassword: (user) => {
    if (!user) return null;
    const { password, ...rest } = user;
    return rest;
  },

  listar: async (institucion_id, filtros = {}) => {
    const list = await usuariosModel.findAll(institucion_id, filtros);
    return list.map(usuariosService.stripPassword);
  },

  obtener: async (id, institucion_id) => {
    const user = await usuariosModel.findById(id, institucion_id);
    if (!user) throw new AppError("Usuario no encontrado", 404);
    return usuariosService.stripPassword(user);
  },

  crear: async ({ usuario, password, rol_id, institucion_id, nombre, apellido }) => {
    const existe = await usuariosModel.findByUsername(usuario, institucion_id);
    if (existe) throw new AppError("El nombre de usuario ya existe", 400);

    const hash = await bcrypt.hash(password, 10);
    return usuariosModel.create({
      usuario,
      password: hash,
      nombre: nombre || null,
      apellido: apellido || null,
      rol_id,
      institucion_id,
    });
  },

  actualizar: async (id, institucion_id, { usuario, password, rol_id, estado }) => {
    const user = await usuariosModel.findById(id, institucion_id);
    if (!user) throw new AppError("Usuario no encontrado", 404);

    if (usuario && usuario !== user.usuario) {
      const existe = await usuariosModel.findByUsername(usuario, institucion_id);
      if (existe) throw new AppError("El nombre de usuario ya existe", 400);
    }

    const data = {};
    if (usuario) data.usuario = usuario;
    if (rol_id) data.rol_id = rol_id;
    if (estado) data.estado = estado;
    if (password) data.password = await bcrypt.hash(password, 10);

    return usuariosModel.update(id, institucion_id, data);
  },

  actualizarMiPerfil: async (id, institucion_id, { nombre, apellido }) => {
    const user = await usuariosModel.findById(id, institucion_id);
    if (!user) throw new AppError("Usuario no encontrado", 404);

    const data = {};
    if (nombre !== undefined) data.nombre = nombre;
    if (apellido !== undefined) data.apellido = apellido;

    if (Object.keys(data).length === 0) throw new AppError("No hay datos para actualizar", 400);

    return usuariosModel.update(id, institucion_id, data);
  },

  cambiarPassword: async (id, institucion_id, { password_actual, password_nuevo }) => {
    if (!password_actual || !password_nuevo) throw new AppError("password_actual y password_nuevo son requeridos", 400);
    if (password_nuevo.length < 4) throw new AppError("La nueva contraseña debe tener al menos 4 caracteres", 400);

    const user = await usuariosModel.findById(id, institucion_id);
    if (!user) throw new AppError("Usuario no encontrado", 404);

    const valida = await bcrypt.compare(password_actual, user.password);
    if (!valida) throw new AppError("La contraseña actual no es correcta", 400);

    const hash = await bcrypt.hash(password_nuevo, 10);
    return usuariosModel.update(id, institucion_id, { password: hash });
  },

  eliminar: async (id, institucion_id) => {
    const user = await usuariosModel.findById(id, institucion_id);
    if (!user) throw new AppError("Usuario no encontrado", 404);
    return usuariosModel.delete(id);
  },
};
