import { rolesService } from "./servicio.js";

export const rolesController = {
  listar: async (req, res, next) => {
    try {
      const data = await rolesService.listar();
      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  },
};
