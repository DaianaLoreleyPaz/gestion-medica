const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p['secretario_especialista'].findMany({
  where: { institucion_id: 1 }
}).then(r => {
  console.log(JSON.stringify(r, null, 2));
  return p['$disconnect']();
}).catch(e => {
  console.error(e.message);
  return p['$disconnect']();
});
