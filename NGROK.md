# Acceso remoto con ngrok — Guia

## Problema
`localhost` solo funciona en tu computadora. Otra persona en otra direccion
no puede acceder a `http://localhost:5173`.

## Solucion: ngrok
ngrok crea una URL publica temporal que redirige a tu computadora.

---

## PASO 1: Instalar ngrok

### Windows
Descargar de: https://ngrok.com/download
O con chocolatey:
```powershell
choco install ngrok
```

### Configurar tu token (una sola vez)
```powershell
ngrok config add-authtonken TU_TOKEN_DE_NGROK
```
(Registrarse gratis en https://ngrok.com para obtener el token)

---

## PASO 2: Dos formas de usar

### Opcion A: Solo backend (Produccion simulada) — RECOMENDADO

Esto builda el frontend, lo mete dentro del backend, y ngrok expone TODO
en una sola URL. La otra persona ve el sistema completo.

```powershell
# Terminal 1: Buildear frontend + correr backend en modo produccion
npm run ngrok

# Terminal 2: Exponer ngrok
ngrok http 3001
```

ngrok mostrara algo como:
```
Forwarding  https://abc123.ngrok-free.app -> http://localhost:3001
```

Esa URL (`https://abc123.ngrok-free.app`) es la que le pasas a la otra persona.

### Opcion B: Desarrollo (2 puertos)

Si queres seguir en modo dev y que la otra persona tambien vea cambios en
tiempo real:

```powershell
# Terminal 1: Backend
cd apps/backend
npm run dev

# Terminal 2: Frontend
cd apps/frontend
npm run dev

# Terminal 3: Exponer ambos
ngrok http 5173 --scheme=https
ngrok http 3001 --scheme=https
```

ngrok te dara 2 URLs. La del frontend es la que le pasas a la otra persona.

IMPORTANTE: En este caso, el frontend en la otra persona NO va a poder
hacer requests al backend porque el proxy de Vite solo funciona en tu
computadora. Necesitaria configurar manualmente la URL del backend.

**Por eso la Opcion A es mejor.**

---

## PASO 3: Lo que le pasas a la otra persona

Con la Opcion A, le mandas UNA URL:
```
https://abc123.ngrok-free.app
```

Ella entra, le pide usuario y contraseña, y usa el sistema normalmente.

Si el especialista necesita acceder, tambien usa esa misma URL.

---

## LIMITACIONES

- La URL de ngrok cambia cada vez que reinicias ngrok (a menos que tengas
  un plan pago)
- Si cerras la terminal, la URL se muere
- ngrok gratis tiene limite de conexiones simultaneas
- Para uso prolongado, subir a productivo (Hostinger) es mejor

---

## RESUMEN RAPIDO

```powershell
# Instalar ngrok (una vez)
choco install ngrok
ngrok config add-authtoken TU_TOKEN

# Cada vez que quieras compartir:
npm run ngrok        # Terminal 1
ngrok http 3001      # Terminal 2
```

Copiar la URL que muestra ngrok y mandarla a la otra persona.
