import { secretarioEspecialistaService } from "./servicio.js";

export const secretarioEspecialistaController = {
  misSecretarios: async (req, res, next) => {
    try {
      const data = await secretarioEspecialistaService.misSecretariosPorUsuario(
        req.user.id, req.user.institucion_id
      );
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  misEspecialistas: async (req, res, next) => {
    try {
      const data = await secretarioEspecialistaService.misEspecialistas(
        req.user.id, req.user.institucion_id
      );
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },

  crear: async (req, res, next) => {
    try {
      const { secretario_id } = req.body;
      if (!secretario_id) return res.status(400).json({ ok: false, message: "secretario_id requerido" });

      const esp = await secretarioEspecialistaService.encontrarEspecialistaPorUsuario(
        req.user.id, req.user.institucion_id
      );
      if (!esp) return res.status(404).json({ ok: false, message: "Perfil de especialista no encontrado" });

      const data = await secretarioEspecialistaService.crear({
        especialista_id: esp.id,
        secretario_id,
        institucion_id: req.user.institucion_id,
      });
      res.status(201).json({ ok: true, data });
    } catch (error) { next(error); }
  },

  toggleEstado: async (req, res, next) => {
    try {
      const { secretario_id } = req.body;
      if (!secretario_id) return res.status(400).json({ ok: false, message: "secretario_id requerido" });

      const esp = await secretarioEspecialistaService.encontrarEspecialistaPorUsuario(
        req.user.id, req.user.institucion_id
      );
      if (!esp) return res.status(404).json({ ok: false, message: "Perfil de especialista no encontrado" });

      const data = await secretarioEspecialistaService.toggleEstado(esp.id, secretario_id);
      res.json({ ok: true, data, message: "Estado actualizado" });
    } catch (error) { next(error); }
  },

  actualizarPrecios: async (req, res, next) => {
    try {
      const { especialista_id } = req.params;
      const data = await secretarioEspecialistaService.actualizarPrecios(
        Number(especialista_id), req.user.id, req.user.institucion_id, req.body
      );
      res.json({ ok: true, data });
    } catch (error) { next(error); }
  },
};
