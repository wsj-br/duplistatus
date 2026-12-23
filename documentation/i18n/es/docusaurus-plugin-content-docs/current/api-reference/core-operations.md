# Operaciones principales {/* #core-operations */}

## Obtener datos del panel (consolidado) - `/api/dashboard` {/* #get-dashboard-data-consolidated---apidashboard */}
- **Endpoint**: `/api/dashboard`
- **Método**: GET
- **Descripción**: Devuelve los resúmenes y totales de los servidores visibles para el usuario que ha iniciado sesión, además del ámbito del grupo activo. Los datos del gráfico se obtienen por separado.
- **Autenticación**: Requiere una sesión autenticada. No se necesita un token CSRF para este GET.
- **Parámetros de consulta**:
  - `group` (opcional): Un ID de grupo de servidores, `ungrouped` o `all`. Omítalo o utilice `all` para incluir todos los servidores visibles para el usuario que ha iniciado sesión. Seleccionar un grupo Nunca expande el acceso al servidor de ese Usuario.
- **Respuesta**:

  ```json
  {
    "serversSummary": [
      {
        "id": "server-id",
        "name": "Server Name",
        "server_url": "https://duplicati.example.com",
        "alias": "",
        "note": "",
        "groupId": "group-id",
        "groupName": "Office",
        "hasPassword": false,
        "backupInfo": [
          {
            "name": "Backup Name",
            "lastBackupDate": "2024-03-20T10:00:00Z",
            "lastBackupId": "backup-id",
            "lastBackupStatus": "Success",
            "lastBackupDuration": "00:38:31",
            "lastBackupListCount": 1,
            "backupCount": 15,
            "statusHistory": ["Warning", "Success"],
            "fileCount": 1500,
            "fileSize": 126089687807,
            "storageSize": 43346796938,
            "uploadedSize": 2397229507,
            "warnings": 0,
            "errors": 0,
            "isBackupOverdue": false,
            "notificationEvent": "warnings",
            "expectedBackupDate": "2024-03-21T10:00:00Z",
            "expectedBackupElapsed": "22 hours",
            "lastNotificationSent": "N/A",
            "availableBackups": ["2024-03-20T10:00:00Z"],
            "duplicatiVersion": {
              "raw": "2.4.0.0",
              "versionNumber": "2.4.0.0",
              "channel": null,
              "latestVersionNumber": null,
              "comparison": "unavailable"
            }
          }
        ],
        "totalBackupCount": 15,
        "totalStorageSize": 43346796938,
        "totalFileCount": 1500,
        "totalFileSize": 126089687807,
        "totalUploadedSize": 2397229507,
        "haveOverdueBackups": false,
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastBackupStatus": "Success",
        "lastBackupDuration": "00:38:31",
        "lastBackupListCount": 1,
        "lastBackupName": "Backup Name",
        "lastBackupId": "backup-id",
        "lastOverdueCheck": "2024-03-20T12:00:00Z",
        "backupNames": ["Backup Name"],
        "backendVersion": "2.4.0.0",
        "duplicatiVersion": {
          "raw": "2.4.0.0",
          "versionNumber": "2.4.0.0",
          "channel": null,
          "latestVersionNumber": null,
          "comparison": "unavailable"
        }
      }
    ],
    "overallSummary": {
      "totalServers": 1,
      "totalBackups": 1,
      "totalBackupsRuns": 15,
      "totalUploadedSize": 2397229507,
      "totalStorageUsed": 43346796938,
      "totalBackupSize": 126089687807,
      "overdueBackupsCount": 0,
      "secondsSinceLastBackup": 7200
    },
    "groupScope": {
      "status": "group",
      "groupId": "group-id",
      "groupName": "Office"
    }
  }
  ```

- **Respuestas de error**:
  - `401`: Sesión autenticada no válida o ausente
  - `500`: Error del servidor al recuperar los datos del panel
