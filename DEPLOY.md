# Deploy en Hostinger — Guia paso a paso

## 1. Subir archivos
Subir toda la carpeta del proyecto al servidor via File Manager de Hostinger o FTP.
Ruta recomendada: `/home/USUARIO/gestion-medica/`

## 2. Instalar Node.js
En el panel de Hostinger > Advanced > Terminal, o via SSH:
```bash
# Verificar node
node -v
# Si no esta, usar nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
```

## 3. Configurar variables de entorno
```bash
cd apps/backend
cp .env.production .env
# Editar .env con nano o el File Manager
nano .env
```

Cambiar:
- `USUARIO` → tu usuario MySQL de Hostinger
- `CONTRASENA` → tu contrasena MySQL
- `JWT_SECRET` → una clave secreta larga y unica

Ejemplo:
```
DATABASE_URL="mysql://u123456789_clinica:MiClaveSegura@localhost:3306/u123456789_gestion_medica"
JWT_SECRET="xK9#mP2$vL8nQ4wR7jB3eT6yU1iA5oD0"
JWT_EXPIRES_IN="8h"
PORT=3001
```

## 4. Instalar dependencias
```bash
cd /home/USUARIO/gestion-medica
npm install
cd apps/backend && npm install
cd ../frontend && npm install
```

## 5. Generar Prisma Client y migrar
```bash
cd apps/backend
npx prisma generate
npx prisma migrate deploy
```

## 6. Crear tablas de roles (si es primera vez)
```bash
node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
async function main() {
  await p.roles.createMany({ data: [
    { nombre: 'ADMIN' },
    { nombre: 'SECRETARIO' },
    { nombre: 'ESPECIALISTA' }
  ], skipDuplicates: true });
  console.log('Roles creados');
}
main().then(() => p.\$disconnect());
"
```

## 7. Build del frontend
```bash
cd /home/USUARIO/gestion-medica
npm run build
```
Esto genera los archivos estaticos en `apps/backend/public/`

## 8. Iniciar el servidor
```bash
cd apps/backend
node src/server.js &
```

Para que siga corriendo despues de cerrar la terminal:
```bash
nohup node src/server.js > ../../server.log 2>&1 &
```

## 9. Verificar
Abrir en el navegador: `http://TU-DOMINIO:3001/api/health`
Deberia devolver: `{"ok":true,"message":"API funcionando"}`

## 10. Configurar dominio (opcional)
En Hostinger > Websites > Manage > Node.js:
- Si Hostinger soporta Node.js natively, configurar la app en el panel
- Si no, usar el dominio con el puerto: `http://tudominio.com:3001`

## Archivos que se suben
```
gestion-medica/
├── package.json              (root)
├── apps/
│   ├── backend/
│   │   ├── .env              (configurar con credenciales reales)
│   │   ├── package.json
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── public/           (generado por npm run build)
│   │   └── src/
│   │       └── server.js
│   └── frontend/
│       ├── package.json
│       ├── vite.config.ts
│       └── src/
```

## NO subir
- `node_modules/`
- `.env` local (solo `.env.production` como referencia)
- `apps/backend/public/` (se genera con build)
- `*.log`
