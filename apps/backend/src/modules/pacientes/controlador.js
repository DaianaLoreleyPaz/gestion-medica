import { pacientesService } from "./servicio.js";

export const pacientesController = {
  listar: async (req, res, next) => {
    try {
      const { busqueda, page, limit } = req.query;
      const result = await pacientesService.listar(req.user.institucion_id, busqueda, page, limit);
      res.json({ ok: true, data: result.data, meta: { total: result.total, page: result.page, limit: result.limit } });
    } catch (error) {
      next(error);
    }
  },

  obtener: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const paciente = await pacientesService.obtener(id, req.user.institucion_id);
      res.json({ ok: true, data: paciente });
    } catch (error) {
      next(error);
    }
  },

  crear: async (req, res, next) => {
    try {
      const paciente = await pacientesService.crear({
        ...req.body,
        institucion_id: req.user.institucion_id,
      });
      res.status(201).json({ ok: true, data: paciente });
    } catch (error) {
      next(error);
    }
  },

  actualizar: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const paciente = await pacientesService.actualizar(id, req.user.institucion_id, req.body);
      res.json({ ok: true, data: paciente });
    } catch (error) {
      next(error);
    }
  },

  eliminar: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      await pacientesService.eliminar(id, req.user.institucion_id);
      res.json({ ok: true, message: "Paciente desactivado" });
    } catch (error) {
      next(error);
    }
  },
};
