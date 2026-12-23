# Esquema de base de datos {/* #database-schema */}

Este documento describe el esquema de base de datos SQLite utilizado por duplicati para almacenar los datos de las operaciones de copia de seguridad.

## Ubicación de la base de datos {/* #database-location */}

La base de datos se almacena en el directorio de datos de la aplicación:
- **Ubicación Predeterminada**: `/app/data/backups.db`
- **Volumen de Docker**: `duplistatus_data:/app/data`
- **Nombre de archivo**: `backups.db`

El directorio de datos también contiene `.duplistatus.key`, que es necesario para restaurar la configuración cifrada. Consulte [Database Backup](../user-guide/settings/database-maintenance.md#database-backup).

## Sistema de migración de base de datos {/* #database-migration-system */}

duplistatus utiliza un sistema de migración automatizado para gestionar los cambios en el esquema de la base de datos entre versiones.

### Historial de versiones de migración {/* #migration-version-history */}

A continuación se muestran las versiones de migración históricas que llevaron la base de datos a su estado Actual:

- **Esquema v1.0** (Aplicación v0.6.x y anteriores): Esquema de base de datos inicial con tablas de máquinas y copias de seguridad
- **Esquema v2.0** (Aplicación v0.7.x): Se añadieron columnas faltantes y la tabla de configuraciones
- **Esquema v3.0** (Aplicación v0.7.x): Se renombró la tabla de máquinas a Servidores, se añadió la columna server_url
- **Esquema v3.1** (Aplicación v0.8.x): Se mejoraron los campos de datos de copia de seguridad, se añadió la columna server_password
- **Esquema v4.0** (Aplicación v0.9.x / v1.0.x): Se añadió el Control de acceso de Usuario (tablas de usuarios, sesiones, audit_log)
- **Esquema v4.1** (Aplicación v1.5.x): Se añadieron `api_keys` y claves de configuración Predeterminada para la autenticación opcional mediante clave API, listas de permitidos de IP y límites de Subir
- **Esquema v4.2** (Aplicación v1.5.x): Se añadió el registro `daily_summary_deliveries` y la configuración `daily_summary` Predeterminada para las Notificaciones de Resumen diario opcionales
- **Esquema v4.3** (Aplicación v1.5.x): Se añadieron `users.access_all_servers` y `user_servers` para el Acceso al servidor por Usuario
- **Schema v4.4** (Versión 1.6.0 de la aplicación): Se añadió `server_groups`, `servers.group_id`, `users.access_group_id`, informes de Resumen diario de grupo y filas de entrega por destinatario
- **Schema v4.5** (Versión 1.6.0 de la aplicación): Se añadió `server_groups.notification_recipients_json` para Destinatarios de correos de copia de seguridad y `api_keys.group_id` para un grupo opcional en una clave de Lectura o Subir

Versión 1.6.0 Usos **Schema v4.5**.

### Proceso de migración {/* #migration-process */}

1. **Copia de seguridad automática**: Crea una copia de seguridad antes de la migración
2. **Actualización del esquema**: Actualiza la estructura de la base de datos
3. **Migración de datos**: Conserva los datos existentes
4. **Verificación**: Confirma que la migración se realizó correctamente

## Tablas {/* #tables */}

### Tabla de Servidores {/* #servers-table */}

Almacena información sobre los servidores de duplicati que se están supervisando.

#### Campos {/* #fields */}

| Campo             | Tipo             | Descripción                        |
|-------------------|------------------|------------------------------------|
| `id`              | TEXT PRIMARY KEY | Identificador único del servidor           |
| `name`            | TEXT NOT NULL    | Nombre del servidor de duplicati         |
| `server_url`      | TEXT             | URL del servidor duplicati         |
| `alias`           | TEXT             | Nombre descriptivo definido por el usuario         |
| `note`            | TEXT             | Notas/Descripción definida por el usuario     |
| `server_password` | TEXT             | Contraseña del servidor para la autenticación |
| `group_id`        | TEXT             | Grupo de servidores opcional; nulo significa Sin agrupar. Eliminar el grupo borra este valor |
| `created_at`      | DATETIME         | Marca de tiempo de creación del servidor          |

### Tabla de Copia de seguridad {/* #backups-table */}

Almacena los datos de la operación de copia de seguridad recibidos de los servidores duplicati.

#### Campos clave {/* #key-fields */}

| Campo              | Tipo              | Descripción                                    |
|--------------------|-------------------|------------------------------------------------|
| `id`               | TEXT PRIMARY KEY  | Identificador único de la copia de seguridad                       |
| `server_id`        | TEXT NOT NULL     | Referencia a la tabla de Servidores                     |
| `backup_name`      | TEXT NOT NULL     | Nombre del trabajo de copia de seguridad                                |
| `backup_id`        | TEXT NOT NULL     | ID de copia de seguridad de duplicati                       |
| `date`             | DATETIME NOT NULL | Hora de ejecución de la copia de seguridad                          |
| `status`           | TEXT NOT NULL     | Estado de la copia de seguridad (Correcto, Advertencia, Error, Fatal) |
| `duration_seconds` | INTEGER NOT NULL  | Duración en segundos                            |
| `size`             | INTEGER           | Tamaño de los archivos de origen                           |
| `uploaded_size`    | INTEGER           | Tam. de datos cargados                          |
| `examined_files`   | INTEGER           | Número de archivos examinados                       |
| `warnings`         | INTEGER           | Número de advertencias                             |
| `errors`           | INTEGER           | Número de errores                               |
| `created_at`       | DATETIME          | Marca de tiempo de creación del registro                      |

#### Matrices de mensajes (almacenamiento JSON) {/* #message-arrays-json-storage */}

| Campo               | Tipo | Descripción                             |
|---------------------|------|-----------------------------------------|
| `messages_array`    | TEXT | Matriz JSON de mensajes de registro              |
| `warnings_array`    | TEXT | Matriz JSON de mensajes de advertencia          |
| `errors_array`      | TEXT | Matriz JSON de mensajes de error            |
| `available_backups` | TEXT | Matriz JSON de versiones de copia de seguridad disponibles |

#### Campos de operación de archivos {/* #file-operation-fields */}

| Campo                 | Tipo    | Descripción                  |
|-----------------------|---------|------------------------------|
| `examined_files`      | INTEGER | Archivos examinados durante la copia de seguridad |
| `opened_files`        | INTEGER | Archivos abiertos para la copia de seguridad      |
| `added_files`         | INTEGER | Nuevos archivos añadidos a la copia de seguridad    |
| `modified_files`      | INTEGER | Archivos modificados en la copia de seguridad     |
| `deleted_files`       | INTEGER | Archivos eliminados de la copia de seguridad    |
| `deleted_folders`     | INTEGER | Carpetas eliminadas de la copia de seguridad  |
| `added_folders`       | INTEGER | Carpetas añadidas a la copia de seguridad      |
| `modified_folders`    | INTEGER | Carpetas modificadas en la copia de seguridad   |
| `not_processed_files` | INTEGER | Archivos no procesados          |
| `too_large_files`     | INTEGER | Archivos demasiado grandes para procesar   |
| `files_with_error`    | INTEGER | Archivos con errores            |
| `added_symlinks`      | INTEGER | Enlaces simbólicos añadidos         |
| `modified_symlinks`   | INTEGER | Enlaces simbólicos modificados      |
| `deleted_symlinks`    | INTEGER | Enlaces simbólicos eliminados       |

#### Tam. de archivo Fields {/* #file-size-fields */}

| Field                    | Type    | Descripción                          |
|--------------------------|---------|--------------------------------------|
| `size_of_examined_files` | INTEGER | Tamaño de los archivos examinados durante la Copia de seguridad |
| `size_of_opened_files`   | INTEGER | Tamaño de los archivos abiertos para la Copia de seguridad      |
| `size_of_added_files`    | INTEGER | Tamaño de los archivos nuevos añadidos a la Copia de seguridad    |
| `size_of_modified_files` | INTEGER | Tamaño de los archivos modificados en la Copia de seguridad     |

#### Estado Fields {/* #operation-status-fields */}

| Field                    | Type              | Descripción                    |
|--------------------------|-------------------|--------------------------------|
| `parsed_result`          | TEXT NOT NULL     | Resultado de la operación analizada        |
| `main_operation`         | TEXT NOT NULL     | Tipo de operación principal            |
| `interrupted`            | BOOLEAN           | Si la Copia de seguridad fue interrumpida |
| `partial_backup`         | BOOLEAN           | Si la Copia de seguridad fue Parcial     |
| `dryrun`                 | BOOLEAN           | Si la Copia de seguridad fue una prueba |
| `version`                | TEXT              | Versión de duplicati utilizada         |
| `begin_time`             | DATETIME NOT NULL | Hora de inicio de la Copia de seguridad              |
| `end_time`               | DATETIME NOT NULL | Hora de finalización de la Copia de seguridad                |
| `warnings_actual_length` | INTEGER           | Recuento real de Advertencias          |
| `errors_actual_length`   | INTEGER           | Recuento real de Errores            |
| `messages_actual_length` | INTEGER           | Recuento real de Mensajes          |

#### Estadísticas Fields {/* #backend-statistics-fields */}

| Campo                            | Tipo     | Descripción                       |
|----------------------------------|----------|-----------------------------------|
| `bytes_downloaded`               | INTEGER  | Bytes descargados del destino |
| `known_file_size`                | INTEGER  | Tam. de archivo conocido en el destino    |
| `last_backup_date`               | DATETIME | Fecha de la últ. copia de seguridad en el destino   |
| `backup_list_count`              | INTEGER  | Número de versiones de copia de seguridad         |
| `reported_quota_error`           | BOOLEAN  | Error de cuota notificado              |
| `reported_quota_warning`         | BOOLEAN  | Advertencia de cuota notificada            |
| `backend_main_operation`         | TEXT     | Operación principal del backend            |
| `backend_parsed_result`          | TEXT     | Resultado analizado del backend             |
| `backend_interrupted`            | BOOLEAN  | Operación del backend interrumpida     |
| `backend_version`                | TEXT     | Versión del backend                   |
| `backend_begin_time`             | DATETIME | Hora de inicio de la operación del backend      |
| `backend_duration`               | TEXT     | Duración de la operación del backend        |
| `backend_warnings_actual_length` | INTEGER  | Recuento de Advertencias del backend            |
| `backend_errors_actual_length`   | INTEGER  | Recuento de Errores del backend              |

### Tabla de configuraciones {/* #configurations-table */}

Almacena la configuración de la aplicación.

#### Campos {/* #fields-1 */}

| Campo   | Tipo                      | Descripción                |
|---------|---------------------------|----------------------------|
| `key`   | TEXT PRIMARY KEY NOT NULL | Clave de configuración          |
| `value` | TEXT                      | Valor de configuración (JSON) |

#### Claves de configuración comunes {/* #common-configuration-keys */}

- `email_config`: Configuración de notificaciones por correo electrónico
- `ntfy_config`: Configuración de notificaciones NTFY
- `overdue_tolerance`: Configuración de tolerancia para copia de seguridad atrasada
- `notification_templates`: Plantillas de mensajes de notificación
- `daily_summary`: modo de Resumen diario, programación, zona horaria, URL del panel público opcional y anulación de Destinatario SMTP opcional (`smtpRecipient`; si está vacío, se utilizan los valores de Configuración de correo electrónico; una lista separada por comas reemplaza a ese destinatario y cada dirección recibe el mismo resumen)
- `cron_service`: programaciones de tareas cron, incluido `daily-summary-dispatch` (`minute hour * * *` de `daily_summary.utcTime`)
- `audit_retention_days`: periodo de Retención del registro de auditoría (Predeterminada: 90 días)
- `user.<userId>`: preferencias de visualización e Idioma por Usuario (JSON). Creado cuando el Usuario guarda o importa sus preferencias por primera vez. Se elimina junto con la cuenta de Usuario.

### Tabla de versión de base de datos {/* #database-version-table */}

Realiza un seguimiento de la versión del esquema de la base de datos para fines de migración.

#### Campos {/* #fields-2 */}

| Campo        | Tipo             | Descripción                |
|--------------|------------------|----------------------------|
| `version`    | TEXT PRIMARY KEY | Versión de la base de datos           |
| `applied_at` | DATETIME         | Cuándo se aplicó la migración |

### Tabla de Usuarios {/* #users-table */}

Almacena la información de la cuenta de usuario para la autenticación y el control de acceso.

#### Campos {/* #fields-3 */}

| Campo                   | Tipo                 | Descripción                         |
|-------------------------|----------------------|-------------------------------------|
| `id`                    | TEXT PRIMARY KEY     | Identificador único de usuario              |
| `username`              | TEXT UNIQUE NOT NULL | Nombre de usuario para iniciar sesión                  |
| `password_hash`         | TEXT NOT NULL        | Contraseña con hash Bcrypt              |
| `is_admin`              | BOOLEAN NOT NULL     | Si el usuario tiene privilegios de Administración   |
| `access_all_servers`    | INTEGER NOT NULL     | `1` cuando el usuario ve todos los servidores actuales y futuros. Los administradores permanecen en `1` |
| `access_group_id`       | TEXT                 | Cuando `access_all_servers` es `0`, el único grupo que este usuario puede ver. Nulo sin filas de `user_servers` significa Sin servidores. Eliminar el grupo borra este valor y no restaura el acceso a todos los servidores |
| `must_change_password`  | BOOLEAN              | Si se requiere un cambio de contraseña |
| `created_at`            | DATETIME             | Marca de tiempo de creación de la cuenta          |
| `updated_at`       | DATETIME         | Marca de tiempo de la últ. actualización                                                       |
| `last_login_at`         | DATETIME             | Marca de tiempo del último inicio de sesión correcto     |
| `last_login_ip`         | TEXT                 | Dirección IP del últ. inicio de sesión            |
| `failed_login_attempts` | INTEGER              | Recuento de intentos de inicio de sesión con Error      |
| `locked_until`          | DATETIME             | Expiración del bloqueo de cuenta (si está Bloqueado) |

### Tabla de sesiones {/* #sessions-table */}

Almacena datos de sesión de usuario para la autenticación y seguridad.

#### Campos {/* #fields-4 */}

| Campo             | Tipo              | Descripción                                                      |
|-------------------|-------------------|------------------------------------------------------------------|
| `id`              | TEXT PRIMARY KEY  | Identificador de sesión                                               |
| `user_id`         | TEXT              | Referencia a la tabla de Usuarios (puede ser nulo para sesiones no autenticadas) |
| `created_at`      | DATETIME          | Marca de tiempo de creación de la sesión                                       |
| `last_accessed`   | DATETIME          | Marca de tiempo del último acceso                                            |
| `expires_at`      | DATETIME NOT NULL | Marca de tiempo de expiración de la sesión                                     |
| `ip_address`      | TEXT              | Dirección IP del origen de la sesión                                     |
| `user_agent`    | TEXT                              | Cadena del Agente de usuario                                      |
| `csrf_token`      | TEXT              | Token CSRF para la sesión                                       |
| `csrf_expires_at` | DATETIME          | Expiración del token CSRF                                            |

### Tabla de Registro de auditoría {/* #audit-log-table */}

Almacena el rastro de auditoría de las Acciones de usuario y eventos del Sistema.

#### Campos {/* #fields-5 */}

| Campo           | Tipo                              | Descripción                                                       |
|-----------------|-----------------------------------|-------------------------------------------------------------------|
| `id`            | INTEGER PRIMARY KEY AUTOINCREMENT | Identificador único de entrada del Registro de auditoría                                 |
| `timestamp`     | DATETIME                          | Marca de tiempo del evento                                                   |
| `user_id`       | TEXT                              | Referencia a la tabla de Usuarios (puede ser nulo)                |
| `username`      | TEXT                              | Nombre de usuario en el momento de la Acción                      |
| `action`        | TEXT NOT NULL                     | Acción realizada                                                  |
| `category`      | TEXT NOT NULL                     | Categoría de la acción (p. ej., 'authentication', 'settings', 'backup') |
| `target_type`   | TEXT                              | Tipo de Destino (p. ej., 'server', 'backup', 'user')              |
| `target_id`     | TEXT                              | Identificador del Destino                                         |
| `details`       | TEXT                              | Detalles adicionales (JSON)                                       |
| `ip_address`    | TEXT                              | Dirección IP del solicitante                                      |
| `user_agent`    | TEXT                              | Cadena del Agente de usuario                                      |
| `status`        | TEXT NOT NULL                     | Estado de la acción ('success', 'failure', 'error')               |
| `error_message` | TEXT                              | Mensaje de error si la acción dio Error                           |

### Tabla de Claves API {/* #api-keys-table */}

Almacena hashes de Claves API para las API HTTP externas. El secreto en texto plano se muestra una vez durante la creación y Nunca se almacena.

#### Campos {/* #fields-6 */}

| Field          | Type             | Description                                              |
|----------------|------------------|----------------------------------------------------------|
| `id`           | TEXT PRIMARY KEY | Identificador único de clave                             |
| `name`         | TEXT NOT NULL    | Nombre para mostrar                                      |
| `key_hash`     | TEXT UNIQUE      | Hash SHA-256 del secreto                                 |
| `key_prefix`   | TEXT             | Primeros cuatro caracteres del secreto (para huellas)    |
| `key_suffix`   | TEXT             | Últimos cuatro caracteres del secreto (para huellas)     |
| `scope`        | TEXT NOT NULL    | `upload` o `read`                                       |
| `description`  | TEXT             | Descripción opcional                                     |
| `enabled`      | INTEGER          | `1` cuándo la clave está activa                               |
| `created_at`   | DATETIME         | Marca de tiempo de creación                                       |
| `created_by`   | TEXT             | ID de Usuario del administrador que creó la clave         |
| `expires_at`   | DATETIME         | Expiración opcional                                          |
| `last_used_at` | DATETIME         | Última lectura correcta                                      |
| `usage_count`  | INTEGER          | Recuento de uso correcto                                     |
| `group_id`     | TEXT             | Grupo opcional para una clave de lectura o subir. Null significa Todos los servidores. Eliminar el grupo deshabilita la clave y mantiene este valor |

Claves de configuración relacionadas en la tabla `configurations`: `external_api_require_api_key`, `ip_trusted_proxies`, `admin_ip_allowlist`, `external_api_ip_allowlist`, `upload_limits`.

### Tabla de entregas de Resumen diario {/* #daily-summary-deliveries-table */}

Libro mayor por Canal para la entrega de Correo electrónico de Resumen diario. Las filas heredadas pueden incluir un canal `ntfy` de versiones anteriores. Cada ocurrencia programada (o envío manual único) tiene como máximo una fila por canal. Las cargas útiles renderizadas se almacenan antes de Enviando para que los reintentos mantengan la misma instantánea. Las filas con más de 30 días de antigüedad se eliminan.

Si el proceso muere después de que un proveedor acepta un mensaje pero antes de que se registre el Correcto, ese canal puede ser reintentado (al menos una vez).

#### Campos {/* #fields-7 */}

| Campo              | Tipo             | Descripción                                                                 |
|--------------------|------------------|-----------------------------------------------------------------------------|
| `id`               | TEXT PRIMARY KEY | Identificador de entrega único                                                  |
| `occurrence_key`   | TEXT NOT NULL    | Clave programada `scheduled:UTC:{date}:{HH:mm}` o `manual:{uuid}`             |
| `channel`          | TEXT NOT NULL    | `email` o `ntfy`                                                           |
| `trigger`          | TEXT NOT NULL    | `scheduled`, `manual`, o `retry`                                           |
| `summary_date`     | TEXT NOT NULL    | Fecha de calendario local para la instantánea                                        |
| `time_zone`        | TEXT NOT NULL    | Zona horaria IANA guardada                                                         |
| `payload_json`     | TEXT             | Asunto renderizado, HTML, texto y campos NTFY                               |
| `state`            | TEXT NOT NULL    | `pending`, `sending`, `sent` o `failed`                                   |
| `attempt_count`    | INTEGER          | Intentos de entrega                                                           |
| `next_retry_at`    | DATETIME         | Cuándo se puede reclamar de nuevo un canal con Error |
| `lease_expires_at` | DATETIME         | Concesión de reclamación; una concesión obsoleta puede recuperarse                                 |
| `error`            | TEXT             | Último error, si existe                                                          |
| `created_at`       | DATETIME         | Marca de tiempo de creación de la fila                                                      |
| `updated_at`       | DATETIME         | Marca de tiempo de la últ. actualización                                                       |
| `sent_at`          | DATETIME         | Marca de tiempo de Correcto                                                           |
| `report_kind`      | TEXT NOT NULL    | `full` para el resumen del administrador, `group` para un Resumen del grupo          |
| `group_report_id`  | TEXT             | Informe de grupo que generó una fila de grupo                                     |
| `group_id`         | TEXT             | ID de grupo capturado cuándo se creó la fila del grupo                           |
| `group_name`       | TEXT             | Nombre del grupo capturado Cuándo se creó la fila del grupo                         |
| `scope_json`       | TEXT             | IDs de Servidor incluidos en una instantánea de grupo                                    |
| `audience_fingerprint` | TEXT         | Hash de esos ids de servidor y destinatarios. Un reintento se detiene cuándo ya no coincide |
| `retry_blocked`    | INTEGER NOT NULL | `1` Cuándo un reintento de grupo pendiente no debe ser enviado |

Un índice único en `(occurrence_key, channel)` evita envíos duplicados de la misma incidencia en el mismo Canal. Las claves de incidencia de grupo añaden `:group:{reportId}`, por lo que un informe de grupo no reemplaza la fila de resumen completo para el mismo minuto.

`server_groups` almacena el id de grupo, el Nombre único y `notification_recipients_json` para la Copia de seguridad y el correo electrónico de tarea atrasada. Esa lista es independiente de los Destinatarios del Resumen diario. `daily_summary_group_reports` almacena un informe por grupo (`recipients_json`, indicador de Habilitado y el último resultado). `daily_summary_delivery_recipients` almacena cada resultado de destinatario para una entrega de grupo. Eliminar un grupo borra las referencias del Servidor y del Usuario, deshabilita las Claves API de Lectura y Subir que almacenaban el id de grupo y elimina la fila del informe. Las filas de entrega permanecen.

## Gestión de sesiones {/* #session-management */}

### Almacenamiento de sesiones respaldado por base de datos {/* #database-backed-session-storage */}

Las sesiones se almacenan en la base de datos con una alternativa en memoria:
- **Almacenamiento principal**: tabla de sesiones respaldada por base de datos
- **Alternativa**: almacenamiento en memoria (soporte heredado o casos de Error)
- **ID de sesión**: cadena aleatoria criptográficamente segura
- **Expiración**: 90 días desde la creación de la sesión; el inicio de sesión comienza una nueva sesión. El inicio de producción y Restaurar base de datos Borrar sesiones existentes.
- **Protección CSRF**: Protección contra falsificación de petición en sitios cruzados
- **Limpieza automática**: Las sesiones Caducado se eliminan automáticamente

### Session API Endpoints {/* #session-api-endpoints */}

- `POST /api/session`: Crear nueva sesión
- `GET /api/session`: Validar sesión existente
- `DELETE /api/session`: Destruir sesión
- `GET /api/csrf`: Obtener token CSRF

## Indexes {/* #indexes */}

La base de datos incluye varios índices para un rendimiento de consulta óptimo:

- **Primary Keys**: Todas las tablas tienen índices de clave principal
- **Foreign Keys**: Referencias de Servidor en la tabla de copias de seguridad, referencias de Usuario en sesiones y registro de auditoría
- **Query Optimisation**: Índices en campos consultados frecuentemente
- **Date Indexes**: Índices en campos de Fecha para consultas basadas en tiempo
- **User Indexes**: Índice de Nombre de usuario para búsquedas rápidas de usuarios
- **Session Indexes**: Índices de caducidad y user_id para la gestión de sesiones
- **Audit Indexes**: Índices de Marca de tiempo, user_id, Acción, Categoría y Estado para consultas de auditoría
- **API Key Indexes**: Hash único, además de búsquedas de Habilitado/Ámbito para autenticación

## Relationships {/* #relationships */}

- **Servidores → Todas las copias de seguridad**: Relación de uno a muchos
- **Usuarios → Sesiones**: Relación de uno a muchos (las sesiones pueden existir sin usuarios)
- **Usuarios → Registro de auditoría**: Relación de uno a muchos (las entradas de auditoría pueden existir sin usuarios)
- **Usuarios → Claves API**: Relación de uno a muchos a través de `created_by` (las claves permanecen después de que el usuario sea eliminado)
- **Todas las copias de seguridad → Mensajes**: Matrices JSON incrustadas
- **Configurations**: Almacenamiento de clave-valor

## Data Types {/* #data-types */}

- **TEXT**: Datos de cadena, matrices JSON
- **INTEGER**: Datos numéricos, recuentos de archivos, tamaños
- **REAL**: Números de punto flotante, duraciones
- **DATETIME**: Datos de Marca de tiempo
- **BOOLEAN**: Valores verdadero/falso

## Backup Status Values {/* #backup-status-values */}

- **Success**: Copia de seguridad completada correctamente
- **Warning**: Copia de seguridad completada con Advertencias
- **Error**: Copia de seguridad completada con Errores
- **Fatal**: La copia de seguridad falló de forma Fatal

## Common Queries {/* #common-queries */}

### Obtener la última copia de seguridad para un Servidor {/* #get-latest-backup-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC 
LIMIT 1;
```

### Obtener Todas las copias de seguridad para un Servidor {/* #get-all-backups-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC;
```

### Obtener resumen del Servidor {/* #get-server-summary */}

```sql
SELECT 
  s.name,
  s.alias,
  COUNT(b.id) as backup_count,
  MAX(b.date) as last_backup,
  b.status as last_status
FROM servers s
LEFT JOIN backups b ON s.id = b.server_id
GROUP BY s.id;
```

### Obtener resumen general {/* #get-overall-summary */}

```sql
SELECT 
  COUNT(DISTINCT s.id) as total_servers,
  COUNT(b.id) as total_backups_runs,
  COUNT(DISTINCT s.id || ':' || b.backup_name) as total_backups,
  COALESCE(SUM(b.uploaded_size), 0) as total_uploaded_size,
  (
    SELECT COALESCE(SUM(b2.known_file_size), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_storage_used,
  (
    SELECT COALESCE(SUM(b2.size_of_examined_files), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_backuped_size
FROM servers s
LEFT JOIN backups b ON b.server_id = s.id;
```

### Limpieza de base de datos {/* #database-cleanup */}

```sql
-- Delete old backups (older than 30 days)
DELETE FROM backups 
WHERE date < datetime('now', '-30 days');

-- Delete servers with no backups
DELETE FROM servers 
WHERE id NOT IN (SELECT DISTINCT server_id FROM backups);
```

## Asignación de JSON a base de datos {/* #json-to-database-mapping */}

### Asignación del cuerpo de la solicitud de API a las columnas de la base de datos {/* #api-request-body-to-database-columns-mapping */}

Cuándo duplicati envía datos de Copia de seguridad a través de HTTP POST, la estructura JSON se asigna a las columnas de la base de datos:

```json
{
  "Data": {
    "ExaminedFiles": 15399,           // → examined_files
    "OpenedFiles": 1861,              // → opened_files
    "AddedFiles": 1861,               // → added_files
    "SizeOfExaminedFiles": 11086692615, // → size_of_examined_files
    "SizeOfOpenedFiles": 13450481,    // → size_of_opened_files
    "SizeOfAddedFiles": 13450481,     // → size_of_added_files
    "SizeOfModifiedFiles": 0,         // → size_of_modified_files
    "ParsedResult": "Success",        // → status
    "BeginTime": "2025-04-21T23:45:46.9712217Z", // → begin_time and date
    "Duration": "00:00:51.3856057",   // → duration_seconds (calculated)
    "WarningsActualLength": 0,        // → warnings_actual_length
    "ErrorsActualLength": 0           // → errors_actual_length
  },
  "Extra": {
    "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", // → server_id
    "machine-name": "WSJ-SER5",       // → server name
    "backup-name": "WSJ-SER5 Local files", // → backup_name
    "backup-id": "DB-2"               // → backup_id
  }
}
```

**Nota**: El campo `size` en la tabla de copias de seguridad almacena `SizeOfExaminedFiles` y `uploaded_size` almacena el tamaño real subido/transferido de la operación de copia de seguridad.
