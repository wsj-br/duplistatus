# Gestión de configuración {/* #configuration-management */}

## Obtener configuración de correo electrónico - `/api/configuration/email` {/* #get-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Método**: GET
- **Descripción**: Recupera la configuración Actual de las Notificaciones por correo electrónico y si estas están habilitadas/configuradas.
- **Autenticación**: Requiere una sesión válida y un token CSRF
- **Respuesta** (configurado):

  ```json
  {
    "configured": true,
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "message": "Email is configured and ready to use."
  }
  ```

- **Respuesta** (no configurado):

  ```json
  {
    "configured": false,
    "config": null,
    "message": "Email is not configured. Please configure SMTP settings."
  }
  ```

- **Respuestas de Error**:
  - `400`: La clave maestra no es válida - Todos los cifrados de Contraseña y la Configuración deben volver a configurarse
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error al obtener la configuración de correo electrónico
- **Notas**:
  - Devuelve la configuración sin la Contraseña por seguridad
  - Incluye el campo `hasPassword` para indicar si la Contraseña está establecida
  - Incluye los campos `connectionType` (plain|starttls|ssl), `senderName`, `fromAddress` y `requireAuth`
  - Indica si las Notificaciones por correo electrónico están disponibles para pruebas y uso en producción
  - Maneja los errores de validación de la clave maestra correctamente

## Actualizar configuración de correo electrónico - `/api/configuration/email` {/* #update-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Método**: POST
- **Descripción**: Actualiza la configuración de Notificaciones por correo electrónico SMTP.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "host": "smtp.example.com",
    "port": 465,
    "secure": true,
    "username": "user@example.com",
    "password": "password",
    "mailto": "admin@example.com"
  }
  ```

- **Respuesta**:

  ```json
  {
    "success": true,
    "message": "SMTP configuration saved successfully"
  }
  ```

- **Respuestas de Error**:
  - `400`: Faltan campos obligatorios o el Número de Puerto no es válido
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error al guardar la configuración SMTP
- **Notas**:
  - Todos los campos (Servidor, Puerto, Nombre de usuario, Contraseña, correo electrónico) son obligatorios
  - El Puerto debe ser un Número válido entre 1 y 65535
  - El campo seguro es booleano (true para SSL/TLS)
  - La Contraseña se gestiona por separado a través del endpoint de Contraseña

## Eliminar configuración de correo electrónico - `/api/configuration/email` {/* #delete-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Método**: DELETE
- **Descripción**: Elimina la configuración de Notificaciones por correo electrónico SMTP.
- **Autenticación**: Requiere sesión válida y token CSRF
- **Respuesta**:

  ```json
  {
    "success": true,
    "message": "SMTP configuration deleted successfully"
  }
  ```

- **Respuestas de Error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `404`: No se encontró ninguna configuración SMTP para Eliminar
  - `500`: Error al Eliminar la configuración SMTP
- **Notas**:
  - Esta operación elimina permanentemente la configuración SMTP
  - Devuelve 404 si no existe ninguna configuración para Eliminar
  - Devuelve 400 mientras el modo Resumen diario está habilitado, porque ese modo requiere SMTP

## Actualizar Contraseña de correo electrónico - `/api/configuration/email/password` {/* #update-email-password---apiconfigurationemailpassword */}
- **Endpoint**: `/api/configuration/email/password`
- **Método**: PATCH
- **Descripción**: Actualiza la Contraseña de correo electrónico para la autenticación SMTP.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "password": "new-password",
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "secure": true,
      "username": "user@example.com",
      "mailto": "admin@example.com"
    }
  }
  ```

- **Respuesta**:

  ```json
  {
    "message": "Email password updated successfully"
  }
  ```

