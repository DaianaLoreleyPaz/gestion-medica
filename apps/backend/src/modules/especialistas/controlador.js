import { especialistasService } from "./servicio.js";

export const especialistasController = {
  listar: async (req, res, next) => {
    try {
      const data = await especialistasService.listar(req.user.institucion_id);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  obtener: async (req, res, next) => {
    try {
      const data = await especialistasService.obtener(Number(req.params.id), req.user.institucion_id);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  crear: async (req, res, next) => {
    try {
      const data = await especialistasService.crear({
        ...req.body,
        institucion_id: req.user.institucion_id,
      });
      res.status(201).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  actualizar: async (req, res, next) => {
    try {
      const data = await especialistasService.actualizar(Number(req.params.id), req.user.institucion_id, req.body);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  eliminar: async (req, res, next) => {
    try {
      await especialistasService.eliminar(Number(req.params.id), req.user.institucion_id);
      res.json({ ok: true, message: "Especialista desactivado" });
    } catch (error) {
      next(error);
    }
  },

  miPerfil: async (req, res, next) => {
    try {
      const data = await especialistasService.miPerfil(req.user.id, req.user.institucion_id);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  invitar: async (req, res, next) => {
    try {
      const data = await especialistasService.invitar(req.user.id, { ...req.body, institucion_id: req.user.institucion_id });
      res.status(201).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  registro: async (req, res, next) => {
    try {
      const data = await especialistasService.registro(req.user.id, { ...req.body, institucion_id: req.user.institucion_id });
      res.status(201).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  actualizarMiPerfil: async (req, res, next) => {
    try {
      const data = await especialistasService.actualizarMiPerfil(req.user.id, req.user.institucion_id, req.body);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  actualizarLimites: async (req, res, next) => {
    try {
      const data = await especialistasService.actualizarLimites(req.user.id, req.user.institucion_id, req.body.limites);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },
};
