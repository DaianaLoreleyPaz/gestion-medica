import prisma from "../src/config/db.js";
import bcrypt from "bcrypt";

async function main() {
  const existing = await prisma.usuarios.findFirst({ where: { usuario: "superadmin" } });
  if (existing) {
    console.log("Seed ya ejecutado anteriormente");
    return;
  }

  const upsertRole = async (nombre, descripcion) =>
    prisma.roles.upsert({ where: { nombre }, update: { descripcion }, create: { nombre, descripcion } });

  const roleSuperAdmin = await upsertRole("SUPER_ADMIN", "Administración global del sistema");
  const roleAdmin = await upsertRole("ADMIN", "Acceso total al sistema por institución");
  const roleSecretario = await upsertRole("SECRETARIO", "Gestión de pacientes y turnos");
  const roleEspecialista = await upsertRole("ESPECIALISTA", "Atención médica e historia clínica");
  console.log(`Roles: SUPER_ADMIN(${roleSuperAdmin.id}) ADMIN(${roleAdmin.id}) SECRETARIO(${roleSecretario.id}) ESPECIALISTA(${roleEspecialista.id})`);

  let institucion = await prisma.instituciones.findFirst({ where: { cuit: "30-12345678-9" } });
  if (!institucion) {
    institucion = await prisma.instituciones.create({
      data: {
        nombre: "Clínica Central",
        razon_social: "Clínica Central S.A.",
        cuit: "30-12345678-9",
        telefono: "123456789",
        email: "contacto@clinicacentral.com",
        direccion: "Av. Principal 123",
      },
    });
  }
  console.log(`Institución: ${institucion.nombre} (id:${institucion.id})`);

  const hash = await bcrypt.hash("superadmin", 10);
  await prisma.usuarios.create({
    data: { usuario: "superadmin", password: hash, rol_id: roleSuperAdmin.id, institucion_id: institucion.id, nombre: "Super", apellido: "Admin" },
  });
  console.log("SUPER_ADMIN: superadmin / superadmin");

  const adminExists = await prisma.usuarios.findFirst({ where: { usuario: "admin", institucion_id: institucion.id } });
  if (!adminExists) {
    const password = await bcrypt.hash("admin123", 10);
    await prisma.usuarios.create({
      data: { usuario: "admin", password, rol_id: roleAdmin.id, institucion_id: institucion.id, nombre: "Admin", apellido: "Central" },
    });
    console.log("ADMIN: admin / admin123");
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
