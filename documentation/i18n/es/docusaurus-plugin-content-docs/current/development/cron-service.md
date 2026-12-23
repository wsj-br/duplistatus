# Servicio Cron {/* #cron-service */}

La aplicación incluye un servicio cron independiente para gestionar las tareas programadas:

## Iniciar el servicio cron en modo desarrollo {/* #start-cron-service-in-development-mode */}

`pnpm dev` ya inicia el servicio cron junto con Next.js. Para ejecutar cron por separado (por ejemplo, en un segundo terminal):

```bash
pnpm cron:dev
```

## Iniciar el servicio cron en modo producción {/* #start-cron-service-in-production-mode */}

```bash
pnpm cron:start
```

## Iniciar el servicio cron localmente (para pruebas) {/* #start-cron-service-locally-for-testing */}

```bash
pnpm cron:start-local
```

El servicio cron se ejecuta en un puerto separado (8667 en desarrollo, 9667 en producción) y maneja tareas programadas como notificaciones de copia de seguridad atrasadas. El puerto se puede configurar usando la variable de entorno `CRON_PORT`.

El servicio cron incluye:
- **Health check endpoint**: `/health` - Devuelve el estado del servicio y las tareas activas
- **Manual task triggering**: `POST /trigger/:taskName` - Ejecuta manualmente las tareas programadas. La tarea `daily-summary-dispatch` se rechaza en esta ruta; utilice Configuración → Resumen diario **Enviar resumen ahora** en su lugar
- **Task management**: `POST /start/:taskName` y `POST /stop/:taskName` - Controla tareas individuales
- **Recarga de configuración**: `POST /reload-config` - Recarga la configuración desde la base de datos
- **Reinicio automático**: El servicio se reinicia automáticamente si falla (gestionado por `docker-entrypoint.sh` en implementaciones de Docker)
- **Modo de vigilancia**: El modo de desarrollo incluye la vigilancia de archivos para reinicios automáticos ante cambios en el código
- **Supervisión de copia de seguridad atrasada**: Comprobación y notificación automatizada de copias de seguridad atrasadas (se ejecuta cada 10 minutos de forma Predeterminada)
- **Envío de Resumen diario**: Envía la instantánea del Estado Actual una vez al día a la Hora de Resumen diario UTC almacenada (`minute hour * * *`). La configuración Predeterminada para instalaciones nuevas es las 01:00 UTC. Cambiar la hora de envío recarga esta programación. La misma ejecución envía cada Resumen del grupo Habilitado, incluso cuando el resumen completo está Desactivado. El resumen completo se envía cuando el Resumen diario está Habilitado y no vuelve a Comprobar el reloj.
- **Limpieza del Registro de auditoría**: Limpieza automatizada de entradas antiguas del Registro de auditoría (se ejecuta diariamente a las 2 AM UTC)
- **Compactación de base de datos**: Semanalmente los Domingo a las 04:00 UTC. Elimina filas de Copia de seguridad cuyo servidor ya no existe, filas de servidor sin Copia de seguridad restantes, claves `backup_settings` y `overdue_notifications` sobrantes, filas de preferencia `user.<userId>` sobrantes, purga filas de entrega de Resumen diario antiguas y ejecuta `VACUUM` de SQLite
- **Actualizar Versión de duplicati**: Actualiza las Versiones de duplicati del Canal más recientes almacenadas en caché desde GitHub Releases. La configuración Predeterminada es diariamente a las 3 AM UTC; los administradores pueden cambiar el intervalo y la hora de inicio en [Configuración → Versiones de duplicati](../user-guide/settings/duplicati-versions.md).
- **Programación flexible**: expresiones cron configurables para diferentes tareas
- **Integración con base de datos**: comparte la misma base de datos SQLite con la aplicación principal
- **API RESTful**: API completa para la gestión y supervisión del servicio
- **Enlace local**: escucha en `127.0.0.1` de forma Predeterminada (`CRON_BIND_HOST`). Los enlaces que no son de bucle local requieren `CRON_SERVICE_SECRET`
