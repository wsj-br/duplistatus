# Cambios en la API incompatibles con versiones anteriores {/* #backward-incompatible-api-changes */}

Este documento describe los cambios importantes en los endpoints de la API externa a través de diferentes versiones de duplistatus. Los endpoints de la API externa son aquellos diseñados para su uso por otras aplicaciones e Integraciones (por ejemplo, la integración con Homepage).

## Resumen {/* #overview */}

Este documento cubre los cambios importantes en los endpoints de la API externa que afectan a las integraciones, scripts y aplicaciones que consumen estos endpoints. Para los endpoints de la API interna utilizados por la interfaz web, los cambios se gestionan automáticamente y no requieren actualizaciones manuales.

:::note
Los endpoints de la API externa se mantienen para garantizar la compatibilidad con versiones anteriores siempre que sea posible. Los cambios importantes solo se introducen cuando es necesario para mejorar la consistencia, la seguridad o la funcionalidad.
:::

## Cambios específicos de la Versión {/* #version-specific-changes */}

### Versión 1.3.0 {/* #version-130 */}

**Sin cambios importantes en los endpoints de la API externa**

### Versión 1.2.1 {/* #version-121 */}

**Sin cambios importantes en los endpoints de la API externa**

### Versión 1.1.x {/* #version-11x */}

**Sin cambios importantes en los endpoints de la API externa**

### Versión 1.0.x {/* #version-10x */}

**Sin cambios importantes en los endpoints de la API externa**

### Versión 0.9.x {/* #version-09x */}

**Sin cambios importantes en los endpoints de la API externa**

La Versión 0.9.x introduce la autenticación y requiere que Todos los Usuarios inicien sesión. Cuándo se actualice desde la versión 0.8.x:

1. **Autenticación requerida**: Todas las páginas y los endpoints de la API interna ahora requieren autenticación
2. **Cuenta de Administración Predeterminada**: Se crea automáticamente una cuenta de administración predeterminada:
   - Nombre de usuario: `admin`
   - Contraseña: `Duplistatus09` (debe cambiarse al Iniciar sesión por primera vez)
3. **Invalidación de sesión**: Todas las sesiones existentes se invalidan
4. **Acceso a la API externa**: Los endpoints de la API externa (`/api/summary`, `/api/lastbackup`, `/api/lastbackups`, `/api/upload`) permanecen sin autenticación para mantener la compatibilidad con las integraciones y duplicati

### Versión 0.8.x {/* #version-08x */}

**Sin cambios importantes en los endpoints de la API externa**

La Versión 0.8.x no introduce ningún cambio importante en los endpoints de la API externa. Los siguientes endpoints permanecen sin cambios:

- `/api/summary` - La estructura de respuesta no ha cambiado
- `/api/lastbackup/{serverId}` - La estructura de respuesta no ha cambiado
- `/api/lastbackups/{serverId}` - La estructura de respuesta no ha cambiado
- `/api/upload` - El formato de solicitud/respuesta no ha cambiado

#### Mejoras de seguridad {/* #security-enhancements */}

Aunque no se realizaron cambios importantes en los puntos de conexión de las API externas, la Versión 0.8.x incluye mejoras de seguridad:

- **Protección CSRF**: La validación de tokens CSRF se aplica a las solicitudes de API que modifican el estado, pero las API externas siguen siendo compatibles
- **Seguridad de la Contraseña**: Los puntos de conexión de Contraseña están restringidos a la interfaz de Usuario por motivos de seguridad

:::note
Estas mejoras de seguridad no afectan a los puntos de conexión de las API externas utilizados para leer datos de Copia de seguridad. Si tiene scripts Personalizado que utilizan puntos de conexión internos, es posible que requieran el manejo de tokens CSRF.
:::

### Versión 0.7.x {/* #version-07x */}

La Versión 0.7.x introduce varios cambios importantes en los puntos de conexión de las API externas que requieren actualizaciones en las Integraciones externas.

#### Cambios importantes {/* #breaking-changes */}

##### Cambio de nombre de campos {/* #field-renaming */}

- `totalMachines` → `totalServers` en el punto de conexión `/api/summary`
- `machine` → `server` en los objetos de respuesta de la API
- `backup_types_count` → `backup_jobs_count` en el punto de conexión `/api/lastbackups/{serverId}`

##### Cambios en la ruta del punto de conexión {/* #endpoint-path-changes */}

- Todos los puntos de conexión de la API que utilizaban `/api/machines/...` ahora utilizan `/api/servers/...`
- Los nombres de los parámetros cambiaron de `machine_id` a `server_id` (la codificación de URL sigue funcionando con ambos)

#### Cambios en la estructura de respuesta {/* #response-structure-changes */}

