import { obrasSocialesService } from "./servicio.js";

export const obrasSocialesController = {
  listar: async (req, res, next) => {
    try {
      const data = await obrasSocialesService.listar();
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  obtener: async (req, res, next) => {
    try {
      const data = await obrasSocialesService.obtener(Number(req.params.id));
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  crear: async (req, res, next) => {
    try {
      const data = await obrasSocialesService.crear(req.body);
      res.status(201).json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  actualizar: async (req, res, next) => {
    try {
      const data = await obrasSocialesService.actualizar(Number(req.params.id), req.body);
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },

  eliminar: async (req, res, next) => {
    try {
      await obrasSocialesService.eliminar(Number(req.params.id));
      res.json({ ok: true, message: "Obra social suspendida" });
    } catch (error) {
      next(error);
    }
  },
};
