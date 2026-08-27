# Integración WhatsApp — Documentación para n8n

## Arquitectura

Meta (Cloud API) envía los mensajes del paciente a nuestro backend y también a tu webhook de n8n. Vos (n8n) orquestás el flujo conversacional y llamás a nuestros endpoints para buscar/crear pacientes, listar especialidades/especialistas, consultar disponibilidad y crear turnos.

```
Paciente → Meta Cloud API
                ├── POST /api/whatsapp/webhook  (backend, solo ack)
                └── POST tu_webhook_n8n         (configurado en Meta Dashboard)
                                                    │
                                                    ▼
                                                n8n (flujo conversacional)
                                                    │
                                                    ▼
                              POST /api/whatsapp/n8n/*  (con API Key)
                                                    │
                                                    ▼
                                              Backend (base de datos)
```

## Base URL

```
https://tu-dominio.com/api/whatsapp
```

En desarrollo local: `http://localhost:3001/api/whatsapp`

## Autenticación

Todos los endpoints `/n8n/*` requieren el header:

```
Authorization: Bearer <api_key>
```

La `api_key` la configura el administrador de la clínica desde el panel "Mi Clínica → WhatsApp". Cada institución tiene su propia `api_key`.

### Respuesta de error de autenticación

```json
// 401 - API Key no enviada
{ "ok": false, "message": "API Key requerida" }

// 403 - API Key inválida o inactiva
{ "ok": false, "message": "API Key inválida o inactiva" }
```

---

## 1. Verificación de Webhook (Meta)

Meta exige verificar el webhook antes de enviar mensajes.

### GET /api/whatsapp/webhook

| Parámetro (query) | Tipo | Descripción |
|---|---|---|
| `hub.mode` | string | Debe ser `"subscribe"` |
| `hub.verify_token` | string | Token que el admin configuró en "Verify Token" |
| `hub.challenge` | string | Número que Meta espera que devolvamos |

**Respuesta exitosa (200):** El body es el `hub.challenge` (texto plano).

**Errores:**
- `400` - Parámetros faltantes
- `403` - verify_token inválido

### POST /api/whatsapp/webhook

Meta envía acá los mensajes entrantes. Nuestro backend solo responde `200 OK` para acusar recibo. **No procesamos el mensaje** — Meta también lo reenvía a tu webhook de n8n (configurado en el Dashboard de Meta).

```json
// Respuesta siempre
{ "ok": true }
```

---

## 2. Endpoints para n8n

### 2.1 Buscar paciente

Busca un paciente por DNI dentro de la institución.

```
POST /api/whatsapp/n8n/buscar-paciente
Content-Type: application/json
Authorization: Bearer <api_key>
```

**Request:**
```json
{
  "dni": "12345678"
}
```

**Respuesta éxito (200):**
```json
{
  "ok": true,
  "data": {
    "id": 1,
    "apellido": "García",
    "nombre": "Juan",
    "dni": "12345678",
    "telefono": null,
    "email": null
  }
}
```

**Respuesta no encontrado (404):**
```json
{
  "ok": false,
  "message": "Paciente no encontrado"
}
```

**Errores:**
- `400` - DNI no enviado: `{ "ok": false, "message": "DNI requerido" }`

---

### 2.2 Crear paciente

Registra un paciente nuevo en la institución.

```
POST /api/whatsapp/n8n/crear-paciente
Content-Type: application/json
Authorization: Bearer <api_key>
```

**Request:**
```json
{
  "apellido": "García",
  "nombre": "Juan",
  "dni": "12345678",
  "telefono": "5491155551234"
}
```

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `apellido` | string | sí | |
| `nombre` | string | sí | |
| `dni` | string | sí | Debe ser único dentro de la institución |
| `telefono` | string | no | |

**Respuesta éxito (201):**
```json
{
  "ok": true,
  "data": {
    "id": 1,
    "apellido": "García",
    "nombre": "Juan",
    "dni": "12345678",
    "telefono": "5491155551234",
    "email": null
  }
}
```

