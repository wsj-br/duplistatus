# Autenticación y seguridad {/* #authentication--security */}

Las API de la aplicación utilizan autenticación basada en sesiones y protegen las escrituras autenticadas con tokens CSRF. Las API externas utilizadas por duplicati y Homepage no utilizan sesiones ni tokens CSRF. Pueden requerir una clave de API con ámbito, una Lista blanca de IP, o ambas. Ninguna es obligatoria de forma Predeterminada. `/api/upload` también tiene un límite de tamaño de cuerpo y un límite de tasa configurables.

## Autenticación basada en sesiones {/* #session-based-authentication */}

Las solicitudes GET protegidas requieren una cookie de sesión autenticada, pero no un token CSRF. Las escrituras protegidas también requieren un token CSRF. Una sesión autenticada Caduca 90 días después de Iniciar sesión. La actividad y las actualizaciones de CSRF no extienden la caducidad del lado del servidor. El inicio de producción y la Restarar base de datos Borrar las sesiones existentes. La casilla de verificación **Recordarme** solo almacena el Nombre de usuario en el navegador.

### Session Management {/* #session-management */}
1. **Start a session**: GET `/api/csrf` para obtener un token y una cookie de sesión previa al inicio de sesión.
2. **Log in**: POST de credenciales a `/api/auth/login` con la cookie y el encabezado `X-CSRF-Token`. Conserve la nueva cookie `sessionId` devuelta por el inicio de sesión.
3. **Use protected APIs**: Envíe la nueva cookie. Para escrituras, obtenga un token de `/api/csrf` después de iniciar sesión e inclúyalo en `X-CSRF-Token`.
4. **Check or end the session**: GET `/api/auth/me` para el Usuario autenticado, o POST a `/api/auth/logout` con la cookie y el token para cerrar la sesión.

### CSRF Protection {/* #csrf-protection */}
Para escrituras protegidas, pase el token de la sesión Actual en el encabezado `X-CSRF-Token`. Solicite un nuevo token después de iniciar sesión porque el inicio de sesión reemplaza la sesión previa al inicio de sesión.

### Protected Endpoints {/* #protected-endpoints */}
Ejemplos de rutas de API de aplicación autenticadas:

