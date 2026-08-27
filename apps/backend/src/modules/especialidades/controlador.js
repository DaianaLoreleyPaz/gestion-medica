import { especialidadesService } from "./servicio.js";

export const especialidadesController = {
  listar: async (req, res, next) => {
    try {
      const data = await especialidadesService.listar();
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  obtener: async (req, res, next) => {
    try {
      const data = await especialidadesService.obtener(Number(req.params.id));
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  crear: async (req, res, next) => {
    try {
      const data = await especialidadesService.crear(req.body);
      res.status(201).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  actualizar: async (req, res, next) => {
    try {
      const data = await especialidadesService.actualizar(Number(req.params.id), req.body);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  eliminar: async (req, res, next) => {
    try {
      await especialidadesService.eliminar(Number(req.params.id));
      res.json({ ok: true, message: "Especialidad desactivada" });
    } catch (error) {
      next(error);
    }
  },
};
