import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.ethereal.email",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
});

export async function sendVerificacionEmail(email, codigo, nombre) {
  if (!email) return;
  try {
    await transporter.sendMail({
      from: `"Sistema de Turnos" <${process.env.SMTP_FROM || "noreply@clinica.com"}>`,
      to: email,
      subject: "Código de verificación",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; text-align: center;">
          <h2>Verificá tu email</h2>
          <p>Hola ${nombre}, tu código de verificación es:</p>
          <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">${codigo}</div>
          <p style="color: #6b7280;">Este código expira en 10 minutos.</p>
        </div>
      `,
    });
  } catch (err) {
    console.warn("[EMAIL] No se pudo enviar código de verificación a", email, err.message);
  }
}

export async function sendBienvenidaEspecialista(email, nombre, institucionNombre) {
  if (!email) return;

  try {
    await transporter.sendMail({
      from: `"${institucionNombre}" <${process.env.SMTP_FROM || "noreply@clinica.com"}>`,
      to: email,
      subject: `Bienvenido a ${institucionNombre}`,
      html: `
        <h2>¡Bienvenido/a, Dr/a. ${nombre}!</h2>
        <p>Te damos la bienvenida a <strong>${institucionNombre}</strong>.</p>
        <p>Ya forms parte de nuestro equipo de especialistas. Podés acceder al sistema para gestionar tus turnos, ver tus pacientes y mucho más.</p>
        <p>Saludos cordiales,<br/>El equipo de ${institucionNombre}</p>
      `,
    });
  } catch (err) {
    console.warn("[EMAIL] No se pudo enviar email a", email, err.message);
  }
}

function formatFechaHora(fecha_hora) {
  const d = new Date(fecha_hora);
  const dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `${dias[d.getDay()]} ${d.getDate()} de ${meses[d.getMonth()]} a las ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export async function sendTurnoConfirmacion(turno, institucion) {
  const email = turno.paciente?.email;
  if (!email) return;

  const instNombre = institucion?.nombre || "la clínica";
  const instDireccion = institucion?.direccion || "";
  const especialistaNombre = `Dr/a. ${turno.especialista?.apellido}, ${turno.especialista?.nombre}`;
  const especialidadNombre = turno.especialidad?.nombre || "Consulta";
  const fechaFormateada = formatFechaHora(turno.fecha_hora);

  try {
    await transporter.sendMail({
      from: `"${instNombre}" <${process.env.SMTP_FROM || "noreply@clinica.com"}>`,
      to: email,
      subject: `Turno confirmado con ${turno.especialista?.apellido}, ${turno.especialista?.nombre}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">Turno confirmado</h2>
          </div>
          <div style="padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
            <p>Hola <strong>${turno.paciente.nombre}</strong>,</p>
            <p>Tu turno ha sido confirmado.</p>
            <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
              <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; color: #6b7280;">Profesional</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: 500;">${especialistaNombre}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; color: #6b7280;">Servicio</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: 500;">${especialidadNombre}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; color: #6b7280;">Fecha y hora</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: 500;">${fechaFormateada}</td></tr>
              <tr><td style="padding: 8px; color: #6b7280;">Dirección</td><td style="padding: 8px; font-weight: 500;">${instDireccion}</td></tr>
            </table>
            <p style="color: #6b7280; font-size: 14px;">Si no podés asistir, por favor cancelá con la mayor antelación posible contactando al consultorio.</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;">
            <p style="color: #9ca3af; font-size: 12px; text-align: center;">${instNombre} — Este mensaje fue enviado automáticamente.</p>
          </div>
        </div>
      `,
    });
  } catch (err) {
    console.warn("[EMAIL] No se pudo enviar confirmación a", email, err.message);
  }
}
