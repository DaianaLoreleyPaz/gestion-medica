import { rolesModel } from "./modelo.js";

export const rolesService = {
  listar: async () => {
    return rolesModel.findAll();
  },
};
