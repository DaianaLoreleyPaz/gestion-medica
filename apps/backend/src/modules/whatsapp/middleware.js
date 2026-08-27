import prisma from "../../config/db.js";

export const validateApiKey = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ ok: false, message: "API Key requerida" });
    }

    const apiKey = authHeader.split(" ")[1];
    const config = await prisma.whatsapp_config.findUnique({ where: { api_key: apiKey } });

    if (!config || config.estado !== "activa") {
      return res.status(403).json({ ok: false, message: "API Key inválida o inactiva" });
    }

    req.institucion_id = config.institucion_id;
    req.whatsapp_config = config;
    next();
  } catch (error) {
    return res.status(500).json({ ok: false, message: "Error al validar API Key" });
  }
};
