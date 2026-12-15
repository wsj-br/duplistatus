# Sistema de notificaciones {/* #notification-system */}

## Probar notificación - `/api/notifications/test` {/* #test-notification---apinotificationstest */}
- **Endpoint**: `/api/notifications/test`
- **Método**: POST
- **Descripción**: Envía notificaciones de prueba (simples, basadas en plantillas o por correo electrónico) para verificar la configuración de las notificaciones.
- **Autenticación**: Requiere una sesión de administrador y un token CSRF
- **Cuerpo de la solicitud**:
  Para una prueba simple:

    ```json
    {
      "type": "simple",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      }
    }
    ```

Para una prueba de plantilla:

    ```json
    {
      "type": "template",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      },
      "template": {
        "title": "Test Title",
        "message": "Test message with {variable}",
        "priority": "default",
        "tags": "test"
      }
    }
    ```

Para una prueba de correo electrónico:

    ```json
    {
      "type": "email"
    }
    ```

- **Respuesta**:
  Para una prueba simple:

  ```json
  {
    "message": "Test notification sent successfully"
  }
  ```

Para una prueba de plantilla:

  ```json
  {
    "success": true,
    "message": "Test notifications sent successfully via NTFY and Email",
    "channels": ["NTFY", "Email"]
  }
  ```

Para una prueba de correo electrónico:

  ```json
  {
    "message": "Test email sent successfully"
  }
  ```

El contenido del correo electrónico de prueba muestra:
  - Nombre de host del servidor SMTP y Puerto
  - Tipo de conexión (SMTP simple, STARTTLS o SSL/TLS directo)
  - Estado del requisito de autenticación SMTP
  - Nombre de usuario SMTP (solo se muestra cuando se requiere autenticación)
  - Correo electrónico del destinatario
  - Dirección del remitente y nombre del remitente utilizados para el correo electrónico
  - Marca de tiempo de la prueba
- **Respuestas de error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `400`: La Configuración de NTFY es necesaria, la configuración no es válida o el Correo electrónico no configurado
  - `500`: Error al enviar la notificación de prueba con los detalles del error
- **Notas**:
  - Admite mensajes de prueba simples, notificaciones basadas en plantillas y pruebas de correo electrónico
  - La prueba de plantillas utiliza datos de muestra para reemplazar las variables de la plantilla
  - Incluye una marca de tiempo en el mensaje de prueba
  - Las pruebas de NTFY utilizan la Configuración de NTFY almacenada; no se utiliza una URL de NTFY proporcionada por el cliente
  - Utiliza el campo `accessToken` para la autenticación cuando está almacenado
  - Para las pruebas de plantilla, envía notificaciones tanto a NTFY como al Correo electrónico (si está configurado)
  - Las pruebas de correo electrónico requieren que la configuración SMTP esté establecida
  - El endpoint de correo electrónico de prueba borra la caché de solicitudes antes de leer la configuración SMTP, lo que garantiza que los scripts externos puedan actualizar la configuración y que esta se refleje inmediatamente en los correos electrónicos de prueba
  - Las pruebas de plantilla y el envío inmediato del Resumen diario omiten la supresión por Copia de seguridad

## Vista previa de la plantilla de notificación - `/api/notifications/preview` {/* #preview-notification-template---apinotificationspreview */}
- **Endpoint**: `/api/notifications/preview`
- **Método**: POST
- **Descripción**: Renderiza una plantilla de notificación con el renderizador Markdown de producción sin enviarla. El cuerpo incluye `kind` (`success`, `warning`, `overdueBackup` o `dailySummaryEmail`) y la plantilla que se está editando. Las vistas previas del Resumen diario utilizan la instantánea real actual; otros tipos utilizan valores de muestra deterministas. El HTML del correo está diseñado para un iframe aislado. Correcto, Advertencia/Error y Copia de seguridad atrasada también devuelven la carga útil de NTFY (`ntfyMessage`); cualquier encabezado de tabla GFM se omite y las filas del cuerpo son texto sin formato.
- **Authentication**: Requiere sesión válida y token CSRF

