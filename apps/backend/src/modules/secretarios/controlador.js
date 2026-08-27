import { secretariosService } from "./servicio.js";

export const secretariosController = {
  listar: async (req, res, next) => {
    try {
      const data = await secretariosService.listar(req.user.institucion_id);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  crear: async (req, res, next) => {
    try {
      const data = await secretariosService.crear({
        ...req.body,
        institucion_id: req.user.institucion_id,
      });
      res.status(201).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  toggleEstado: async (req, res, next) => {
    try {
      const data = await secretariosService.toggleEstado(Number(req.params.id), req.user.institucion_id);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },
};
