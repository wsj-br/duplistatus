# Gestión del servicio Cron {/* #cron-service-management */}

## Obtener Configuración de Cron - `/api/cron-config` {/* #get-cron-configuration---apicron-config */}
- **Endpoint**: `/api/cron-config`
- **Método**: GET
- **Descripción**: Recupera la configuración Actual del servicio cron.
- **Autenticación**: Requiere sesión válida y token CSRF
- **Respuesta**:

  ```json
  {
    "cronExpression": "*/10 * * * *",
    "enabled": true
  }
  ```

- **Respuestas de Error**:
  - `500`: Error al obtener la configuración de cron
- **Notas**:
  - Devuelve la configuración Actual del servicio cron
  - Incluye la expresión cron y el Estado Habilitado
  - Se utiliza para la gestión del servicio cron

## Actualizar Configuración de Cron - `/api/cron-config` {/* #update-cron-configuration---apicron-config */}
- **Endpoint**: `/api/cron-config`
- **Método**: POST
- **Descripción**: Actualiza la Configuración del servicio cron.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "interval": "10min"
  }
  ```

- **Respuesta**:

  ```json
  {
    "success": true
  }
  ```

- **Intervalos disponibles**: `"disabled"`, `"1min"`, `"5min"`, `"10min"`, `"15min"`, `"20min"`, `"30min"`, `"1hour"`, `"2hours"`
- **Respuestas de Error**:
  - `400`: El intervalo es obligatorio
  - `500`: Error al actualizar la configuración de cron
- **Notas**:
  - Actualiza la Configuración del servicio cron
  - Valida el intervalo frente a las opciones permitidas
  - Afecta a la frecuencia de Comprobar Copia de seguridad atrasada

## Proxy del servicio Cron - `/api/cron/*` {/* #cron-service-proxy---apicron */}
- **Endpoint**: `/api/cron/*`
- **Método**: GET, POST
- **Descripción**: Realiza peticiones proxy al servicio cron. Este endpoint reenvía Todos los requerimientos al servicio cron que se ejecuta en un Puerto independiente.
- **Autenticación**: Requiere una sesión válida y un token CSRF. GET está permitido para Usuarios autenticados; POST (iniciar/detener/activar/recargar) requiere un administrador.
- **Parámetros**:
  - `*`: Cualquier ruta que será reenviada al servicio cron
- **Respuesta**: Depende del endpoint del servicio cron al que se acceda
- **Respuesta de Error** (503):

  ```json
  {
    "error": "Cron service is not running",
    "message": "The cron service is not available. Please start it with: npm run cron:start"
  }
  ```

- **Notas**:
  - Realiza un proxy de las solicitudes al servicio de cron en `127.0.0.1`
  - Reenvía `CRON_SERVICE_SECRET` como `X-Cron-Service-Secret` cuando está configurado
  - Devuelve un error 503 si el servicio de cron no está disponible
  - Admite los métodos GET y POST
  - Se utiliza para la gestión del servicio de cron desde la interfaz web
  - `POST /trigger/daily-summary-dispatch` es rechazado por el servicio de cron; utilice `/api/configuration/daily-summary/send` en su lugar
  - `POST /trigger/database-compact` ejecuta la compactación semanal inmediatamente (copias de seguridad/servidores huérfanos, configuración de notificaciones y filas de preferencias de usuario restantes, además de `VACUUM` de SQLite)
