import { whatsappService } from "./servicio.js";

export const whatsappController = {
  // GET /api/whatsapp/webhook - Meta verification
  verificarWebhook: async (req, res, next) => {
    try {
      const challenge = await whatsappService.verificarWebhook(req.query);
      res.status(200).send(challenge);
    } catch (error) { next(error); }
  },

  // POST /api/whatsapp/webhook - Receive messages from Meta
  recibirMensaje: async (req, res, next) => {
    try {
      const result = await whatsappService.procesarMensaje(req.body);
      res.status(200).json({ ok: true });
    } catch (error) { next(error); }
  },

  // POST /api/whatsapp/n8n/buscar-paciente
  buscarPaciente: async (req, res, next) => {
    try {
      const { dni } = req.body;
      if (!dni) return res.status(400).json({ ok: false, message: "DNI requerido" });
      const paciente = await whatsappService.buscarPaciente(req.institucion_id, dni);
      if (!paciente) return res.status(404).json({ ok: false, message: "Paciente no encontrado" });
      res.json({ ok: true, data: paciente });
    } catch (error) { next(error); }
  },

  // POST /api/whatsapp/n8n/crear-paciente
  crearPaciente: async (req, res, next) => {
    try {
      const paciente = await whatsappService.crearPaciente(req.institucion_id, req.body);
      res.status(201).json({ ok: true, data: paciente });
    } catch (error) { next(error); }
  },

  // GET /api/whatsapp/n8n/especialidades
  listarEspecialidades: async (req, res, next) => {
    try {
      const especialidades = await whatsappService.listarEspecialidades(req.institucion_id);
      res.json({ ok: true, data: especialidades });
    } catch (error) { next(error); }
  },

  // GET /api/whatsapp/n8n/especialistas
  listarEspecialistas: async (req, res, next) => {
    try {
      const { especialidad_id } = req.query;
      const especialistas = await whatsappService.listarEspecialistas(req.institucion_id, especialidad_id);
      res.json({ ok: true, data: especialistas });
    } catch (error) { next(error); }
  },

  // GET /api/whatsapp/n8n/disponibilidad
  disponibilidad: async (req, res, next) => {
    try {
      const { especialista_id, especialidad_id, fecha } = req.query;
      if (!especialista_id || !especialidad_id || !fecha) {
        return res.status(400).json({ ok: false, message: "especialista_id, especialidad_id y fecha requeridos" });
      }
      const slots = await whatsappService.disponibilidad(req.institucion_id, especialista_id, especialidad_id, fecha);
      res.json({ ok: true, data: slots });
    } catch (error) { next(error); }
  },

  // POST /api/whatsapp/n8n/crear-turno
  crearTurno: async (req, res, next) => {
    try {
      const turno = await whatsappService.crearTurno(req.institucion_id, req.body);
      res.status(201).json({ ok: true, data: turno });
    } catch (error) { next(error); }
  },

  // GET /api/whatsapp/config - Frontend: get config for current institution
  getConfig: async (req, res, next) => {
    try {
      const config = await whatsappService.getConfig(req.user.institucion_id);
      if (!config) return res.json({ ok: true, data: null });
      res.json({ ok: true, data: config });
    } catch (error) { next(error); }
  },

  // PUT /api/whatsapp/config - Frontend: save config for current institution
  saveConfig: async (req, res, next) => {
    try {
      const config = await whatsappService.saveConfig(req.user.institucion_id, req.body);
      res.json({ ok: true, data: config });
    } catch (error) { next(error); }
  },
};
