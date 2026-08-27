Sistema Web de Gestión de Turnos Médicos
Documento Maestro de Desarrollo
1. OBJETIVO GENERAL
Desarrollar un sistema web para una clínica médica que permita:

* Gestión de pacientes
* Gestión de especialistas
* Gestión de obras sociales
* Gestión de turnos médicos
* Calendario médico
* Historia clínica
* Carga de estudios y archivos médicos
* Control de roles y permisos

El sistema deberá ser moderno, escalable, responsive y preparado para futuras ampliaciones.

2. STACK TECNOLÓGICO OBLIGATORIO

Frontend
* React + TypeScript
* Vite
* React Router
* Axios
* React Query o TanStack Query
* Material UI o Ant Design
* FullCalendar para agenda
* Tailwind

Backend
* Node.js
* Express.js
* JWT Authentication
* bcrypt
* Multer para archivos

Base de Datos
* MySQL

ORM RECOMENDADO
*Prisma ORM

3. ARQUITECTURA GENERAL
El proyecto debe dividirse en:

* Frontend
   /apps/frontend

* Backend (modular)
   /apps/backend/ 
   /src/moduls/ 
       paciente =>  servicio.js (el verdadero obrero, el que se conecta el modelo y hace las consultas sql)
                =>  modelo.js (donde se crean las tablas con sequelize)
                =>  controlador.js (es el pasa mano entre el servicio y la ruta)
                =>  ruta.js (con los empoind)
TODOS LOS MODULOS DEBERAN TENER LOS 4 ARCHIVOS (modelo, servicio, controlador y ruta)   
4. REQUERIMIENTOS GENERALES
El sistema debe:
* Ser responsive
* Tener arquitectura modular
* Tener control de permisos por roles
* Tener validaciones frontend y backend
* Tener manejo centralizado de errores
* Utilizar API REST
* Utilizar autenticación JWT
* Tener subida de archivos
* Tener logs básicos de auditoría

5. ROLES DEL SISTEMA
- ADMIN
Acceso total.
Puede:

* Gestionar usuarios
* Gestionar especialistas
* Gestionar pacientes
* Gestionar turnos
* Ver historias clínicas
* Ver reportes

- SECRETARIO
Puede:

* Gestionar pacientes
* Gestionar turnos
* Ver calendarios
* Reprogramar turnos

No puede:

* Ver diagnósticos privados
* Gestionar usuarios

- ESPECIALISTA
Puede:

* Ver su calendario
* Ver sus pacientes
* Cargar diagnósticos
* Subir estudios médicos
* Gestionar historia clínica

No puede:

* Gestionar usuarios
* Gestionar configuración general

6. MÓDULOS DEL SISTEMA
6.1 MÓDULO PACIENTES
Datos
* apellido
* nombre
* dni
* telefono
* fecha_nacimiento
* direccion
* email
* observaciones

Funcionalidades
* Alta
* Modificación
* Baja lógica
* Buscador
* Historial médico

Validaciones
* DNI único
* Campos obligatorios

6.2 MÓDULO OBRAS SOCIALES
Datos
* nombre
* estado

Estados
* activa
* suspendida

Funcionalidades
* ABM completo

6.3 MÓDULO ESPECIALIDADES
Datos
* nombre
* estado

Funcionalidades
* ABM completo

6.4 MÓDULO ESPECIALISTAS
Datos
* apellido
* nombre
* matricula
* telefono
* email
* estado

Relación
* múltiples especialidades

Funcionalidades
* ABM completo

6.5 OBRAS SOCIALES POR ESPECIALISTA
Cada especialista puede:
* atender múltiples obras sociales
* definir plus/adicional por consulta

Datos
* especialista
* obra_social
* plus_consulta
* estado

Reglas
* No duplicar obra social por especialista
* Permitir plus = 0

6.6 MÓDULO TURNOS
Flujo
- Paso 1
Seleccionar paciente.

- Paso 2
Seleccionar especialista.

