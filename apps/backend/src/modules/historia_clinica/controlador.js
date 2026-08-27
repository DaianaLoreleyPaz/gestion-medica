import { historiaClinicaService } from "./servicio.js";

export const historiaClinicaController = {
  listar: async (req, res, next) => {
    try {
      const { paciente_id, page, limit } = req.query;
      const result = await historiaClinicaService.listar(paciente_id, req.user, page, limit);
      res.json({ ok: true, data: result.data, meta: { total: result.total, page: result.page, limit: result.limit } });
    } catch (error) {
      next(error);
    }
  },

  obtener: async (req, res, next) => {
    try {
      const data = await historiaClinicaService.obtener(Number(req.params.id), req.user.institucion_id);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  crear: async (req, res, next) => {
    try {
      const data = await historiaClinicaService.crear({
        ...req.body,
        archivos: req.files || [],
        usuario_id: req.user.id,
        institucion_id: req.user.institucion_id,
      });
      res.status(201).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  actualizar: async (req, res, next) => {
    try {
      const data = await historiaClinicaService.actualizar(Number(req.params.id), req.user.institucion_id, req.body);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  adjuntarArchivo: async (req, res, next) => {
    try {
      const data = await historiaClinicaService.adjuntarArchivo(
        Number(req.params.id),
        req.user.institucion_id,
        req.files || []
      );
      res.status(201).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },
};
