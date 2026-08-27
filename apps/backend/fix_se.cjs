const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p['secretario_especialista'].updateMany({
  where: { especialista_id: 1, institucion_id: 1 },
  data: { especialista_id: 2 }
}).then(r => {
  console.log('Registros actualizados:', r.count);
  return p['$disconnect']();
}).catch(e => {
  console.error(e.message);
  return p['$disconnect']();
});
