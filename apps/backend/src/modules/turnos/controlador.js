import { turnosService } from "./servicio.js";

export const turnosController = {
  listar: async (req, res, next) => {
    try {
      const { data, total, page, limit } = await turnosService.listar(req.user, req.query);
      res.json({ ok: true, data, meta: { total, page, limit } });
    } catch (error) { next(error); }
  },

  obtener: async (req, res, next) => {
    try {
      const data = await turnosService.obtener(Number(req.params.id), req.user);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  crear: async (req, res, next) => {
    try {
      const data = await turnosService.crear({ ...req.body, institucion_id: req.user.institucion_id }, req.user);
      res.status(201).json({ ok: true, data });
    } catch (error) { next(error); }
  },

  actualizar: async (req, res, next) => {
    try {
      const data = await turnosService.actualizar(Number(req.params.id), req.user, req.body);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  cancelar: async (req, res, next) => {
    try {
      const data = await turnosService.cancelar(Number(req.params.id), req.user);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  disponibilidad: async (req, res, next) => {
    try {
      const { especialista_id, fecha } = req.query;
      if (!especialista_id || !fecha) {
        return res.status(400).json({ ok: false, message: "especialista_id y fecha requeridos" });
      }
      const ocupados = await turnosService.disponibilidad(especialista_id, fecha);
      res.json({ ok: true, data: ocupados });
    } catch (error) { next(error); }
  },

  misIngresos: async (req, res, next) => {
    try {
      const data = await turnosService.misIngresos(req.user);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  pantalla: async (req, res, next) => {
    try {
      const institucion_id = Number(req.query.institucion_id) || req.user?.institucion_id;
      if (!institucion_id) return res.status(400).json({ ok: false, message: "institucion_id requerido" });
      const data = await turnosService.pantalla(institucion_id);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  llamarSiguiente: async (req, res, next) => {
    try {
      const { especialista_id } = req.params;
      const data = await turnosService.llamarSiguiente(Number(especialista_id), req.user);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  llamarPaciente: async (req, res, next) => {
    try {
      const { id } = req.params;
      const data = await turnosService.llamarPaciente(Number(id), req.user);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  llamarAnterior: async (req, res, next) => {
    try {
      const { especialista_id } = req.params;
      const data = await turnosService.llamarAnterior(Number(especialista_id), req.user);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },
};
