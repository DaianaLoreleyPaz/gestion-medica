import { horariosService } from "./servicio.js";

export const horariosController = {
  listar: async (req, res, next) => {
    try {
      const { especialista_id } = req.params;
      const data = await horariosService.listar(especialista_id, req.user.institucion_id);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  crear: async (req, res, next) => {
    try {
      const data = await horariosService.crear(req.body, req.user);
      res.status(201).json({ ok: true, data });
    } catch (error) { next(error); }
  },

  actualizar: async (req, res, next) => {
    try {
      const data = await horariosService.actualizar(Number(req.params.id), req.body, req.user);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  eliminar: async (req, res, next) => {
    try {
      await horariosService.eliminar(Number(req.params.id), req.user);
      res.json({ ok: true, message: "Horario eliminado" });
    } catch (error) { next(error); }
  },

  slotsDisponibles: async (req, res, next) => {
    try {
      const { especialista_id, especialidad_id, fecha } = req.query;
      if (!especialista_id || !especialidad_id || !fecha) {
        return res.status(400).json({ ok: false, message: "especialista_id, especialidad_id y fecha requeridos" });
      }
      const data = await horariosService.slotsDisponibles(especialista_id, especialidad_id, fecha, req.user.institucion_id);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },
};