**Errores:**
- `400` - Faltan campos requeridos: `{ "ok": false, "message": "apellido, nombre y dni son requeridos" }`
- `409` - DNI duplicado: `{ "ok": false, "message": "El paciente ya existe con ese DNI" }`

---

### 2.3 Listar especialidades

Devuelve las especialidades médicas disponibles en la institución (las que tienen al menos un especialista activo).

```
GET /api/whatsapp/n8n/especialidades
Authorization: Bearer <api_key>
```

**Respuesta éxito (200):**
```json
{
  "ok": true,
  "data": [
    { "id": 1, "nombre": "Cardiología" },
    { "id": 2, "nombre": "Dermatología" },
    { "id": 3, "nombre": "Clínica Médica" }
  ]
}
```

---

### 2.4 Listar especialistas

Devuelve los especialistas de una especialidad (o todos si no se filtra).

```
GET /api/whatsapp/n8n/especialistas?especialidad_id=1
Authorization: Bearer <api_key>
```

| Parámetro (query) | Tipo | Requerido | Descripción |
|---|---|---|---|
| `especialidad_id` | number | no | Filtra por especialidad |

**Respuesta éxito (200):**
```json
{
  "ok": true,
  "data": [
    {
      "id": 1,
      "apellido": "López",
      "nombre": "María",
      "matricula": "MP 12345",
      "especialidad": "Cardiología"
    }
  ]
}
```

---

### 2.5 Disponibilidad

Devuelve los horarios libres (slots) de un especialista para una especialidad en una fecha específica.

```
GET /api/whatsapp/n8n/disponibilidad?especialista_id=1&especialidad_id=1&fecha=2026-06-15
Authorization: Bearer <api_key>
```

| Parámetro (query) | Tipo | Requerido | Descripción |
|---|---|---|---|
| `especialista_id` | number | sí | |
| `especialidad_id` | number | sí | |
| `fecha` | string | sí | Formato `YYYY-MM-DD` |

Los slots se calculan según los horarios configurados para ese especialista (día de semana, hora inicio/fin, duración del turno), descontando los turnos ya ocupados no cancelados.

**Respuesta éxito (200):**
```json
{
  "ok": true,
  "data": [
    "08:00",
    "08:30",
    "09:00",
    "09:30",
    "10:00"
  ]
}
```

Si el especialista no atiende ese día: `{ "ok": true, "data": [] }`

---

### 2.6 Crear turno

Registra un nuevo turno en el sistema (origen = whatsapp, estado = pendiente).

```
POST /api/whatsapp/n8n/crear-turno
Content-Type: application/json
Authorization: Bearer <api_key>
```

**Request:**
```json
{
  "paciente_id": 1,
  "especialista_id": 1,
  "especialidad_id": 1,
  "fecha_hora": "2026-06-15T08:30:00",
  "motivo": "Consulta por dolor de cabeza"
}
```

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `paciente_id` | number | sí | ID del paciente (obtenido de buscar/crear) |
| `especialista_id` | number | sí | ID del especialista |
| `especialidad_id` | number | sí | ID de la especialidad |
| `fecha_hora` | string | sí | ISO 8601: `YYYY-MM-DDTHH:mm:ss` |
| `motivo` | string | no | Motivo de consulta |

**Validaciones que aplica el backend:**
1. El especialista debe atender esa especialidad ese día de semana en ese horario.
2. Si el horario tiene `max_pacientes_por_dia`, se rechaza si ya se alcanzó el límite.

**Respuesta éxito (201):**
```json
{
  "ok": true,
  "data": {
    "id": 45,
    "fecha_hora": "2026-06-15T08:30:00.000Z",
    "estado": "pendiente",
    "origen": "whatsapp",
    "motivo": "Consulta por dolor de cabeza",
    "paciente": { "id": 1, "apellido": "García", "nombre": "Juan", "dni": "12345678" },
    "especialista": { "id": 1, "apellido": "López", "nombre": "María" },
    "especialidad": { "id": 1, "nombre": "Cardiología" }
  }
}
```

