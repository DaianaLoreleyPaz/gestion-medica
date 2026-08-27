import prisma from "../../config/db.js";

export const whatsappModel = {
  findByInstitucion: async (institucion_id) => {
    return prisma.whatsapp_config.findUnique({
      where: { institucion_id },
    });
  },

  findByPhoneNumberId: async (phone_number_id) => {
    return prisma.whatsapp_config.findFirst({
      where: { whatsapp_number_id: phone_number_id, estado: "activa" },
    });
  },

  upsert: async (institucion_id, data) => {
    return prisma.whatsapp_config.upsert({
      where: { institucion_id },
      create: { institucion_id, ...data },
      update: data,
    });
  },
};