## Comprobar Copias de seguridad atrasadas - `/api/notifications/check-overdue` {/* #check-overdue-backups---apinotificationscheck-overdue */}
- **Endpoint**: `/api/notifications/check-overdue`
- **Método**: POST
- **Descripción**: Activa manualmente la comprobación de Copia de seguridad atrasada y envía notificaciones.
- **Autenticación**: Requiere sesión válida y token CSRF
- **Respuesta**:

  ```json
  {
    "message": "Overdue backup check completed",
    "statistics": {
      "totalBackupConfigs": 5,
      "checkedBackups": 5,
      "overdueBackupsFound": 2,
      "notificationsSent": 2
    }
  }
  ```

- **Respuestas de error**:
  - `500`: Error al comprobar las Copias de seguridad atrasadas
- **Notas**:
  - Activa manualmente la comprobación de Copias de seguridad atrasadas
  - Devuelve Estadísticas sobre el proceso de comprobación
  - Envía notificaciones para las Copias de seguridad atrasadas encontradas

## Alertas del Canal de notificaciones - `/api/notification-channel-alerts` {/* #notification-channel-alerts---apinotification-channel-alerts */}

- **Endpoint**: `/api/notification-channel-alerts`
- **Método**: GET, POST
- **Descripción**: Enumera los Errores de entrega de correo electrónico y NTFY abiertos para el administrador que ha iniciado sesión, o borra los canales enumerados hasta que se registre un error más reciente.
- **Autenticación**: Requiere una sesión de administrador. POST también requiere un token CSRF en el encabezado `X-CSRF-Token`.
- **Cuerpo de la solicitud** (POST):

  ```json
  {
    "channels": ["email", "ntfy"]
  }
  ```

`channels` debe contener uno o ambos de `email` y `ntfy`.
- **Respuesta**:

  ```json
  {
    "alerts": [
      {
        "channel": "email",
        "error": "SMTP authentication failed",
        "latestTimestamp": "2026-09-23 22:10:00",
        "failureCount": 3,
        "settingsTab": "email",
        "host": "smtp.gmail.com"
      }
    ]
  }
  ```

Cada alerta incluye `channel`, `error` (como máximo 500 caracteres), `latestTimestamp`, `failureCount` y `settingsTab` (`email` o `ntfy`). Las alertas por correo electrónico pueden incluir `host`. Las alertas de NTFY pueden incluir `topic`.
- **Respuestas de Error**:
  - `400` `INVALID_CONFIGURATION`: falta el cuerpo de la solicitud POST, o `channels` está vacío o contiene un valor desconocido
  - `500` `INTERNAL_ERROR`: Error al realizar la lectura o Borrar las alertas
- **Notas**:
  - GET devuelve los canales que siguen presentando un Error para este administrador
  - POST registra un Borrar por administrador para cada canal listado que esté abierto actualmente, y luego devuelve las alertas restantes
  - Un Error posterior muestra el canal de nuevo, incluso cuando el texto del Error no ha cambiado
  - Una entrega correcta posterior para ese canal lo mantiene oculto
  - El marcador de Borrar se almacena en la configuración y no incluye secretos

## Borrar marcas de tiempo de Copia de seguridad atrasada - `/api/notifications/clear-overdue-timestamps` {/* #clear-overdue-timestamps---apinotificationsclear-overdue-timestamps */}
- **Endpoint**: `/api/notifications/clear-overdue-timestamps`
- **Método**: POST
- **Descripción**: Borrar todas las marcas de tiempo de las Notificaciones de Copia de seguridad atrasada, permitiendo que las Notificaciones se envíen de nuevo.
- **Autenticación**: Requiere sesión válida y token CSRF
- **Respuesta**:

  ```json
  {
    "message": "Overdue backup notification timestamps cleared successfully"
  }
  ```

- **Respuestas de Error**:
  - `500`: Error al Borrar las marcas de tiempo de Copia de seguridad atrasada
- **Notas**:
  - Borrar todas las marcas de tiempo de las Notificaciones de Copia de seguridad atrasada
  - Permite que las Notificaciones se envíen de nuevo
  - Útil para probar el Sistema de Notificaciones