- **Administración de servidores**: `/api/servers/:id` (PATCH, DELETE), `/api/servers/:id/server-url` (PATCH), `/api/servers/:id/password` (PATCH, GET)
- **Grupos de servidores**: `/api/server-groups` (GET, POST), además de [rutas de administración de grupos](administration-apis.md#server-groups---apiserver-groups)
- **Gestión de configuración**: `/api/configuration/email` (GET, POST, DELETE), `/api/configuration/unified` (GET), `/api/configuration/ntfy` (GET), `/api/configuration/notifications` (GET, POST), `/api/configuration/backup-settings` (POST), `/api/configuration/templates` (POST), `/api/configuration/overdue-tolerance` (GET, POST), `/api/configuration/daily-summary` (GET, POST), `/api/configuration/daily-summary/send` (POST), `/api/configuration/daily-summary/retry` (POST), `/api/configuration/daily-summary/preview` (POST)
- **Sistema de notificaciones**: `/api/notifications/test` (POST), `/api/notifications/preview` (POST), `/api/notification-channel-alerts` (GET, POST) - se requiere administrador; POST también requiere un token CSRF
- **Cron Configuration**: `/api/cron-config` (GET, POST)
- **Cron Proxy**: `/api/cron/*` (GET, POST) - redirige las solicitudes al servicio cron. POST requiere un administrador. El proceso cron se vincula a `127.0.0.1` de forma Predeterminada; la mutación de rutas del servicio cron requiere `X-Cron-Service-Secret` cuando `CRON_SERVICE_SECRET` está configurado.
- **Group Daily Summaries**: `/api/configuration/daily-summary/group-reports` (GET, POST), además de [rutas de administración de informes de grupo](configuration-apis.md#group-summaries---apiconfigurationdaily-summarygroup-reports)
- **Chart Data**: `/api/chart-data/*` (GET)
- **Dashboard**: `/api/dashboard` (GET)
- **Server Details**: `/api/servers` (GET), `/api/servers/:id` (GET), `/api/detail/:serverId` (GET)
- **Registro de auditoría**: `/api/audit-log` (GET), `/api/audit-log/download` (GET), `/api/audit-log/filters` (GET), `/api/audit-log/retention` (PATCH), `/api/audit-log/cleanup` (POST) - se requiere Administración para operaciones de escritura
- **Gestión de usuarios**: `/api/users` (GET, POST, PATCH, DELETE) - se requiere Administración
- **Administración de bases de datos**: `/api/database/backup` (GET), `/api/database/restore` (POST) - requiere Administración
- **Registros de la aplicación**: `/api/application-logs` (GET), `/api/application-logs/export` (GET) - requiere Administración
- **Colección de copia de seguridad**: `/api/backups/collect` (POST) - requiere sesión y token CSRF
- **Configuración del servidor**: `/api/servers/setup` (POST) - requiere sesión de administrador y token CSRF
- **Sincronización de programación de copia de seguridad**: `/api/backups/sync-schedule` (POST) - requiere sesión y token CSRF
- **Comprobar atrasada**: `/api/notifications/check-overdue` (POST) - requiere sesión y token CSRF
- **Borrar marcas de tiempo atrasadas**: `/api/notifications/clear-overdue-timestamps` (POST) - requiere sesión y token CSRF

### Endpoints externos {/* #external-endpoints */}
Estas rutas no utilizan cookies de sesión ni CSRF. La autenticación es opcional y se configura en Configuración:

- `/api/upload` - Subir datos de Copia de seguridad desde duplicati (clave con ámbito de subida, límites de tamaño y tasa)
- `/api/lastbackup/:serverId` - Estado de la última Copia de seguridad (clave con ámbito de Lectura)
- `/api/lastbackups/:serverId` - Estado de las últimas copias de seguridad (clave con ámbito de Lectura)
- `/api/summary` - Datos de resumen general (clave con ámbito de Lectura)
- `/api/health` - Endpoint de Comprobar estado (Nunca con clave; sonda SQLite económica; límite de tasa por IP)
- `/api/ping` - Sonda de conectividad (Nunca con clave; límite de tasa por IP)

Cuando **Require API keys** está en Desactivado, las cuatro primeras rutas aceptan solicitudes con o sin clave: se registra una clave válida con el Ámbito correspondiente; se ignora una clave incorrecta. Cuando el interruptor está en Activado, devuelven `401` sin una clave válida y `403` cuando el Ámbito de la clave no coincide. `/api/health` y `/api/ping` Nunca utilizan claves. Consulte [Claves API](../user-guide/settings/api-keys-settings.md) y [Lista blanca de IP](../user-guide/settings/ip-allowlist-settings.md).

### Usage Example (Session + CSRF) {/* #usage-example-session--csrf */}
Para una solicitud de mismo origen después de iniciar sesión, el navegador envía la cookie de sesión automáticamente:

```typescript
const csrfResponse = await fetch('/api/csrf');
if (!csrfResponse.ok) throw new Error('Could not get a CSRF token');
const { token } = await csrfResponse.json();

const response = await fetch('/api/server-groups', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': token
  },
  body: JSON.stringify({ name: 'Office' })
});
if (!response.ok) throw new Error('Could not create the group');
```

## Endpoints de autenticación {/* #authentication-endpoints */}

### Inicio de sesión - `/api/auth/login` {/* #login---apiauthlogin */}
- **Endpoint**: `/api/auth/login`
- **Método**: POST
- **Descripción**: Autentica a un usuario y crea una sesión. Admite el bloqueo de cuenta tras intentos fallidos y requisitos de cambio de contraseña.
- **Authentication**: Envíe la cookie de sesión previa al inicio de sesión y el token CSRF desde `/api/csrf`. No se requiere ningún Usuario conectado.
- **Request Body**:

  ```json
  {
    "username": "admin",
    "password": "password123"
  }
  ```

- **Respuesta** (correcto):

  ```json
  {
    "success": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "keyChanged": false
  }
  ```

- **Respuestas de error**: Todos las respuestas de error incluyen `error` (mensaje en inglés) y `errorCode` (código Estable para la traducción del lado del cliente).
  - `400`: Falta el Nombre de usuario o la Contraseña — `errorCode: "REQUIRED_CREDENTIALS"`
  - `401`: Nombre de usuario o contraseña no válidos — `errorCode: "INVALID_CREDENTIALS"`
  - `403`: Cuenta Bloqueado debido a demasiados intentos de inicio de sesión con Error — `errorCode: "ACCOUNT_LOCKED"` (incluye `lockedUntil`, `minutesRemaining`)
  - `500`: Error interno del servidor — `errorCode: "INTERNAL_ERROR"`
  - `503`: Base de datos no preparada — `errorCode: "DATABASE_NOT_READY"`
- **Notas**:
  - La cuenta se bloquea después de 5 intentos de inicio de sesión con Error durante 15 minutos
  - Los intentos de inicio de sesión con Error se rastrean y registran
  - El inicio de sesión reemplaza la sesión previa al inicio de sesión y establece una nueva cookie `sessionId` con una Antigüedad máxima de 90 días
  - Si el Usuario tiene el indicador `mustChangePassword` establecido, debe ser redirigido a la Página de Cambiar contraseña
  - Todos los intentos de inicio de sesión (exitosos y con Error) se registran en el Registro de auditoría

### Cerrar sesión - `/api/auth/logout` {/* #logout---apiauthlogout */}
- **Endpoint**: `/api/auth/logout`
- **Método**: POST
- **Descripción**: Cierra la sesión del usuario Actual y destruye su sesión.
- **Autenticación**: Requiere una sesión válida y un token CSRF
- **Respuesta** (correcto):

  ```json
  {
    "success": true,
    "message": "Logged out successfully",
    "successCode": "LOGGED_OUT"
  }
  ```

- **Respuestas de error**: Incluyen `error` y `errorCode` para la traducción del lado del cliente.
  - `400`: No hay sesión activa — `errorCode: "NO_ACTIVE_SESSION"`
  - `500`: Error interno del servidor — `errorCode: "INTERNAL_ERROR"`
- **Notas**:
  - La cookie de sesión se borra en la respuesta
  - El cierre de sesión se registra en el Registro de auditoría
  - La sesión se invalida inmediatamente

### Obtener usuario Actual - `/api/auth/me` {/* #get-current-user---apiauthme */}
- **Endpoint**: `/api/auth/me`
- **Método**: GET
- **Descripción**: Devuelve la información del usuario autenticado Actual, o indica si no hay ningún usuario con sesión iniciada.
- **Autenticación**: Requiere una sesión válida (pero no se requiere un usuario con sesión iniciada)
- **Respuesta** (autenticado):

  ```json
  {
    "authenticated": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "preferences": {
      "uiLocale": "en-GB",
      "theme": "system"
    }
  }
  ```

- **Respuesta** (no autenticado):

  ```json
  {
    "authenticated": false,
    "user": null
  }
  ```

- **Respuestas de Error**: Incluya `error` y `errorCode` para la traducción del lado del cliente.
  - `500`: Error interno del servidor — `errorCode: "INTERNAL_ERROR"`
- **Notas**:
  - Se puede llamar sin un Usuario que haya iniciado sesión (devuelve `authenticated: false`)
  - Útil para comprobar el Estado de autenticación al cargar la Página
  - Cuándo se inicia sesión, `preferences` es el objeto de visualización e Idioma almacenado, o `null` si ese Usuario aún no ha Guardado sus preferencias

### Actualizar preferencias de Usuario - `/api/user/preferences` {/* #update-user-preferences---apiuserpreferences */}
- **Endpoint**: `/api/user/preferences`
- **Method**: PATCH
- **Descripción**: Actualiza las preferencias de visualización e Idioma para el usuario que ha iniciado sesión. Los campos de tipo Desconocido se ignoran. Los campos conocidos no válidos se rechazan.
- **Autenticación**: Requiere una sesión iniciada y un token CSRF
- **Cuerpo de la solicitud** (Parcial):

  ```json
  {
    "uiLocale": "de",
    "theme": "dark",
    "formatLocale": "en-GB"
  }
  ```

- **Respuesta** (correcto):

  ```json
  {
    "preferences": {
      "uiLocale": "de",
      "theme": "dark",
      "formatLocale": "en-GB"
    }
  }
  ```

- **Respuestas de error**: Incluya `error` y `errorCode` para la traducción del lado del cliente.
  - `400`: Preferencias no válidas — `errorCode: "PREFERENCES_INVALID"`
  - `401`: Se requiere autenticación
  - `500`: Error interno del servidor — `errorCode: "INTERNAL_ERROR"`
- **Notas**:
  - Lee y escribe únicamente la fila de configuración del `user.<userId>` Actual del usuario
  - Si falta una fila, se Creado a partir de los valores predeterminados y los campos suministrados

### Cambiar contraseña - `/api/auth/change-password` {/* #change-password---apiauthchange-password */}
- **Endpoint**: `/api/auth/change-password`
- **Método**: POST
- **Descripción**: Cambia la contraseña del usuario autenticado Actual. Si `mustChangePassword` está activado, se omite la verificación de la contraseña actual.
- **Autenticación**: Requiere una sesión válida y un token CSRF (se requiere un usuario con sesión iniciada)
- **Cuerpo de la solicitud**:

  ```json
  {
    "currentPassword": "old-password",
    "newPassword": "new-secure-password"
  }
  ```

- `currentPassword`: Opcional si `mustChangePassword` es true, obligatorio en caso contrario
  - `newPassword`: Obligatorio, debe cumplir con los requisitos de la política de contraseñas
- **Respuesta** (correcto):

  ```json
  {
    "success": true,
    "message": "Password changed successfully",
    "successCode": "PASSWORD_CHANGED"
  }
  ```

- **Respuestas de error**: Incluyen `error` y `errorCode` para la traducción del lado del cliente. La infracción de la política puede incluir `validationErrors` (matriz de cadenas).
  - `400`: Falta la nueva contraseña — `errorCode: "NEW_PASSWORD_REQUIRED"`
  - `400`: Infracción de la política de contraseñas — `errorCode: "POLICY_NOT_MET"` (puede incluir `validationErrors`)
  - `400`: La nueva contraseña es igual a la actual — `errorCode: "NEW_PASSWORD_SAME_AS_CURRENT"`
  - `401`: La contraseña actual es incorrecta — `errorCode: "CURRENT_PASSWORD_INCORRECT"`
  - `404`: Usuario no encontrado — `errorCode: "USER_NOT_FOUND"`
  - `500`: Error interno del servidor — `errorCode: "INTERNAL_ERROR"`
- **Notas**:
  - La Nueva contraseña debe cumplir con los requisitos de la política de contraseñas (longitud, complejidad, etc.)
  - Si el indicador `mustChangePassword` está activado, se omite la verificación de la contraseña actual
  - Tras un cambio de contraseña correcto, el indicador `mustChangePassword` se borra
  - Los cambios de contraseña se registran en el Registro de auditoría
  - La nueva contraseña debe ser diferente de la actual

### Comprobar si el Usuario administrador Debe cambiar la contraseña - `/api/auth/admin-must-change-password` {/* #check-admin-must-change-password---apiauthadmin-must-change-password */}
- **Endpoint**: `/api/auth/admin-must-change-password`
- **Método**: GET
- **Descripción**: Comprueba si el Usuario administrador debe cambiar su contraseña. Este endpoint es público (no requiere autenticación) ya que solo devuelve un indicador booleano.
- **Respuesta**:

  ```json
  {
    "mustChangePassword": false
  }
  ```

- **Respuestas de Error**:
  - `500`: Error interno del servidor (devuelve `mustChangePassword: false` en caso de error para evitar mostrar sugerencias si hay un problema con la base de datos)
- **Notas**:
  - Endpoint público, no requiere autenticación
  - Devuelve `false` si el Usuario administrador no existe
  - Se utiliza para determinar si se debe mostrar la sugerencia de cambio de Contraseña
  - En caso de error, devuelve `false` para evitar mostrar sugerencias si hay un problema con la base de datos

### Obtener política de contraseñas - `/api/auth/password-policy` {/* #get-password-policy---apiauthpassword-policy */}
- **Endpoint**: `/api/auth/password-policy`
- **Método**: GET
- **Descripción**: Devuelve la Configuración Actual de la política de contraseñas. Este endpoint es público (no requiere autenticación), ya que es necesario para la validación del frontend.
- **Respuesta**:

  ```json
  {
    "minLength": 8,
    "requireUppercase": true,
    "requireLowercase": true,
    "requireNumbers": true,
    "requireSpecialChars": false
  }
  ```

- **Respuestas de Error**: Incluyen `error` y `errorCode` para la traducción en el lado del cliente.
  - `500`: Error al recuperar la política de contraseñas — `errorCode: "POLICY_RETRIEVE_FAILED"`
- **Notas**:
  - Endpoint público, no requiere autenticación
  - Utilizado por los componentes del frontend para mostrar los requisitos de la contraseña y validar las contraseñas antes del envío
  - La política se configura a través de variables de entorno (`PWD_ENFORCE`, `PWD_MIN_LEN`)
  - La comprobación de contraseña Predeterminada (que impide el uso de la Contraseña de Usuario administrador predeterminada) se aplica siempre, independientemente de la Configuración de la política

### Códigos de error y éxito de la API de autenticación (i18n) {/* #auth-api-error-and-success-codes-i18n */}

Los endpoints de autenticación devuelven un `errorCode` Estable (y, en caso de éxito, `successCode`) además del campo `error` o `message` legible por humanos. Los valores `error` y `message` están en inglés. Los clientes deben utilizar los códigos para buscar cadenas localizadas de modo que la interfaz de usuario muestre los Mensajes en el Idioma seleccionado por el usuario.

| Endpoint | Código de éxito | Códigos de error |
|----------|--------------|-------------|
| `/api/auth/login` | — | `REQUIRED_CREDENTIALS`, `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `DATABASE_NOT_READY`, `INTERNAL_ERROR` |
| `/api/auth/logout` | `LOGGED_OUT` | `NO_ACTIVE_SESSION`, `INTERNAL_ERROR` |
| `/api/auth/me` | — | `INTERNAL_ERROR` |
| `/api/user/preferences` | — | `PREFERENCES_INVALID`, `INTERNAL_ERROR` |
| `/api/auth/change-password` | `PASSWORD_CHANGED` | `NEW_PASSWORD_REQUIRED`, `POLICY_NOT_MET`, `USER_NOT_FOUND`, `CURRENT_PASSWORD_INCORRECT`, `NEW_PASSWORD_SAME_AS_CURRENT`, `INTERNAL_ERROR` |
| `/api/auth/password-policy` | — | `POLICY_RETRIEVE_FAILED` |

### Respuestas de Error {/* #error-responses */}
- `401 Unauthorized`: Sesión no válida o inexistente, sesión Caducado o error en la validación del token CSRF
- `403 Forbidden`: Error en la validación del token CSRF u operación no permitida

:::caution
 No exponga el Servidor **duplistatus** a la red pública de Internet. Utilícelo en una red segura 
(por ejemplo, una LAN local protegida por un firewall).

Exponer la interfaz **duplistatus** a la red pública
 de Internet sin las medidas de seguridad adecuadas podría dar lugar a accesos no autorizados.
:::