- **Notas**:
  - `groupScope.status` es `all`, `group`, `ungrouped` o `unavailable`. Un grupo solicitado ausente o inaccesible devuelve `unavailable` con una lista de servidores vacía y totales en cero.
  - `secondsSinceLastBackup` se mide dentro del ámbito actual y es `null` cuando no contiene ninguna copia de seguridad.
  - Utilice [datos de gráfico agregados](chart-data-apis.md#get-aggregated-chart-data---apichart-dataaggregated) para gráficos y [resumen externo](external-apis.md) para integraciones.

## Obtener Todos los servidores - `/api/servers` {/* #get-all-servers---apiservers */}
- **Endpoint**: `/api/servers`
- **Method**: GET
- **Description**: Enumera los Servidores visibles para el Usuario que ha iniciado sesión. Opcionalmente, incluye la Información de la copia de seguridad.
- **Autenticación**: Requiere una sesión autenticada. No se necesita un token CSRF para este GET.
- **Parámetros de consulta**:
  - `includeBackups` (opcional): Establézcalo en `true` para incluir la Información de la copia de seguridad de cada Servidor
- **Respuesta** (sin parámetros):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "groupId": "group-id",
      "groupName": "Office"
    }
  ]
  ```

- **Respuesta** (con `includeBackups=true`):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "backupName": "Backup Name",
      "server_url": "http://localhost:8200",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "groupId": "group-id",
      "groupName": "Office",
      "hasPassword": true
    }
  ]
  ```

- **Respuestas de Error**:
  - `401`: Sesión autenticada no válida o ausente
  - `500`: Error del Servidor al obtener servidores
- **Notas**:
  - `groupId` y `groupName` son `null` para servidores Sin agrupar.
  - Cuándo `includeBackups=true`, devuelve combinaciones de copia de seguridad del servidor con URLs y estado de la contraseña
  - Consolida el endpoint `/api/servers-with-backups` Anterior (que ha sido eliminado)
  - Se utiliza para fines de selección, visualización y configuración de servidores
  - Incluye el campo `hasPassword` para indicar si el servidor tiene una contraseña almacenada

## Obtener Detalles del servidor - `/api/servers/:id` {/* #get-server-details---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Método**: GET
- **Descripción**: Recupera información sobre un servidor específico. Puede devolver información básica del servidor o información detallada, incluyendo copias de seguridad y datos de gráficos.
- **Autenticación**: Requiere una sesión válida y un token CSRF
- **Parámetros**:
  - `id`: el identificador del servidor
- **Parámetros de consulta**:
  - `includeBackups` (opcional): Establecer en `true` para incluir datos de copia de seguridad
  - `includeChartData` (opcional): Establecer en `true` para incluir datos de gráficos
- **Respuesta** (sin parámetros):

  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200"
  }
  ```

- **Respuesta** (con parámetros):

  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200",
    "backups": [
      { ... }
    ],
    "chartData": [
      { ... }
    ]
  }
  ```

- **Respuestas de error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `404`: Servidor no encontrado
  - `500`: Error del servidor al obtener los Detalles del servidor
- **Notas**:
  - Devuelve información básica del servidor cuando no se proporcionan parámetros de consulta
  - Establecer `includeBackups` o `includeChartData` en `true` devuelve los datos completos del servidor, incluyendo copias de seguridad y chartData
  - Se utiliza para la Configuración del servidor y las vistas de Detalles

## Actualizar servidor - `/api/servers/:id` {/* #update-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Método**: PATCH
- **Descripción**: Actualiza los Detalles del servidor, incluyendo Alias, Descripción y URL del servidor.
- **Autenticación**: Requiere una sesión válida y un token CSRF
- **Parámetros**:
  - `id`: el identificador del servidor
