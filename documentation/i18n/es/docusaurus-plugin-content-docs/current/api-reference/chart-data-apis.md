# Datos del gráfico {/* #chart-data */}

## Obtener datos de gráfico agregados - `/api/chart-data/aggregated` {/* #get-aggregated-chart-data---apichart-dataaggregated */}
- **Endpoint**: `/api/chart-data/aggregated`
- **Método**: GET
- **Descripción**: Recupera datos de gráfico agregados de todos los servidores visibles para el usuario que ha iniciado sesión.
- **Autenticación**: Requiere una sesión autenticada. No se necesita un token CSRF para este GET.
- **Parámetros de consulta**:
  - `startDate` (opcional): Fecha de inicio para el filtrado (formato ISO)
  - `endDate` (opcional): Fecha de finalización para el filtrado (formato ISO)
  - `group` (opcional): Un ID de grupo de servidores, `ungrouped`, o `all`. Omítalo o utilice `all` para incluir todos los servidores visibles. Si el grupo solicitado falta o no es accesible, se devuelve una matriz vacía.
- **Respuesta**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Respuestas de error**:
  - `400`: Fecha no válida
  - `401`: Sesión autenticada faltante o no válida
  - `500`: Error del servidor al recuperar los datos del gráfico
- **Notas**:
  - La fecha de inicio Predeterminada es hace 90 días; la fecha de finalización predeterminada es ahora.
  - El parámetro `group` utiliza las mismas reglas de visibilidad que los [datos del panel](core-operations.md#get-dashboard-data-consolidated---apidashboard).

## Obtener datos de gráfico del servidor - `/api/chart-data/server/:serverId` {/* #get-server-chart-data---apichart-dataserverserverid */}
- **Endpoint**: `/api/chart-data/server/:serverId`
- **Método**: GET
- **Descripción**: Recupera datos de gráfico para un Servidor específico con filtrado de rango de tiempo (opcional).
- **Parámetros**:
  - `serverId`: el identificador del servidor
- **Parámetros de consulta**:
  - `startDate` (opcional): Fecha de inicio para el filtrado (formato ISO)
  - `endDate` (opcional): Fecha de finalización para el filtrado (formato ISO)
- **Respuesta**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Respuestas de error**:
  - `400`: Fecha no válida parámetros
  - `500`: Error del servidor al recuperar datos del gráfico
- **Notas**:
  - Admite filtrado de rango de tiempo con los parámetros startDate y endDate
  - Valida el formato de fecha antes de procesar
  - Devuelve datos de gráfico para un servidor específico

## Obtener datos de gráfico de copia de seguridad del servidor - `/api/chart-data/server/:serverId/backup/:backupName` {/* #get-server-backup-chart-data---apichart-dataserverserveridbackupbackupname */}
- **Endpoint**: `/api/chart-data/server/:serverId/backup/:backupName`
- **Método**: GET
- **Descripción**: Recupera datos de gráfico para un Servidor y Copia de seguridad específicos con filtrado de rango de tiempo (opcional).
- **Parámetros**:
  - `serverId`: el identificador del servidor
  - `backupName`: el Nombre de la copia de seguridad (codificado en URL)
- **Parámetros de consulta**:
  - `startDate` (opcional): Fecha de inicio para el filtrado (formato ISO)
  - `endDate` (opcional): Fecha de finalización para el filtrado (formato ISO)
- **Respuesta**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Respuestas de error**:
  - `400`: Fecha no válida parámetros
  - `500`: Error del servidor al recuperar datos del gráfico
- **Notas**:
  - Admite filtrado de rango de tiempo con los parámetros startDate y endDate
  - Valida el formato de fecha antes de procesar
  - Devuelve datos de gráfico para la combinación específica de servidor y copia de seguridad
  - El Nombre de la copia de seguridad debe estar codificado en URL
