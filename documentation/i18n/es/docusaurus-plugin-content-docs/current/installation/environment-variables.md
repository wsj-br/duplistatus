# Variables de entorno {/* #environment-variables */}

La aplicación admite las siguientes variables de entorno para la configuración:

| Variable                  | Descripción                                                                                 | Predeterminada                    |
|---------------------------|---------------------------------------------------------------------------------------------|:---------------------------|
| `PORT`                    | Puerto para la aplicación web principal                                                           | `9666`                     |
| `CRON_PORT`               | Puerto para el servicio cron (programación). Si está No establecido, Usos `PORT + 1`                                      | `9667`                     |
| `CRON_BIND_HOST`          | Dirección en la que escucha el servicio cron. La dirección de bucle local (loopback) es la Predeterminada, por lo que la API de control no está expuesta.          | `127.0.0.1`                |
| `CRON_SERVICE_SECRET`     | Se requiere un secreto compartido para mutar las rutas de cron-service cuando el servicio no está vinculado a loopback. El proxy de Next.js lo reenvía como `X-Cron-Service-Secret`. | sin establecer (requerido si no es loopback) |
| `NODE_ENV`                | Entorno de Node.js (`development` o `production`)                                         | `production`               |
| `NEXT_TELEMETRY_DISABLED` | Desactivar la telemetría de Next.js (configurar en Activado en todos los scripts de Next.js y en Docker) | `1` |
| `TZ`                      | Zona horaria para la aplicación                                                                | `Europe/London`            |
| `PWD_ENFORCE`             | Establézcalo en `false` para desactivar los requisitos de complejidad de la Contraseña (mayúsculas, minúsculas, números). | Aplicado (validación completa) |
| `PWD_MIN_LEN`             | Longitud mínima de la Contraseña en caracteres (siempre aplicada)                                    | `8`                        |
| `IP_TRUSTED_PROXIES`      | CIDR separados por comas de proxies inversos autorizados para establecer `X-Forwarded-For`                   | sin establecer                      |
| `ADMIN_IP_ALLOWLIST_ENABLED` | Invalidar el indicador de habilitación de la Lista blanca de IP de Administración (`true` / `false`) | sin establecer (usar Configuración) |
| `ADMIN_IP_ALLOWLIST`      | CIDR separados por comas para la Interfaz de administración                                               | sin establecer                      |
| `EXTERNAL_API_IP_ALLOWLIST_ENABLED` | Habilitar la marca de anulación de la lista de permitidos de la API externa (`true` / `false`) | sin establecer (usar Configuración) |
| `EXTERNAL_API_IP_ALLOWLIST` | CIDR separados por comas para `/api/upload`, `/api/summary` y `/api/lastbackup*` | sin establecer |
| `DUPLISTATUS_PUBLIC_URL`    | URL base pública de la interfaz web de duplistatus (sin barra diagonal al final). Cuándo se establece, anula la **URL del panel público** de Configuración → Resumen diario y los correos electrónicos de Resumen diario incluyen `{duplistatus_link}`. Cuándo no se establece, se utiliza el ajuste Guardado; si este también está vacío, no se añade ningún enlace al panel. | unset                      |

`NEXT_TELEMETRY_DISABLED=1` se establece mediante la imagen de Docker y mediante `pnpm build`, `pnpm build-local`, `pnpm start`, `pnpm start-local` y `pnpm dev`, por lo que Next.js no recopila telemetría anónima de la CLI. Cuándo utilice un nuevo entorno de desarrollo o compile desde el código fuente, persista también la exclusión en su configuración de usuario, ejecute `npx next telemetry disable`.
