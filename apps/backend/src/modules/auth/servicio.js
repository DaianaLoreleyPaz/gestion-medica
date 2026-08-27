import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { authModel } from "./modelo.js";
import { AppError } from "../../middleware/errorHandler.js";

export const authService = {
  login: async (usuario, password, institucion_id) => {
    const user = institucion_id
      ? await authModel.findUserByUsername(usuario, institucion_id)
      : await authModel.findSuperAdmin(usuario);

    if (!user) {
      throw new AppError("Usuario o contraseña incorrectos", 401);
    }

    if (user.estado !== "activo") {
      throw new AppError("Usuario inactivo", 401);
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new AppError("Usuario o contraseña incorrectos", 401);
    }

    const token = jwt.sign(
      {
        id: user.id,
        usuario_id: user.id,
        usuario: user.usuario,
        rol: user.rol.nombre,
        institucion_id: user.institucion_id,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    return {
      token,
      usuario: {
        id: user.id,
        usuario: user.usuario,
        nombre: user.nombre,
        apellido: user.apellido,
        rol: user.rol.nombre,
        institucion_id: user.institucion_id,
      },
    };
  },

  me: async (usuario_id) => {
    const user = await authModel.findUserById(usuario_id);
    if (!user) throw new AppError("Usuario no encontrado", 404);
    return {
      id: user.id,
      usuario: user.usuario,
      nombre: user.nombre,
      apellido: user.apellido,
      rol: user.rol.nombre,
      institucion_id: user.institucion_id,
      institucion: user.institucion?.nombre,
    };
  },

  refreshToken: async (usuario_id) => {
    const user = await authModel.findUserById(usuario_id);
    if (!user) {
      throw new AppError("Usuario no encontrado", 404);
    }

    const token = jwt.sign(
      {
        id: user.id,
        usuario_id: user.id,
        usuario: user.usuario,
        rol: user.rol.nombre,
        institucion_id: user.institucion_id,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    return { token };
  },
};
