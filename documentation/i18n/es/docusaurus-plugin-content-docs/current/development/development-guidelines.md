# Referencia de desarrollo {/* #development-reference */}

## Organización del código {/* #code-organisation */}

- **Componentes**: `src/components/` con subdirectorios:
  - `ui/` - componentes de shadcn/ui y elementos de interfaz reutilizables
  - `dashboard/` - Componentes específicos del panel
  - `settings/` - Componentes de la página de Configuración
  - `server-details/` - Componentes de la página de detalles del Servidor
- **Rutas de API**: `src/app/api/` con estructura de endpoints RESTful (consulte la [Referencia de API](../api-reference/overview))
- **Base de datos**: SQLite con better-sqlite3, utilidades en `src/lib/db-utils.ts`, migraciones en `src/lib/db-migrations.ts`
- **Tipos**: interfaces de TypeScript en `src/lib/types.ts`
- **Configuración**: configuraciones Predeterminada en `src/lib/default-config.ts`
- **Servicio Cron**: `src/cron-service/` (se ejecuta en el Puerto 8667 en desarrollo, 9667 en producción)
- **Scripts**: scripts de utilidad en el directorio `scripts/`
- **Seguridad**: protección CSRF en `src/lib/csrf-middleware.ts`, utilice el middleware `withCSRF` para endpoints protegidos

## Pruebas y depuración {/* #testing--debugging */}

- Generación de datos de prueba: `pnpm generate-test-data --servers=N`
- Pruebas de notificaciones: endpoint `/api/notifications/test`
- Comprobaciones de estado de Cron: `curl http://localhost:8667/health` o `curl http://localhost:8666/api/cron/health`
- Pruebas de Copia de seguridad atrasada: **Configuración → Supervisión de copia de seguridad** (**Probar copias de seguridad atrasadas**), o `POST /api/notifications/check-overdue` con autenticación
- Modo de desarrollo: registro detallado y almacenamiento de archivos JSON
- Mantenimiento de base de datos: utilice el menú de Mantenimiento de base de datos para operaciones de limpieza
- Comprobaciones previas: `scripts/pre-checks.sh` para solucionar problemas de inicio

## Referencias de desarrollo {/* #development-references */}

- Endpoints de API: consulte [Referencia de API](../api-reference/overview)
- Esquema de base de datos: consulte [Esquema de base de datos](database)
- Siga los patrones en `src/lib/db-utils.ts` para operaciones de base de datos

## Frameworks y bibliotecas {/* #frameworks--libraries */}

:::info
Para ver las versiones exactas, consulte [`package.json`](https://github.com/wsj-br/duplistatus/blob/master/package.json) (`dependencies`, `devDependencies`, `engines` y `packageManager`). La lista a continuación es deliberadamente ligera en cuanto a versiones para que siga siendo precisa tras las actualizaciones de dependencias.
:::

### Entorno de ejecución y gestión de paquetes {/* #runtime--package-management */}
- Node.js (consulte `engines.node`)
- pnpm (aplicado mediante el script `preinstall`; consulte `engines.pnpm` / `packageManager`)

### Frameworks y bibliotecas principales {/* #core-frameworks--libraries */}
- Next.js (App Router)
- React y React-DOM
- Radix UI (primitivas de `@radix-ui/react-*`)
- Tailwind CSS v4 + tailwindcss-animate
- better-sqlite3
- Recharts, react-day-picker, react-hook-form, react-datepicker
- lucide-react, clsx, class-variance-authority
- date-fns, uuid
- bcrypt
- express (servicio cron), node-cron
- nodemailer, qrcode
- `@css-inline/css-inline` (inlining de CSS para correo electrónico)
- ai-i18n-tools, i18next, react-i18next (pipeline de traducción de IU y documentación)

### Comprobación de tipos y Linting {/* #type-checking--linting */}
- TypeScript (modo estricto)
- TSX (para ejecutar scripts de TypeScript)
- ESLint (configuración plana `eslint.config.mjs` + `eslint-config-next`; ejecutar mediante `pnpm lint` → `eslint .`)
- webpack

### Build & Deployment {/* #build--deployment */}
- Salida standalone de Next.js (`output: 'standalone'`) con punto de entrada de contenedor que inicia `server.js`. El rastreo de archivos sigue ejecutándose para la imagen de tiempo de ejecución de Docker; `outputFileTracingExcludes` en `next.config.ts` elimina los paquetes exclusivos de compilación (webpack, binarios nativos del compilador SWC, esbuild, minificadores de CSS) y los prebuilds de `better-sqlite3` que no son de Linux y los binarios de css-inline. No excluya `@swc/helpers`, `sharp`, los prebuilds de sqlite para Linux ni los binarios nativos de css-inline para Linux.
- Docker (base node:alpine) con compilaciones multiarquitectura (AMD64, ARM64). La imagen compila solo la aplicación Next.js (no el sitio de Docusaurus); la versión de pnpm se toma de `packageManager` en `package.json`
- Flujos de trabajo de GitHub Acciones para CI/CD
- Inkscape para logotipos e imágenes
- Docusaurus para la documentación
- Greenfish Icon Editor para iconos

### Configuración del proyecto {/* #project-configuration */}
- `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`
- `pnpm-workspace.yaml`, `components.json` (shadcn/ui)

## Características del Sistema {/* #system-features */}

- **Servicio Cron**: Servicio independiente para tareas programadas, iniciado por `docker-entrypoint.sh` en despliegues de Docker
- **Notificaciones**: Integración con ntfy.sh y correo electrónico SMTP (nodemailer), Plantillas configurables
- **Actualización automática**: Actualización automática configurable para el panel y las páginas de detalles
