const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.especialistas.findMany({
  where: { institucion_id: 1 },
  select: { id: true, nombre: true, apellido: true, usuario_id: true }
}).then(r => {
  console.log(JSON.stringify(r, null, 2));
  return p['$disconnect']();
}).catch(e => {
  console.error(e.message);
  return p['$disconnect']();
});