**Errores:**
- `400` - Horario inválido: `{ "ok": false, "message": "El especialista no atiende esa especialidad en ese horario" }`
- `400` - Límite alcanzado: `{ "ok": false, "message": "No hay más turnos disponibles para ese especialista en esa fecha" }`

---

## 3. Formato de errores generales

Todos los endpoints devuelven errores con la misma estructura:

```json
// Error de validación (400)
{ "ok": false, "message": "Descripción del error" }

// Error interno (500)
{ "ok": false, "message": "Error interno del servidor" }
```

---

## 4. Flujo conversacional esperado

Este es el flujo que debe implementar n8n:

```
1. Paciente envía DNI
       │
       ▼
2. n8n llama POST /buscar-paciente
       │
       ├── ok:true → paciente existe → paso 5
       │
       └── ok:false → n8n pregunta nombre y apellido
               │
               ▼
3. n8n llama POST /crear-paciente
       │
       ├── ok:true → paciente creado → paso 5
       │
       └── ok:false → error, volver a preguntar
               │
               ▼
4. (reintentar)
       │
       ▼
5. n8n llama GET /especialidades → muestra lista al paciente
       │
       ▼
6. Paciente elige número de especialidad
       │
       ▼
7. n8n llama GET /especialistas?especialidad_id=X
   Elige un especialista (o muestra lista)
       │
       ▼
8. n8n pide fecha al paciente
       │
       ▼
9. n8n llama GET /disponibilidad?especialista_id=X&especialidad_id=Y&fecha=Z
   Muestra horarios disponibles
       │
       ▼
10. Paciente elige horario
       │
       ▼
11. n8n llama POST /crear-turno
       │
       ▼
12. n8n confirma turno al paciente ✅
```

---

## 5. Modelo de datos relevante

### Tabla: `pacientes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | int | PK |
| apellido | string | |
| nombre | string | |
| dni | string | Único por institución |
| telefono | string? | |

### Tabla: `turnos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | int | PK |
| paciente_id | int | FK a pacientes |
| especialista_id | int | FK a especialistas |
| especialidad_id | int? | FK a especialidades |
| fecha_hora | datetime | |
| estado | string | pendiente, confirmado, llamando, en_curso, atendido, cancelado |
| origen | string | `"whatsapp"` para turnos creados desde WhatsApp |
| motivo | string? | |

### Tabla: `especialista_horarios`

| Campo | Tipo | Descripción |
|---|---|---|
| id | int | PK |
| especialista_id | int | FK |
| especialidad_id | int | FK |
| dia_semana | int | 0=domingo, 1=lunes ... 6=sábado |
| hora_inicio | string | `"08:00"` |
| hora_fin | string | `"17:00"` |
| duracion_turno | int | Minutos por turno (15, 20, 30, 45, 60) |
| max_pacientes_por_dia | int? | NULL = sin límite |

---

## 6. URLs completas de los endpoints

| Método | URL | Auth | Propósito |
|---|---|---|---|
| GET | `/api/whatsapp/webhook` | — | Verificación Meta |
| POST | `/api/whatsapp/webhook` | — | Recepción de mensajes Meta |
| POST | `/api/whatsapp/n8n/buscar-paciente` | API Key | Buscar paciente por DNI |
| POST | `/api/whatsapp/n8n/crear-paciente` | API Key | Crear paciente |
| GET | `/api/whatsapp/n8n/especialidades` | API Key | Listar especialidades |
| GET | `/api/whatsapp/n8n/especialistas` | API Key | Listar especialistas |
| GET | `/api/whatsapp/n8n/disponibilidad` | API Key | Slots disponibles |
| POST | `/api/whatsapp/n8n/crear-turno` | API Key | Crear turno |
