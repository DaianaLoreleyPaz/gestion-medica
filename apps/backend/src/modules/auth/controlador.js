import { authService } from "./servicio.js";

export const authController = {
  login: async (req, res, next) => {
    try {
      const { usuario, password, institucion_id } = req.body;

      if (!usuario || !password) {
        return res.status(400).json({
          ok: false,
          message: "usuario y password son requeridos",
        });
      }

      const result = await authService.login(usuario, password, institucion_id);
      res.json({ ok: true, ...result });
    } catch (error) {
      next(error);
    }
  },

  me: async (req, res, next) => {
    try {
      const user = await authService.me(req.user.usuario_id);
      res.json({ ok: true, data: user });
    } catch (error) {
      next(error);
    }
  },

  refreshToken: async (req, res, next) => {
    try {
      const result = await authService.refreshToken(req.user.usuario_id);
      res.json({ ok: true, ...result });
    } catch (error) {
      next(error);
    }
  },
};
