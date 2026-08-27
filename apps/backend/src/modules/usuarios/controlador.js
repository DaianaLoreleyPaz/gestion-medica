import prisma from "../../config/db.js";
import { usuariosService } from "./servicio.js";

export const usuariosController = {
  listar: async (req, res, next) => {
    try {
      const { rol, estado } = req.query;
      const usuarios = await usuariosService.listar(req.user.institucion_id, { rol, estado });
      res.json({ ok: true, data: usuarios });
    } catch (error) {
      next(error);
    }
  },

  obtener: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const usuario = await usuariosService.obtener(id, req.user.institucion_id);
      res.json({ ok: true, data: usuario });
    } catch (error) {
      next(error);
    }
  },

  miPerfil: async (req, res, next) => {
    try {
      const usuario = await usuariosService.obtener(req.user.id, req.user.institucion_id);
      res.json({ ok: true, data: usuario });
    } catch (error) {
      next(error);
    }
  },

  actualizarMiPerfil: async (req, res, next) => {
    try {
      const { nombre, apellido } = req.body;
      const usuario = await usuariosService.actualizarMiPerfil(req.user.id, req.user.institucion_id, { nombre, apellido });
      res.json({ ok: true, data: usuario });
    } catch (error) {
      next(error);
    }
  },

  crear: async (req, res, next) => {
    try {
      const { rol_id } = req.body;
      // ADMIN can only create SECRETARIO or ESPECIALISTA
      if (req.user.rol === "ADMIN") {
        const role = await prisma.roles.findUnique({ where: { id: Number(rol_id) } });
        if (!role || role.nombre === "ADMIN" || role.nombre === "SUPER_ADMIN") {
          return res.status(403).json({ ok: false, message: "No tienes permiso para crear usuarios con ese rol" });
        }
      }
      const usuario = await usuariosService.crear({
        ...req.body,
        institucion_id: req.body.institucion_id || req.user.institucion_id,
      });
      res.status(201).json({ ok: true, data: usuario });
    } catch (error) {
      next(error);
    }
  },

  actualizar: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const usuario = await usuariosService.actualizar(id, req.user.institucion_id, req.body);
      res.json({ ok: true, data: usuario });
    } catch (error) {
      next(error);
    }
  },

  cambiarPassword: async (req, res, next) => {
    try {
      await usuariosService.cambiarPassword(req.user.id, req.user.institucion_id, req.body);
      res.json({ ok: true, message: "Contraseña actualizada correctamente" });
    } catch (error) {
      next(error);
    }
  },

  eliminar: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      await usuariosService.eliminar(id, req.user.institucion_id);
      res.json({ ok: true, message: "Usuario desactivado" });
    } catch (error) {
      next(error);
    }
  },
};
