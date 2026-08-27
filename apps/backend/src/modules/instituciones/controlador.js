import { institucionesService } from "./servicio.js";
import { AppError } from "../../middleware/errorHandler.js";

export const institucionesController = {
  publicInfo: async (req, res, next) => {
    try {
      const data = await institucionesService.obtener(Number(req.params.id));
      res.json({ ok: true, data: { id: data.id, nombre: data.nombre, logo: data.logo } });
    } catch (error) { next(error); }
  },

  listarTodas: async (req, res, next) => {
    try {
      const data = await institucionesService.listarTodas();
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  miInstitucion: async (req, res, next) => {
    try {
      const data = await institucionesService.obtener(req.user.institucion_id);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  crear: async (req, res, next) => {
    try {
      const data = await institucionesService.crear(req.body);
      res.status(201).json({ ok: true, data });
    } catch (error) { next(error); }
  },

  actualizar: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const data = await institucionesService.actualizar(id, req.body);
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  subirLogo: async (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ ok: false, message: "Archivo no enviado" });
      const logoUrl = `/uploads/${req.file.filename}`;
      const id = Number(req.params.id) || req.user.institucion_id;
      const data = await institucionesService.actualizar(id, { logo: logoUrl });
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },
};
