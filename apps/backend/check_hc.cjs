const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.historia_clinica.findMany({
  where: { institucion_id: 1 },
  include: { archivos_medicos: true },
  orderBy: { created_at: 'desc' },
  take: 5
}).then(r => {
  console.log(JSON.stringify(r, null, 2));
  return p['$disconnect']();
}).catch(e => {
  console.error(e.message);
  return p['$disconnect']();
});