- Paso 3
Visualizar calendario del especialista.

- Paso 4
Seleccionar fecha y hora.

- Paso 5
Seleccionar obra social.

- Paso 6
El sistema debe:
* validar si el especialista atiende esa obra social
* mostrar plus automáticamente
* mostrar importe sugerido

Paso 7
Ingresar:
* motivo consulta
* observaciones
* Estados de turno
    - pendiente
    - confirmado
    - cancelado
    - atendido

Funcionalidades
* crear turno
* editar turno
* cancelar turno
* reprogramar turno
* ver calendario
* evitar superposición horaria

6.7 CALENDARIO MÉDICO
Requerimientos
* vista diaria
* semanal
* mensual

Funcionalidades
visualizar turnos
ver disponibilidad
mover turnos
cancelar turnos

6.8 HISTORIA CLÍNICA
Solo accesible por:
especialista

admin
Funcionalidades
cargar diagnóstico
cargar observaciones
cargar tratamientos
adjuntar archivos médicos
Archivos permitidos
PDF
JPG
PNG
DOCX

6.9 MÓDULO USUARIOS
Datos
usuario
password
rol
estado
Roles
- ADMIN
- SECRETARIO
- ESPECIALISTA

Seguridad
bcrypt

JWT

middleware permisos

7. BASE DE DATOS
Tablas principales

usuarios
roles
pacientes
obras_sociales
especialidades
especialistas
especialista_especialidad
especialista_obras_sociales
turnos
historia_clinica
archivos_medicos

8. SEGURIDAD
Obligatorio
JWT

Password hash
Validaciones backend
Sanitización inputs
Middleware permisos
Protección CORS

9. INTERFAZ
Diseño
moderno

limpio
responsive
Compatible
- PC
- tablet
- celular

10. AUDITORÍA
Registrar:

usuario creador
usuario modificador
fecha creación
fecha modificación

11. DESARROLLO POR ETAPAS
IMPORTANTE:
Desarrollar estrictamente por etapas.
No avanzar a la siguiente etapa sin finalizar la anterior.

ETAPA 1 — ESTRUCTURA BASE
Objetivo
Preparar arquitectura inicial.

Backend
Express
Prisma
JWT
Configuración MySQL
Middleware
Manejo errores
Variables entorno

Frontend
React + Vite + TypeScript
Tailwind
Router
Axios
Layout principal
Login
Sistema rutas protegidas

Entregables
proyecto funcional base
login funcionando
conexión backend/frontend

ETAPA 2 — BASE DE DATOS
Objetivo
Crear estructura completa MySQL.

Tareas
Modelado Prisma

Relaciones

Foreign keys
Índices
Migraciones
Entregables
schema prisma
scripts SQL
migraciones

ETAPA 3 — AUTENTICACIÓN Y ROLES
Funcionalidades
login
logout
refresh token
middleware roles
Entregables
auth funcionando
permisos funcionando

ETAPA 4 — MÓDULO USUARIOS
Backend
CRUD usuarios.

Frontend
listado
alta
edición

ETAPA 5 — PACIENTES
Backend
CRUD completo.

Frontend
listado
filtros
formularios

ETAPA 6 — OBRAS SOCIALES
CRUD completo.

ETAPA 7 — ESPECIALIDADES
CRUD completo.

ETAPA 8 — ESPECIALISTAS
Funcionalidades
CRUD
asignar especialidades
asignar obras sociales
configurar plus

ETAPA 9 — TURNOS
Funcionalidades
crear turnos
validar disponibilidad
reprogramar
cancelar
calendario

IMPORTANTE:
No permitir turnos superpuestos.

ETAPA 10 — HISTORIA CLÍNICA
Funcionalidades
diagnósticos
observaciones
estudios médicos
archivos adjuntos

ETAPA 11 — DASHBOARD
Admin
estadísticas
métricas
Secretario
turnos diarios
Especialista
agenda diaria

ETAPA 12 — OPTIMIZACIÓN FINAL
Tareas
mejoras UX
validaciones
performance
testing
seguridad
logs