- **Cuerpo de la solicitud**:

  ```json
  {
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **Respuesta**:

  ```json
  {
    "message": "Server updated successfully",
    "serverId": "server-id",
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **Respuestas de error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `404`: Servidor no encontrado
  - `500`: Error del servidor durante la actualización
- **Notas**:
  - Actualiza el Alias del servidor, la Descripción y la URL del servidor
  - Todos los campos son opcionales
  - Se permiten cadenas vacías para todos los campos

## Eliminar servidor - `/api/servers/:id` {/* #delete-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Método**: DELETE
- **Descripción**: Elimina un servidor y todas sus copias de seguridad asociadas.
- **Autenticación**: Requiere una sesión válida y un token CSRF
- **Parámetros**:
  - `id`: el identificador del servidor

- **Respuesta**:

  ```json
  {
    "message": "Successfully deleted server and 15 backups",
    "status": 200,
    "changes": {
      "backupChanges": 15,
      "serverChanges": 1
    }
  }
  ```

- **Respuestas de error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `404`: Servidor no encontrado
  - `500`: Error del servidor durante la eliminación
- **Notas**: 
  - Esta operación es irreversible
  - Todos los datos de la Copia de seguridad asociados con el servidor se eliminarán permanentemente
  - El registro del servidor también se eliminará
  - Devuelve el recuento de copias de seguridad y Servidores eliminados

## Obtener datos del servidor con información de copia de seguridad atrasada - `/api/detail/:serverId` {/* #get-server-data-with-overdue-info---apidetailserverid */}
- **Endpoint**: `/api/detail/:serverId`
- **Método**: GET
- **Descripción**: Recupera información detallada del servidor, incluido el estado de la copia de seguridad atrasada.
- **Parámetros**:
  - `serverId`: el identificador del servidor

- **Respuesta**:

  ```json
  {
    "server": {
      "id": "server-id",
      "name": "Server Name",
      "backups": [...]
    },
    "overdueBackups": [
      {
        "serverName": "Server Name",
        "backupName": "Backup Name",
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastNotificationSent": "2024-03-20T12:00:00Z",
        "notificationEvent": "all",
        "expectedBackupDate": "2024-03-21T10:00:00Z",
        "expectedBackupElapsed": "2 hours ago"
      }
    ],
    "lastOverdueCheck": "2024-03-20T12:00:00Z"
  }
  ```

- **Respuestas de Error**:
  - `404`: Servidor no encontrado
  - `500`: Error del servidor al recuperar los detalles del servidor
- **Notas**:
  - Devuelve datos del servidor con información de la copia de seguridad atrasada
  - Incluye detalles y marcas de tiempo de la copia de seguridad atrasada
  - Se utiliza para la gestión y supervisión de copias de seguridad atrasadas

## Obtener Servidores duplicados - `/api/servers/duplicates` {/* #get-duplicate-servers---apiserversduplicates */}
- **Endpoint**: `/api/servers/duplicates`
- **Método**: GET
- **Descripción**: Recupera una lista de servidores duplicados según el ID de la máquina. Los Servidores duplicados son servidores que comparten el mismo ID de máquina pero se almacenan como registros separados en la base de datos.
- **Autenticación**: Requiere una sesión válida, un token CSRF y acceso de administrador
- **Respuesta**:

  ```json
  [
    {
      "machineId": "machine-id-123",
      "servers": [
        {
          "id": "server-id-1",
          "name": "Server Name 1",
          "alias": "Server Alias 1",
          "server_url": "http://localhost:8200",
          "backupCount": 5
        },
        {
          "id": "server-id-2",
          "name": "Server Name 2",
          "alias": "Server Alias 2",
          "server_url": "http://localhost:8200",
          "backupCount": 3
        }
      ]
    }
  ]
  ```

- **Respuestas de Error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Se requiere acceso de administrador
  - `500`: Error del servidor al recuperar los servidores duplicados
- **Notas**:
  - Solo los administradores pueden acceder a este endpoint
  - Devuelve grupos de servidores que comparten el mismo ID de máquina
  - Cada grupo contiene todos los servidores con el mismo ID de máquina
  - Se utiliza para identificar y Combinar servidores duplicados
  - Incluye detalles del servidor y recuentos de copias de seguridad para cada duplicado

## Combinar servidores - `/api/servers/merge` {/* #merge-servers---apiserversmerge */}
- **Endpoint**: `/api/servers/merge`
- **Método**: POST
- **Descripción**: Combina varios servidores en un servidor Destino. Todas las copias de seguridad de los servidores de origen se transfieren al servidor Destino y los servidores de origen se eliminan.
- **Autenticación**: Requiere una sesión válida, un token CSRF y acceso de administrador
- **Cuerpo de la solicitud**:

  ```json
  {
    "oldServerIds": ["server-id-1", "server-id-2"],
    "targetServerId": "server-id-3"
  }
  ```

- **Respuesta**:

  ```json
  {
    "success": true,
    "message": "Successfully merged 2 server(s) into target server",
    "backupIdsNormalized": 1
  }
  ```

- **Respuestas de Error**:
  - `400`: Cuerpo de solicitud no válido, faltan campos obligatorios o el servidor Destino está en la lista de servidores a combinar
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Se requiere acceso de administrador
  - `500`: Error del servidor durante la operación de combinación
- **Notas**:
  - Solo los administradores pueden realizar operaciones de combinación
  - El servidor Destino no debe estar en la lista de servidores a combinar
  - Todas las copias de seguridad de los servidores de origen se transfieren al servidor Destino
  - Los valores duplicados de `backup_id` para el mismo `backup_name` en el servidor combinado se normalizan al ID de la fila de la copia de seguridad más reciente
  - Los servidores de origen se eliminan después de una combinación exitosa
  - Esta operación es irreversible
  - Se utiliza para consolidar registros de servidores duplicados
  - Valida que oldServerIds sea una matriz no vacía
  - Valida que targetServerId se proporcione y sea una cadena
