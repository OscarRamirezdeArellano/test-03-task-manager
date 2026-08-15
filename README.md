# Tareas — Task Manager 📝

Gestor de tareas personales full-stack con **autenticación**, tareas **privadas por usuario** y tablero **Kanban**. Construido con **Next.js 16 (App Router)**, **TypeScript**, **Prisma 7 + PostgreSQL**, **NextAuth** y **Tailwind CSS v4**.

> Reto **Test 03 — Task Manager**. Implementa todos los requerimientos base **y todos los extras** de la rúbrica.

---

## 🚀 Cómo correrlo

Necesitas un **Postgres**. La forma más rápida y gratuita es **Prisma Postgres** (o Neon / Supabase; también sirve un Postgres local).

```bash
npm install                 # instala y genera el cliente Prisma (postinstall)
cp .env.example .env        # completa DATABASE_URL y NEXTAUTH_SECRET
npm run db:deploy           # aplica las migraciones (prisma migrate deploy)
npm run dev                 # http://localhost:3000
```

`.env` mínimo:

```env
DATABASE_URL="postgresql://user:password@host:5432/db?sslmode=require"
NEXTAUTH_SECRET="genera-con: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
# ANTHROPIC_API_KEY="sk-ant-..."   # opcional (extra de IA)
```

> Usamos `.env` (no `.env.local`) porque el CLI de Prisma lo lee vía `prisma.config.ts`, y Next.js también lo lee. Así una sola variable sirve para ambos.

Scripts: `dev` · `build` · `start` · `lint` · `test` (Vitest) · `db:deploy`.

---

## ✅ Qué construí

### Requerimientos base

- **Autenticación** email/password con **NextAuth** (Credentials + JWT) y hash **bcrypt**. Registro e inicio de sesión.
- **CRUD completo** de tareas: crear, listar, editar (estado y campos) y eliminar.
- Cada tarea tiene **título, estado** (pendiente / en progreso / completada) y **fecha límite**.
- Tareas **privadas por usuario**: nunca ves las de otro.
- **API Routes protegidas**: sin sesión → `401`; tocar una tarea ajena → `404`.
- **Schema de Prisma con migraciones** incluidas en el repo (`prisma/migrations`).

### Extras (todos)

- **Filtrar** por estado y por vencidas, más búsqueda por título.
- **Drag & drop estilo Kanban** (HTML5 nativo, sin dependencias) para cambiar el estado.
- **Badges/aviso de tareas vencidas** (banner que lleva al filtro).
- **Optimistic UI**: crear, mover, editar y borrar se reflejan al instante y **revierten** si el servidor falla.
- **Tests** (Vitest) de la validación y la lógica de fechas que respaldan los API routes.
- **Deploy con base de datos en la nube** (Prisma Postgres).
- **Feature de IA**: botón "✨ Sugerir" que genera una descripción a partir del título (degrada con gracia sin API key).

---

## 🧠 Decisiones técnicas y trade-offs

**Prisma 7 con driver adapter.** Prisma 7 ya no lee la URL desde el `schema` y requiere un _driver adapter_ en runtime. Uso `@prisma/adapter-pg`, lo que hace la app **portable a cualquier Postgres** (Prisma Postgres, Neon, Supabase o local) sin acoplarme a un proveedor.

**Postgres en vez de SQLite.** El reto permite SQLite, pero el objetivo es que **corra en Vercel**, y el filesystem serverless es efímero: SQLite no persistiría. Postgres gestionado es la opción correcta y "suma puntos" según la rúbrica.

**API Routes protegidas (no Server Actions) para las mutaciones.** El requerimiento pide explícitamente _"API Routes correctamente protegidas"_, así que expongo un CRUD REST (`/api/tasks`, `/api/tasks/[id]`) con verificación de sesión y de **propiedad** en cada operación. Server Actions habrían servido igual; elegí REST por el requisito y porque da un borde limpio para el **optimistic UI** del cliente. La lectura inicial del dashboard sí se hace en el servidor (SSR) por rendimiento.

**Seguridad por diseño.** El `userId` **siempre** sale de la sesión, nunca del body. Las operaciones sobre una tarea usan `findFirst({ where: { id, userId } })` o `deleteMany({ where: { id, userId } })`: si la tarea no es tuya, responde **404** (no 403) para no filtrar siquiera su existencia. Las contraseñas se guardan como hash bcrypt y nunca se devuelven.

**JWT en lugar de sesiones en DB.** Con Credentials, la estrategia JWT evita tablas de sesión y simplifica el modelo. El `id` del usuario viaja en el token y se expone tipado en `session.user.id` (augment de tipos en `types/next-auth.d.ts`).

**Optimistic UI con reversión.** Cada mutación aplica el cambio de inmediato guardando un _snapshot_; si la API falla, revierte y muestra el error. Se siente instantáneo sin mentirle al usuario.

**Drag & drop sin dependencias.** El Kanban usa la API nativa de HTML5 (`draggable` + `dataTransfer`). Además, cada tarjeta tiene un `<select>` de estado como alternativa **accesible** por teclado.

**Fechas consistentes en UTC.** Las fechas límite se normalizan a fin de día en UTC para que el ida-y-vuelta input↔almacenamiento no corra el día por zona horaria (hay un test que lo cubre).

---

## 🔮 Qué haría con más tiempo

- **Tests de integración** de los API routes contra una base de datos de prueba (Testcontainers) y E2E con Playwright.
- **Paginación / orden** configurable y subtareas o etiquetas.
- **Confirmaciones y toasts** más pulidos en vez de `confirm()` nativo, y deshacer (undo) al eliminar.
- **Refresco de sesión / expiración** y "recordarme"; verificación de email.
- **DnD accesible** con `@dnd-kit` (teclado + lector de pantalla) manteniendo el fallback actual.
- **Rate limiting** en registro/login para mitigar fuerza bruta.

---

## 🗂 Estructura

```
prisma/
  schema.prisma            # User + Task + enum TaskStatus (provider postgresql)
  migrations/              # migración init incluida
app/
  page.tsx                 # enruta según sesión
  login/ · register/       # páginas de auth (redirigen si ya hay sesión)
  dashboard/page.tsx       # protegida; SSR de las tareas
  api/
    auth/[...nextauth]/    # handler de NextAuth
    register/              # alta de usuario (bcrypt)
    tasks/ · tasks/[id]/   # CRUD protegido + verificación de propiedad
    tasks/suggest/         # extra IA (descripción automática)
components/                # TaskBoard, KanbanBoard, TaskCard, EditTaskDialog, forms…
lib/
  auth.ts · session.ts     # NextAuth + helpers de sesión
  prisma.ts                # singleton con driver adapter (pg)
  validation.ts            # esquemas zod (auth + tareas)
  tasks.ts · date.ts       # DTOs/consulta + utilidades de fecha (testeadas)
  task-status.ts           # estados + metadatos de UI (fuente única)
types/next-auth.d.ts       # augment de tipos de sesión
```

---

## ☁️ Deploy

Desplegado en Vercel con **Neon (Serverless Postgres)** vía la integración de Storage de Vercel (que inyecta `DATABASE_URL`). Variables de entorno del proyecto: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` (y opcional `ANTHROPIC_API_KEY`). Las migraciones se aplicaron con `npm run db:deploy` (`prisma migrate deploy`) contra la base de producción.

**URL:** https://test-03-task-manager.vercel.app

> Regístrate con cualquier email/contraseña (mín. 8 caracteres) para probar; los datos son privados por usuario.