La estructura de respuesta de varios puntos de conexión se ha actualizado para mayor coherencia:

##### `/api/summary` {/* #apisummary */}

**Antes (0.6.x y versiones anteriores):**

```json
{
  "totalMachines": 3,
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

**Después (0.7.x+):**

```json
{
  "totalServers": 3,  // Changed from "totalMachines"
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

##### `/api/lastbackup/{serverId}` {/* #apilastbackupserverid */}

**Antes (0.6.x y versiones anteriores):**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

**Después (0.7.x+):**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

##### `/api/lastbackups/{serverId}` {/* #apilastbackupsserverid */}

**Antes (0.6.x y versiones anteriores):**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_types_count": 2,  // Changed to "backup_jobs_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

**Después (0.7.x+):**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_jobs_count": 2,  // Changed from "backup_types_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

## Pasos de migración {/* #migration-steps */}

Si está actualizando desde una versión anterior a la 0.7.x, siga estos pasos:

1. **Actualizar referencias de campo**: Reemplace todas las referencias a nombres de campo antiguos por los nuevos
   - `totalMachines` → `totalServers`
   - `backup_types_count` → `backup_jobs_count`

2. **Actualizar claves de objeto**: Cambie `machine` por `server` en el análisis de respuestas
   - Actualice cualquier código que acceda a `response.machine` a `response.server`

3. **Actualizar rutas de endpoint**: Cambie cualquier endpoint que utilice `/api/machines/...` por `/api/servers/...`
   - Nota: Los parámetros aún pueden aceptar identificadores antiguos; las rutas deben actualizarse

4. **Probar integración**: Verifique que su integración funcione con la nueva estructura de API
   - Probar todo los endpoints que utiliza su aplicación
   - Verifique que el análisis de respuestas maneje correctamente los nuevos nombres de campo

5. **Actualizar documentación**: Actualice cualquier documentación interna que haga referencia a la API antigua
   - Actualice los ejemplos de API y las referencias a nombres de campo

## Compatibilidad {/* #compatibility */}

### Compatibilidad con versiones anteriores {/* #backward-compatibility */}

- **Versión 1.2.1**: Totalmente compatible con la estructura de API 1.1.x
- **Versión 1.1.x**: Totalmente compatible con la estructura de API 1.0.x
- **Versión 1.0.x**: Totalmente compatible con la estructura de API 0.9.x
- **Versión 0.9.x**: Totalmente compatible con la estructura de API 0.8.x
- **Versión 0.8.x**: Totalmente compatible con la estructura de API 0.7.x
- **Versión 0.7.x**: No es compatible con versiones anteriores a la 0.7.x
  - Los nombres de campo antiguos no funcionarán
  - Las rutas de endpoint antiguas no funcionarán

### Soporte futuro {/* #future-support */}

- Los nombres de campo antiguos de versiones anteriores a la 0.7.x no son compatibles
- Las rutas de endpoint antiguas de versiones anteriores a la 0.7.x no son compatibles
- Las versiones futuras mantendrán la estructura de API Actual a menos que sean necesarios cambios importantes

## Resumen de endpoints de API externa {/* #summary-of-external-api-endpoints */}

Los siguientes endpoints de API externa se mantienen por compatibilidad con versiones anteriores y permanecen sin autenticar:

| Endpoint | Método | Descripción | Cambios importantes |
|----------|--------|-------------|------------------|
| `/api/summary` | GET | Resumen general de operaciones de Copia de seguridad | 0.7.x: `totalMachines` → `totalServers` |
| `/api/lastbackup/{serverId}` | GET | Copia de seguridad más reciente de un Servidor | 0.7.x: `machine` → `server` |
| `/api/lastbackups/{serverId}` | GET | Últimas copias de seguridad para todos los Tareas de copia de seguridad | 0.7.x: `machine` → `server`, `backup_types_count` → `backup_jobs_count` |
| `/api/upload` | POST | Subir datos de copia de seguridad desde duplicati | Sin cambios importantes |

## ¿Necesitas Ayuda? {/* #need-help */}

Si necesitas asistencia para actualizar tu integración:

- **API Reference**: Comprobar la [API Reference](../api-reference/overview.md) para ver la documentación Actual de los puntos de conexión
- **API externas**: Ver [API externas](../api-reference/external-apis.md) para obtener documentación detallada de los puntos de conexión
- **Migration Guide**: Revisar la [Migration Guide](version_upgrade.md) para obtener información general sobre la migración
- **Release Notes**: Revisar las [Release Notes](../release-notes/0.8.x.md) específicas de la Versión para obtener contexto adicional
- **Support**: Abrir una incidencia en [GitHub](https://github.com/wsj-br/duplistatus/issues) para obtener soporte
