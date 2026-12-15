# API externas {/* #external-apis */}

Estos endpoints están diseñados para su uso por otras aplicaciones e integraciones, por ejemplo [Homepage](../user-guide/homepage-integration.md). Están exentos de CSRF y no utilizan cookies de sesión.

La autenticación es opcional y está desactivada de forma predeterminada. Aunque las claves son opcionales, los clientes pueden omitir la clave o enviar una: se acepta y registra una clave válida con el ámbito correspondiente; una clave incorrecta se ignora y la solicitud continúa. Una clave de lectura válida limitada a un grupo de servidores permanece limitada a ese grupo incluso mientras las claves sean opcionales. Las solicitudes sin clave pueden seguir leyendo todos los servidores hasta que se habilite **Require API keys**. Cuando se habilita en [API Keys](../user-guide/settings/api-keys-settings.md), envíe la clave como `?api_key=`, `X-Api-Key` o `Authorization: Bearer`. Las claves de subida solo funcionan en `POST /api/upload`. Las claves de lectura solo funcionan en `/api/summary` y `/api/lastbackup*`. Una nueva clave de subida o lectura puede limitarse a un grupo, y ese límite permanece vigente incluso mientras las claves sean opcionales. Una clave de lectura con ámbito de grupo cuenta y devuelve solo los servidores de ese grupo. Una clave de subida con ámbito de grupo acepta solo los servidores de ese grupo, y un servidor que reporta por primera vez se crea en ese grupo. Un servidor fuera del grupo utiliza la misma respuesta de no encontrado que un servidor inexistente. Las claves en la cadena de consulta aparecen en los registros de acceso del proxy inverso.

Una [Lista blanca de IP](../user-guide/settings/ip-allowlist-settings.md) también puede restringir estas rutas. `/api/health` y `/api/ping` permanecen públicas mientras ambas listas estén desactivadas; cuando se habilita cualquiera de las listas, aceptan loopback y CIDR de la lista de administración o externa, y los clientes que no son loopback tienen una limitación de tasa.

## Obtener resumen general - `/api/summary` {/* #get-overall-summary---apisummary */}
- **Endpoint**: `/api/summary`
- **Method**: GET
- **Description**: Recupera un resumen de las operaciones de copia de seguridad. Una clave de lectura sin restricciones, o una solicitud sin clave mientras las claves son opcionales, incluye todos los servidores. Una clave de lectura con ámbito de grupo incluye solo los servidores de ese grupo. Los totales se calculan después de ese filtro.
- **Respuesta**:

  ```json
  {
    "totalServers": 3,
    "totalBackupsRuns": 9,
    "totalBackups": 9,
    "totalUploadedSize": 2397229507,
    "totalStorageUsed": 43346796938,
    "totalBackupSize": 126089687807,
    "overdueBackupsCount": 2,
    "secondsSinceLastBackup": 7200
  }
  ```

- **Error Responses**:
  - `401`: Clave API faltante o no válida cuando se requieren claves
  - `403`: El ámbito de la clave no es `read`, o la IP del cliente no está en la lista blanca externa
  - `429`: Límite de tasa de la API de lectura excedido
  - `500`: Error interno del servidor al obtener datos de resumen
- **Notes**:
  - En la versión 0.5.x, el campo `totalBackupedSize` fue reemplazado por `totalBackupSize`
  - En la versión 0.7.x, el campo `totalMachines` fue reemplazado por `totalServers`
  - El campo `overdueBackupsCount` muestra el número de copias de seguridad actualmente atrasadas
  - El campo `secondsSinceLastBackup` muestra la hora en segundos desde la última copia de seguridad en todos los servidores
  - Devuelve una respuesta de reserva con ceros si falla la obtención de datos
  - **Note**: Para uso interno del panel, considere usar `/api/dashboard` que incluye estos datos además de información adicional

## Obtener última copia de seguridad - `/api/lastbackup/:serverId` {/* #get-latest-backup---apilastbackupserverid */}
- **Endpoint**: `/api/lastbackup/:serverId`
- **Method**: GET
- **Description**: Recupera la información de la última copia de seguridad para un servidor específico. Una clave de lectura con ámbito de grupo recibe la misma respuesta de no encontrado para un servidor fuera de su grupo que para un servidor que no existe.
- **Parameters**:
  - `serverId`: el identificador del servidor (ID o nombre)

:::note
El identificador del servidor debe estar codificado en URL.
:::

- **Respuesta**:

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Backup Name",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backup": {
      "id": "backup-id",
      "server_id": "unique-server-id",
      "name": "Backup Name",
      "date": "2024-03-20T10:00:00Z",
      "status": "Success",
      "warnings": 0,
      "errors": 0,
      "messages": 150,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "uploadedSize": 331318892,
      "duration": "00:38:31",
      "duration_seconds": 2311.6018052,
      "durationInMinutes": 38.52669675333333,
      "knownFileSize": 27203688543,
      "backup_list_count": 10,
      "messages_array": ["message1", "message2"],
      "warnings_array": ["warning1"],
      "errors_array": [],
      "available_backups": ["v1", "v2", "v3"]
    },
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: Clave API faltante o no válida cuando se requieren claves
  - `403`: El ámbito de la clave no es `read`, o la IP del cliente no está en la lista blanca externa
  - `404`: Servidor no encontrado
  - `429`: Límite de tasa de la API de lectura excedido
  - `500`: Error interno del servidor
- **Notes**:
  - En la versión 0.7.x, la clave del objeto de respuesta cambió de `machine` a `server`
  - El identificador del servidor puede ser ID o nombre
  - Devuelve null para latest_backup si no existen copias de seguridad
  - Incluye encabezados de control de caché para evitar el almacenamiento en caché