12. REGLAS IMPORTANTES PARA EL DESARROLLO
NO HACER
código mock
datos hardcodeados
lógica duplicada
componentes gigantes

HACER
código modular
reusable
escalable
tipado claro
validaciones completas

13. ENTREGABLES FINALES
Backend
código fuente
API REST completa
Frontend
código fuente React
Base de Datos
scripts SQL
migraciones
Documentación
instalación
variables entorno
deploy

14. FUTURAS AMPLIACIONES
WhatsApp
Emails automáticos
Recetas digitales
Facturación
Multi sucursal
App móvil
Videollamadas

15. SOPORTE MULTI INSTITUCIÓN (MULTI TENANT)
Objetivo
El sistema deberá permitir trabajar con múltiples instituciones/clínicas dentro de una misma plataforma.

Cada institución deberá manejar sus propios:

usuarios
especialistas
pacientes
turnos
historias clínicas
configuraciones

Las instituciones NO deben visualizar información de otras instituciones, salvo futuras funcionalidades autorizadas explícitamente.

16. MODELO MULTI TENANT
Arquitectura requerida
Implementar arquitectura multi-tenant basada en:

institucion_id

Todas las entidades principales deberán estar relacionadas a una institución.

17. TABLA INSTITUCIONES
Tabla: instituciones
Campos sugeridos:

id
nombre
razon_social
cuit
telefono
email
direccion
logo
estado
created_at
updated_at

18. ENTIDADES RELACIONADAS A INSTITUCIÓN
Todas estas tablas deberán contener:
institucion_id
Tablas afectadas
usuarios
especialistas
pacientes
turnos
historia_clinica
archivos_medicos
configuraciones
horarios_especialistas

19. OBRAS SOCIALES GLOBALES
IMPORTANTE
Las obras sociales serán globales del sistema.
NO estarán asociadas a una institución.
Esto permitirá:
reutilización
administración centralizada
evitar duplicados

20. REGLAS DE AISLAMIENTO
El sistema debe garantizar que:
Institución A
NO pueda:

ver pacientes
ver turnos
ver médicos
ver historias clínicas
de la:

Institución B
Validación obligatoria
TODAS las consultas backend deberán filtrar por:

institucion_id

21. LOGIN MULTI INSTITUCIÓN
El usuario debe pertenecer a:
una institución

El JWT debe almacenar:
usuario_id
rol
institucion_id

22. ADMINISTRACIÓN
Tipos de administradores
SUPER ADMIN
Administrador global del sistema.

Puede:
crear instituciones
administrar instituciones
acceder a todas las instituciones
soporte técnico
ADMIN INSTITUCIÓN
Administrador únicamente de su institución.

Puede:
gestionar usuarios
gestionar médicos
gestionar turnos
SOLO dentro de su institución.

23. FUTURA FUNCIONALIDAD — HISTORIAL MÉDICO COMPARTIDO
NO IMPLEMENTAR AHORA
Pero el sistema debe quedar preparado para permitir en el futuro:
compartir historias clínicas entre instituciones
compartir estudios médicos
derivaciones entre clínicas
IMPORTANTE
El acceso compartido deberá ser:
autorizado
auditado
configurable

24. CONSIDERACIONES TÉCNICAS MULTI TENANT
Backend
Todos los:
controllers
services
queries
middleware
deben trabajar utilizando:
institucion_id

Frontend
El frontend debe:

cargar datos de la institución activa
mostrar branding/logo institución
limitar navegación según permisos

25. REGLAS DE BASE DE DATOS
Índices recomendados
Agregar índices compuestos:

institucion_id + id
institucion_id + estado
Validaciones únicas
Ejemplos:

DNI único por institución
matrícula única por institución

26. ESCALABILIDAD FUTURA
El sistema debe quedar preparado para:

SaaS multi clínica
subdominios por institución
facturación por institución
módulos premium
almacenamiento separado por institución