- **Respuestas de Error**:
  - `400`: La Contraseña debe ser una cadena o faltan campos de configuración obligatorios
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error al actualizar la Contraseña de correo electrónico
- **Notas**:
  - La Contraseña puede ser una cadena vacía para Borrar la Contraseña
  - Si no existe ninguna configuración SMTP, crea una mínima a partir de la configuración proporcionada
  - El parámetro de configuración es obligatorio cuando no existe ninguna configuración SMTP
  - La Contraseña se almacena de forma segura mediante cifrado

## Obtener token CSRF de Contraseña de correo electrónico - `/api/configuration/email/password` {/* #get-email-password-csrf-token---apiconfigurationemailpassword */}
- **Endpoint**: `/api/configuration/email/password`
- **Método**: GET
- **Descripción**: Recupera un token CSRF para las operaciones de Contraseña de correo electrónico.
- **Autenticación**: Requiere una sesión válida
- **Respuesta**:

  ```json
  {
    "csrfToken": "csrf-token-string"
  }
  ```

- **Respuestas de error**:
  - `401`: Sesión no válida o Caducado
  - `500`: Error al generar el token CSRF
- **Notas**:
  - Devuelve un token CSRF para usar con operaciones de actualización de Contraseña
  - La sesión debe ser válida para generar el token