## Obtener últimas copias de seguridad - `/api/lastbackups/:serverId` {/* #get-latest-backups---apilastbackupsserverid */}
- **Endpoint**: `/api/lastbackups/:serverId`
- **Method**: GET
- **Description**: Recupera la información de la última copia de seguridad para todas las copias de seguridad configuradas (p. ej., 'Archivos', 'Bases de datos') en un servidor específico. Una clave de lectura con ámbito de grupo recibe la misma respuesta de no encontrado para un servidor fuera de su grupo que para un servidor que no existe.
- **Parameters**:
  - `serverId`: el identificador del servidor (ID o nombre)

:::note
El identificador del servidor debe estar codificado en URL.
:::

- **Respuesta**:

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Default Backup",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backups": [
      {
        "id": "backup1",
        "server_id": "unique-server-id",
        "name": "Files",
        "date": "2024-03-20T10:00:00Z",
        "status": "Success",
        "warnings": 0,
        "errors": 0,
        "messages": 150,
        "fileCount": 249426,
        "fileSize": 113395849938,
        "uploadedSize": 331318892,
        "duration": "00:38:31",
        "duration_seconds": 2311.6018052,
        "durationInMinutes": 38.52669675333333,
        "knownFileSize": 27203688543,
        "backup_list_count": 10,
        "messages_array": "[\"message1\", \"message2\"]",
        "warnings_array": "[\"warning1\"]",
        "errors_array": "[]",
        "available_backups": ["v1", "v2", "v3"]
      },
      {
        "id": "backup2",
        "server_id": "unique-server-id",
        "name": "Databases",
        "date": "2024-03-20T11:00:00Z",
        "status": "Success",
        "warnings": 1,
        "errors": 0,
        "messages": 75,
        "fileCount": 125000,
        "fileSize": 56789012345,
        "uploadedSize": 123456789,
        "duration": "00:25:15",
        "duration_seconds": 1515.1234567,
        "durationInMinutes": 25.25205761166667,
        "knownFileSize": 12345678901,
        "backup_list_count": 5,
        "messages_array": ["message1"],
        "warnings_array": ["warning1"],
        "errors_array": [],
        "available_backups": ["v1", "v2"]
      }
    ],
    "backup_jobs_count": 2,
    "backup_names": ["Files", "Databases"],
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: Falta la clave de API o no es válida cuando se requieren claves
  - `403`: El Ámbito de la clave no es `read`, o la IP del cliente no está en la lista de permitidos externa
  - `404`: Servidor no encontrado
  - `429`: Se ha superado el límite de tasa de la API de Lectura
  - `500`: Error interno del servidor
- **Notes**:
  - En la Versión 0.7.x, la clave del objeto de respuesta cambió de `machine` a `server`, y el campo `backup_types_count` pasó a llamarse `backup_jobs_count`
  - El identificador del Servidor puede ser el ID o el Nombre
  - Devuelve la última Copia de seguridad para cada trabajo de copia de seguridad (backup_name) que tiene el servidor
  - A diferencia de `/api/lastbackup/:serverId` que devuelve solo la única copia de seguridad más reciente del servidor (independientemente del trabajo de copia de seguridad)
  - Incluye encabezados de control de caché para evitar el almacenamiento en caché

## Subir datos de copia de seguridad - `/api/upload` {/* #upload-backup-data---apiupload */}
- **Endpoint**: `/api/upload`
- **Method**: POST
- **Description**: Sube los datos de la operación de copia de seguridad para un servidor. Admite la detección de ejecuciones de copia de seguridad duplicadas y envía Notificaciones.
- **Request Body**: JSON enviado por duplicati con las siguientes opciones:

  ```bash
  --send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
  --send-http-log-level=Information
  --send-http-max-log-lines=500
  --allow-paths-in-log-messages=true
```

En versiones de duplicati anteriores a la 2.0.9.106, utilice `--send-http-url` con `--send-http-result-output-format=Json`. Consulte [Duplicati Server Configuration](../installation/duplicati-server-configuration.md).

- **Respuesta**:

  ```json
  {
    "success": true
  }
  ```

- **Error Responses**:
  - `400`: Faltan campos obligatorios en las secciones Extra o Data, o MainOperation no es válida
  - `401`: Falta la clave de API o no es válida cuando se requieren claves
  - `403`: El Ámbito de la clave no es `upload`, o la IP del cliente no está en la lista de permitidos externa
  - `404`: La clave de Subir está limitada a un grupo, y este servidor pertenece a un grupo diferente
  - `409`: Datos de copia de seguridad duplicados (ignorados)
  - `413`: El cuerpo de la solicitud supera el límite de tamaño de subida configurado (Predeterminada 5 MB)
  - `429`: Se ha superado el límite de tasa de subida o de Error de autenticación (`Retry-After` está Activado)
  - `500`: Error del servidor al procesar los datos de la copia de seguridad
- **Notes**:
  - Solo procesa operaciones de copia de seguridad (MainOperation debe ser "Backup")
  - Valida los campos obligatorios en la sección Extra: machine-id, machine-name, backup-name, backup-id
  - Valida los campos obligatorios en la sección Data: ParsedResult, BeginTime, Duración
  - Detecta automáticamente ejecuciones de copia de seguridad duplicadas y devuelve el Estado 409
  - Envía Notificaciones después de una inserción de copia de seguridad correcta (si está configurado)
  - Registra los datos de la solicitud en un archivo en el directorio `data` en la raíz del proyecto en modo de desarrollo para la depuración
  - Usos de transacción para la coherencia de los datos