## Obtener configuración unificada - `/api/configuration/unified` {/* #get-unified-configuration---apiconfigurationunified */}
- **Endpoint**: `/api/configuration/unified`
- **Método**: GET
- **Descripción**: Recupera un objeto de configuración unificado que contiene Todos los datos de Configuración, incluidos los ajustes de cron, la frecuencia de Notificaciones y los Servidores con copias de seguridad.
- **Autenticación**: Requiere sesión válida y token CSRF
- **Respuesta**:

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": ""
    },
    "templates": {
      "language": "en-GB",
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      },
      "warning": {
        "title": "⚠️ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date}.",
        "priority": "high",
        "tags": "duplicati, duplistatus, warning, error"
      },
      "overdueBackup": {
        "title": "🕑 Overdue - {backup_name} @ {server_name}",
        "message": "The backup {backup_name} is overdue on {server_name}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, overdue"
      },
      "dailySummary": {
        "email": {
          "title": "Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal",
          "message": "## Daily backup summary"
        }
      }
    },
    "email": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "overdue_tolerance": "2h",
    "backup_settings": {
      "server1:backup1": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours",
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    },
    "serverAddresses": [
      {
        "id": "server1",
        "name": "Server 1",
        "server_url": "http://localhost:8200"
      }
    ],
    "cronConfig": {
      "cronExpression": "*/10 * * * *",
      "enabled": true
    },
    "notificationFrequency": "every_day",
    "serversWithBackups": [
      {
        "id": "server1",
        "name": "Server 1",
        "backupName": "backup1",
        "server_url": "http://localhost:8200",
        "alias": "My Server",
        "note": "Primary backup server",
        "hasPassword": true,
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    ]
  }
  ```

- **Respuestas de Error**:
  - `500`: Error del Sistema al obtener la configuración unificada
- **Notas**:
  - Devuelve Todos los datos de Configuración en una única respuesta
  - Incluye ajustes de cron, frecuencia de Notificaciones y Servidores con copias de seguridad
  - La configuración de correo electrónico incluye el campo `hasPassword` pero no la Contraseña real
  - Obtiene Todos los datos en paralelo para un mejor rendimiento

## Obtener Configuración de NTFY - `/api/configuration/ntfy` {/* #get-ntfy-configuration---apiconfigurationntfy */}
- **Endpoint**: `/api/configuration/ntfy`
- **Método**: GET
- **Descripción**: Recupera los ajustes de la Configuración de NTFY Actuales.
- **Autenticación**: Requiere sesión válida y token CSRF
- **Respuesta**:

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

- **Respuestas de Error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error al obtener la Configuración de NTFY
- **Notas**:
  - Devuelve los ajustes de la Configuración de NTFY Actuales
  - Se utiliza para la gestión del Sistema de Notificaciones
  - Requiere autenticación para acceder a los datos de Configuración

## Obtener configuración de notificaciones - `/api/configuration/notifications` {/* #get-notification-configuration---apiconfigurationnotifications */}
- **Endpoint**: `/api/configuration/notifications`
- **Método**: GET
- **Descripción**: Recupera la configuración actual de frecuencia de notificación.
- **Autenticación**: Requiere sesión válida y token CSRF
- **Respuesta**:

  ```json
  {
    "value": "every_day"
  }
  ```

- **Respuestas de Error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error al obtener la configuración
- **Notas**:
  - Recupera la configuración actual de frecuencia de notificación
  - Se utiliza para la gestión de notificaciones de Copia de seguridad atrasada
  - Devuelve uno de los siguientes: `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`

## Actualizar configuración de notificaciones - `/api/configuration/notifications` {/* #update-notification-configuration---apiconfigurationnotifications */}
- **Endpoint**: `/api/configuration/notifications`
- **Método**: POST
- **Descripción**: Actualiza la configuración de notificaciones (Configuración de NTFY o frecuencia de notificación).
- **Autenticación**: Requiere una sesión válida y un token CSRF
- **Cuerpo de la solicitud**:
  Para Configuración de NTFY:

  ```json
  {
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

Para frecuencia de notificación:

  ```json
  {
    "value": "every_week"
  }
  ```

- **Respuesta**:
  Para Configuración de NTFY:

  ```json
  {
    "message": "Notification config updated successfully",
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

Para frecuencia de notificación:

  ```json
  {
    "value": "every_week"
  }
  ```

- **Valores disponibles**: `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`
- **Respuestas de Error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `400`: La Configuración de NTFY es obligatoria o el valor no es válido
  - `500`: Error del Servidor al actualizar la configuración de notificaciones
- **Notas**:
  - Admite actualizaciones tanto de la Configuración de NTFY como de la frecuencia de notificación
  - Actualiza solo la Configuración de NTFY cuando se proporciona el campo ntfy
  - Actualiza la frecuencia de notificación cuando se proporciona el campo value
  - Genera un tema Predeterminada si no se proporciona ninguno
  - Conserva los ajustes de configuración existentes
  - Utiliza el campo `accessToken` en lugar de campos separados de Nombre de usuario/Contraseña
  - Valida el valor de la frecuencia de notificación frente a las opciones permitidas
  - Afecta a la frecuencia con la que se envían las notificaciones de Copia de seguridad atrasada

## Actualizar ajustes de copia de seguridad - `/api/configuration/backup-settings` {/* #update-backup-settings---apiconfigurationbackup-settings */}
- **Endpoint**: `/api/configuration/backup-settings`
- **Método**: POST
- **Descripción**: Actualiza los ajustes de Notificaciones de copia de seguridad para Servidores/Copias de seguridad específicos.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "backupSettings": {
      "Server Name:Backup Name": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours"
      }
    }
  }
  ```

- **Respuesta**:

  ```json
  {
    "message": "Backup settings updated successfully"
  }
  ```

- **Respuestas de Error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `400`: backupSettings es obligatorio
  - `500`: Error del Servidor al actualizar los ajustes de copia de seguridad
- **Notas**:
  - Actualiza los ajustes de Notificaciones de copia de seguridad para Servidores/Copias de seguridad específicos
  - Elimina las notificaciones de Copia de seguridad atrasada para las Copias de seguridad en estado Deshabilitado
  - Borra las notificaciones cuando cambian los ajustes de tiempo de espera

## Actualizar Plantillas de notificación - `/api/configuration/templates` {/* #update-notification-templates---apiconfigurationtemplates */}
- **Endpoint**: `/api/configuration/templates`
- **Método**: POST
- **Descripción**: Actualiza las Plantillas de notificación.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "templates": {
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      }
    }
  }
  ```

- **Respuesta**:

  ```json
  {
    "message": "Notification templates updated successfully"
  }
  ```

- **Respuestas de Error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `400`: templates es obligatorio
  - `500`: Error del Servidor al actualizar las Plantillas de notificación
- **Notas**:
  - Actualiza las Plantillas de notificación para diferentes estados de copia de seguridad
  - Conserva los ajustes de configuración existentes
  - Las Plantillas admiten cuerpos de Correo electrónico en Markdown y sustitución de `{placeholder}`
  - Se requiere una plantilla de Correo electrónico `dailySummary` (Asunto y cuerpo en Markdown)

## Resumen diario - `/api/configuration/daily-summary` {/* #daily-summary---apiconfigurationdaily-summary */}
- **Endpoint**: `/api/configuration/daily-summary`
- **Método**: GET, POST
- **Descripción**: Realiza la Lectura o actualización del Modo resumen del Resumen diario. GET devuelve los ajustes saneados, el estado del despachador, la Siguiente ocurrencia y el Estado de entrega del Correo electrónico. POST guarda `enabled`, `utcTime` (`HH:mm` UTC), `timeZone` (zona horaria IANA del navegador desde la última vez que se guardó), `publicUrl` opcional y `smtpRecipient` opcional (si está vacío, utiliza el Destinatario SMTP de la Configuración de correo electrónico; una lista separada por comas reemplaza a ese destinatario y cada dirección recibe el mismo resumen). La habilitación requiere un SMTP válido. Cambiar la `utcTime` actualiza la `daily-summary-dispatch` a `minute hour * * *` UTC y recarga el servicio cron. Cambiar la programación establece la Siguiente ocurrencia **futura**.
- **Autenticación**: GET requiere una sesión válida y un token CSRF. POST requiere una sesión de administrador y un token CSRF.
- **Respuestas de Error**:
  - `400`: Hora/zona horaria no válida, URL pública no válida, Destinatario SMTP no válido o falta SMTP
  - `401`: No autorizado
  - `500`: Error al realizar la Lectura o actualización del Resumen diario

## Enviar Resumen diario - `/api/configuration/daily-summary/send` {/* #send-daily-summary---apiconfigurationdaily-summarysend */}
- **Endpoint**: `/api/configuration/daily-summary/send`
- **Method**: POST
- **Description**: Envía una instantánea del estado Actual adicional de inmediato. No consume la siguiente aparición programada. Usos SMTP almacenado. Envía a `daily_summary.smtpRecipient` cuando se establece (una lista separada por comas reemplaza al destinatario de la Configuración de correo electrónico; cada dirección recibe el mismo resumen), de lo contrario, al destinatario de la Configuración de correo electrónico. No acepta direcciones de destinatarios en la solicitud. Registra `daily_summary_sent` en el Registro de auditoría (Sistema).
- **Authentication**: Requiere sesión de Administración y token CSRF

## Reintentar Resumen diario - `/api/configuration/daily-summary/retry` {/* #retry-daily-summary---apiconfigurationdaily-summaryretry */}
- **Endpoint**: `/api/configuration/daily-summary/retry`
- **Method**: POST
- **Description**: Reintenta los canales con Error desde la carga útil persistida. Cuerpo opcional `{ "occurrenceKey": "..." }`; de lo contrario, reintenta la última entrega de correo electrónico fallida.
- **Authentication**: Requiere sesión de Administración y token CSRF

## Resúmenes de grupo - `/api/configuration/daily-summary/group-reports` {/* #group-summaries---apiconfigurationdaily-summarygroup-reports */}
- **Endpoint**: `/api/configuration/daily-summary/group-reports`
- **Method**: GET, POST
- **Description**: Enumera o crea un informe de Resumen diario por Grupo de servidores. El cuerpo de POST es `{ "groupId", "enabled", "recipients" }`. `recipients` es una lista de Direcciones de correo electrónico separada por comas, puntos y coma o nuevas líneas. Cada dirección se valida. El informe utiliza la Hora de envío UTC del resumen completo, incluye solo las Tareas de ese grupo y puede ejecutarse mientras el resumen completo está Desactivado. No pausa el correo electrónico por tarea.
- **Authentication**: Requiere una sesión de Administración y token CSRF
- **Related routes**:
  - `PATCH` y `DELETE` `/api/configuration/daily-summary/group-reports/:id` actualizan los destinatarios y la marca de Habilitado, o retiran el informe
  - `POST` `.../:id/preview` renderiza el Ámbito de grupo actual sin enviar
  - `POST` `.../:id/send` envía una Copiar a cada destinatario Guardado
  - `POST` `.../:id/retry` reenvía la carga útil almacenada a los destinatarios a los que no se envió. Un cambio en la pertenencia al grupo, una lista de destinatarios modificada o un informe Deshabilitado o eliminado bloquean ese reintento

## Vista previa Resumen diario - `/api/configuration/daily-summary/preview` {/* #preview-daily-summary---apiconfigurationdaily-summarypreview */}
- **Endpoint**: `/api/configuration/daily-summary/preview`
- **Method**: POST
- **Description**: Renderiza la instantánea actual sin enviar y sin escribir filas en el libro mayor de entregas.
- **Authentication**: Requiere sesión válida y token CSRF

## Obtener tolerancia de atraso - `/api/configuration/overdue-tolerance` {/* #get-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint**: `/api/configuration/overdue-tolerance`
- **Method**: GET
- **Description**: Recupera la configuración actual de tolerancia de atraso.
- **Respuesta**:

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Error Responses**:
  - `500`: Error al obtener la tolerancia de atraso
- **Notes**:
  - Devuelve la configuración actual de tolerancia de atraso
  - Se utiliza para mostrar la Configuración actual

## Actualizar tolerancia de atraso - `/api/configuration/overdue-tolerance` {/* #update-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint**: `/api/configuration/overdue-tolerance`
- **Method**: POST
- **Description**: Actualiza la configuración de tolerancia de atraso.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Respuesta**:

  ```json
  {
    "message": "Overdue tolerance updated successfully"
  }
  ```

- **Error Responses**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `400`: overdue_tolerance es obligatorio
  - `500`: Error del Sistema al actualizar la tolerancia de atraso
- **Notes**:
  - Actualiza la configuración de tolerancia de atraso (acepta formato de cadena como `"1h"`, `"2h"`, etc.; la Predeterminada para instalaciones nuevas es `2h`)
  - Afecta a Cuándo se consideran las copias de seguridad como Copia de seguridad atrasada
  - Utilizado por el verificador de copias de seguridad atrasadas

## Seguridad de API externas - `/api/configuration/external-api-security` {/* #external-api-security---apiconfigurationexternal-api-security */}
- **Endpoint**: `/api/configuration/external-api-security`
- **Methods**: GET, PATCH
- **Description**: Lee o actualiza si las API externas requieren una clave, además del tamaño de `/api/upload` y los límites de tasa.
- **Authentication**: Requiere privilegios de Administración, sesión válida y token CSRF
- **PATCH body**:

  ```json
  {
    "requireApiKey": false,
    "uploadLimits": {
      "enabled": true,
      "maxBytes": 5242880,
      "perMinute": 20,
      "perHour": 200
    }
  }
  ```

## Lista blanca de IP - `/api/configuration/ip-allowlist` {/* #ip-allowlist---apiconfigurationip-allowlist */}
- **Endpoint**: `/api/configuration/ip-allowlist`
- **Methods**: GET, PATCH
- **Description**: Lee o actualiza los Proxies de confianza y las listas blancas CIDR de Administración / API externas. Habilitar la lista de Administración fallará a menos que la IP del cliente actual ya esté listada (el loopback está exento).
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
