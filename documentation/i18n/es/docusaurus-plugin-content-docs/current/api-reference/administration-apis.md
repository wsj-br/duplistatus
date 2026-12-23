# Administración {/* #administration */}

## Recopilar copias de seguridad - `/api/backups/collect` {/* #collect-backups---apibackupscollect */}
- **Endpoint**: `/api/backups/collect`
- **Method**: POST
- **Description**: Recopila datos de copia de seguridad directamente desde un servidor duplicati a través de su API. Este endpoint detecta automáticamente el mejor protocolo de conexión (HTTPS con validación SSL, HTTPS con certificados autofirmados o HTTP como alternativa) y se conecta al servidor duplicati para recuperar la Información de la copia de seguridad y procesarla en la base de datos local.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "downloadJson": false
  }
  ```

- **Respuesta**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "serverAlias": "My Server",
    "stats": {
      "processed": 5,
      "skipped": 2,
      "errors": 0
    },
    "backupSettings": {
      "added": 2,
      "total": 7
    }
  }
  ```

- **Respuestas de error**:
  - `400`: Parámetros de solicitud no válidos o Error de conexión
  - `500`: Error del Servidor durante la Copia de seguridad recopilado
- **Notas**: 
  - El endpoint detecta automáticamente el protocolo de conexión óptimo (HTTPS → HTTPS con autofirmado → HTTP)
  - Los intentos de detección de protocolo se realizan en orden de preferencia de seguridad
  - Los tiempos de espera de conexión se pueden configurar mediante variables de entorno
  - Registra los datos Recopilado en modo de desarrollo para la depuración
  - Asegura que la Configuración de Copia de seguridad esté completa para Todos los servidores y copias de seguridad
  - Usos Puerto Predeterminada 8200 si no se especifica
  - El protocolo detectado y la URL del Servidor se almacenan automáticamente en la base de datos
  - `serverAlias` se recupera de la base de datos y puede estar vacío si no se ha establecido ningún Alias
  - El frontend debe usar `serverAlias || serverName` para fines de visualización
  - Admite tanto la descarga de JSON como los métodos de recopilación directa de API

## Limpiar copias de seguridad - `/api/backups/cleanup` {/* #cleanup-backups---apibackupscleanup */}
- **Endpoint**: `/api/backups/cleanup`
- **Method**: POST
- **Description**: Elimina datos de copia de seguridad antiguos según el periodo de retención. Este endpoint ayuda a gestionar el tamaño de la base de datos eliminando registros de copia de seguridad obsoletos mientras conserva los datos recientes e importantes.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "retentionPeriod": "6 months"
  }
  ```

- **Retention Periods**: `"6 months"`, `"1 year"`, `"2 years"`, `"Delete all data"`
- **Response**:

  ```json
  {
    "message": "Successfully deleted 15 old backups",
    "status": 200
  }
  ```

Para la opción "Eliminar todos los datos":

  ```json
  {
    "message": "Successfully deleted all 15 backups and 3 servers, and cleared configuration settings",
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `400`: Periodo de retención especificado no válido
  - `500`: Error del servidor durante la operación de limpieza con información detallada del Error
- **Notes**: 
  - La operación de limpieza es irreversible
  - Los datos de la Copia de seguridad se eliminan permanentemente de la base de datos
  - Los registros de la máquina se conservan incluso si se eliminan Todas las copias de seguridad
  - Cuando se selecciona "Eliminar todos los datos", se eliminan todas las máquinas y copias de seguridad y se borra la Configuración
  - Los informes de Error mejorados incluyen detalles y seguimiento de pila en modo de desarrollo
  - Admite tanto la retención basada en tiempo como la eliminación completa de datos

## Eliminar tarea de copia de seguridad - `/api/backups/delete-job` {/* #delete-backup-job---apibackupsdelete-job */}
- **Endpoint**: `/api/backups/delete-job`
- **Method**: DELETE
- **Description**: Elimina todos los registros de copia de seguridad para una combinación específica de servidor y copia de seguridad. Este endpoint solo está disponible en modo de desarrollo.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "serverId": "server-id",
    "backupName": "Backup Name"
  }
  ```

- **Respuesta**:

  ```json
  {
    "message": "Successfully deleted 5 backup record(s) for \"Files\" from server \"My Server\"",
    "status": 200,
    "deletedCount": 5,
    "serverName": "My Server",
    "backupName": "Files"
  }
  ```

- **Error Responses**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: La eliminación de la tarea de copia de seguridad solo está disponible en modo de desarrollo
  - `400`: El ID de servidor y el Nombre de la copia de seguridad son obligatorios
  - `404`: No se encontraron copias de seguridad para eliminar
  - `500`: Error del servidor durante la eliminación con información detallada del Error
- **Notes**: 
  - Esta operación solo está disponible en modo de desarrollo
  - Esta operación es irreversible
  - Todos los registros de copia de seguridad para la combinación de servidor y copia de seguridad especificada se eliminarán permanentemente
  - Devuelve el recuento de copias de seguridad eliminadas e información del servidor
  - Utiliza el Alias del servidor para la visualización si está disponible; de lo contrario, recurre al Nombre del servidor

## Sincronizar programaciones de copia de seguridad - `/api/backups/sync-schedule` {/* #sync-backup-schedules---apibackupssync-schedule */}
- **Endpoint**: `/api/backups/sync-schedule`
- **Method**: POST
- **Description**: Sincroniza la información de la programación de copias de seguridad desde un servidor duplicati. Este endpoint se conecta al servidor, recupera la información de programación para Todas las copias de seguridad y actualiza la Configuración de copia de seguridad local con detalles de programación, incluidos intervalos de repetición, días de la semana permitidos y Horas de programación.
- **Authentication**: Requiere una sesión válida y un token CSRF
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "serverId": "optional-server-id"
  }
  ```

O solo con serverId (usa la Contraseña almacenada):

  ```json
  {
    "serverId": "server-id"
  }
  ```

O con serverId y credenciales actualizadas:

  ```json
  {
    "serverId": "server-id",
    "hostname": "new-hostname.local",
    "port": 8200,
    "password": "new-password"
  }
  ```

- **Respuesta**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 5,
      "errors": 0
    }
  }
  ```

Con Errores::

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 3,
      "errors": 2
    },
    "errors": [
      "Backup Name 1: Error message",
      "Backup Name 2: Error message"
    ]
  }
  ```

- **Respuestas de error**:
  - `400`: Parámetros de solicitud no válidos, falta el Nombre de host/Contraseña cuando no se proporciona serverId, o Error de conexión
  - `404`: Servidor no encontrado (cuando se proporciona serverId) o no hay contraseña almacenada para el servidor
  - `500`: Error del servidor durante la sincronización de la programación
- **Notas**: 
  - El endpoint detecta automáticamente el protocolo de conexión óptimo (HTTPS → HTTPS con autofirmado → HTTP)
  - Se puede llamar solo con serverId para usar las credenciales del servidor almacenadas
  - Se puede llamar con serverId y nuevas credenciales para actualizar los Detalles de conexión del servidor
  - Se puede llamar con Nombre de host/Puerto/Contraseña sin serverId para servidores nuevos
  - Actualiza la Configuración de la Copia de seguridad con información de programación que incluye:
    - `expectedInterval`: El intervalo de repetición (p. ej., "Diario", "Semanal", "Mensual")
    - `allowedWeekDays`: Matriz de días de la semana permitidos (0=domingo, 1=lunes, etc.)
    - `time`: La Hora programada para la Copia de seguridad
  - Procesa Todas las copias de seguridad encontradas en el servidor
  - Devuelve Estadísticas sobre las copias de seguridad procesadas y cualquier Error encontrado
  - Registra eventos de auditoría para operaciones de sincronización correctas y con Error
  - Usa el Puerto Predeterminada 8200 si no se especifica

## Configurar servidor - `/api/servers/setup` {/* #set-up-server---apiserverssetup */}
- **Endpoint**: `/api/servers/setup`
- **Method**: POST
- **Descripción**: Se conecta a un servidor duplicati, aplica la configuración de informes HTTP que necesita duplistatus y registra o actualiza el servidor en la base de datos local.
- **Authentication**: Requiere una sesión de administrador y un token CSRF
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "duplistatusUrl": "http://duplistatus.local:9666/api/upload",
    "maxLogLines": 500
  }
  ```

Para actualizar un servidor existente, envíe `serverId` y omita `password` para reutilizar la Contraseña de duplicati almacenada.
- **Response**:

  ```json
  {
    "success": true,
    "serverId": "duplicati-machine-id",
    "serverName": "Server Name",
    "serverAlias": "",
    "serverUrl": "http://duplicati-server.local:8200",
    "requireApiKey": false,
    "appliedSettings": {
      "--send-http-json-urls": "http://duplistatus.local:9666/api/upload",
      "--send-http-log-level": "Information",
      "--send-http-max-log-lines": "500",
      "--allow-paths-in-log-messages": "true"
    }
  }
  ```

- **Respuestas de Error**:
  - `400`: Parámetros de solicitud no válidos o Falta la contraseña
  - `401`: Se requiere autenticación o Error de inicio de sesión en duplicati
  - `403`: Se requiere acceso de administrador
  - `404`: Servidor no encontrado
  - `500`: Error de conexión, actualización de Configuración o verificación
- **Notas**:
  - duplicati 2.0.9.106 y versiones posteriores reciben `--send-http-json-urls`. Las versiones anteriores reciben `--send-http-url` y `--send-http-result-output-format=Json`.
  - `--send-http-log-level=Information` se aplica siempre. `--allow-paths-in-log-messages=true` se aplica en duplicati 2.4.1.0 y versiones posteriores.
  - Las Claves API en la cadena de consulta de la URL de duplistatus se redactan en los registros de auditoría.
  - La interfaz de usuario puede Recopilar registros de copia de seguridad después de la configuración con `/api/backups/collect`.

## Probar conexión del Servidor - `/api/servers/test-connection` {/* #test-server-connection---apiserverstest-connection */}
- **Endpoint**: `/api/servers/test-connection`
- **Método**: POST
- **Descripción**: Prueba la conexión a un servidor duplicati para verificar que es accesible.
- **Cuerpo de la solicitud**:

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Respuesta**:

  ```json
  {
    "success": true,
    "message": "Connection successful"
  }
  ```

- **Respuestas de error**:
  - `400`: Formato de URL no válido o falta la URL del servidor
  - `500`: Error del servidor durante la prueba de conexión
- **Notas**: 
  - El endpoint valida el formato de la URL y prueba la conectividad
  - Devuelve Success si el servidor responde con un estado 401 (esperado para el endpoint de inicio de sesión sin credenciales)
  - Prueba la conexión al endpoint de inicio de sesión del servidor duplicati
  - Admite protocolos HTTP y HTTPS
  - Usa la Configuración de tiempo de espera para probar la conexión

## Obtener URL del Servidor - `/api/servers/:serverId/server-url` {/* #get-server-url---apiserversserveridserver-url */}
- **Endpoint**: `/api/servers/:serverId/server-url`
- **Método**: GET
- **Descripción**: Recupera la URL del servidor para un servidor específico.
- **Parámetros**:
  - `serverId`: el identificador del servidor

- **Respuesta**:

  ```json
  {
    "serverId": "server-id",
    "server_url": "http://localhost:8200"
  }
  ```

- **Respuestas de error**:
  - `404`: Servidor no encontrado
  - `500`: Error del servidor
- **Notas**:
  - Devuelve la URL del servidor para un servidor específico
  - Se usa para la gestión de conexiones de Servidores
  - Devuelve una cadena vacía si no hay ninguna URL de servidor configurada

## Actualizar URL del Servidor - `/api/servers/:serverId/server-url` {/* #update-server-url---apiserversserveridserver-url */}
- **Endpoint**: `/api/servers/:serverId/server-url`
- **Método**: PATCH
- **Descripción**: Actualiza la URL del servidor para un servidor específico.
- **Autenticación**: Requiere una sesión válida y un token CSRF
- **Parámetros**:
  - `serverId`: el identificador del servidor
- **Cuerpo de la solicitud**:

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Respuesta**:

  ```json
  {
    "message": "Server URL updated successfully",
    "serverId": "server-id",
    "serverName": "Server Name",
    "server_url": "http://localhost:8200"
  }
  ```

- **Respuestas de error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `400`: Formato de URL no válido
  - `404`: Servidor no encontrado
  - `500`: Error del servidor durante la actualización
- **Notas**: 
  - El endpoint valida el formato de la URL antes de actualizar
  - Se permiten URL de servidor vacías o nulas
  - Admite protocolos HTTP y HTTPS
  - Devuelve la información actualizada del servidor

## Obtener Contraseña del Servidor - `/api/servers/:serverId/password` {/* #get-server-password---apiserversserveridpassword */}
- **Endpoint**: `/api/servers/:serverId/password`
- **Método**: GET
- **Descripción**: Recupera un token CSRF para operaciones de Contraseña del servidor.
- **Autenticación**: Requiere una sesión válida
- **Parámetros**:
  - `serverId`: el identificador del servidor
- **Respuesta**:

  ```json
  {
    "csrfToken": "csrf-token-string",
    "serverId": "server-id"
  }
  ```

- **Respuestas de error**:
  - `401`: Sesión no válida o Caducado
  - `500`: Error al generar el token CSRF
- **Notas**:
  - Devuelve un token CSRF para usar con operaciones de actualización de Contraseña
  - La sesión debe ser válida para generar el token

## Actualizar Contraseña del Servidor - `/api/servers/:serverId/password` {/* #update-server-password---apiserversserveridpassword */}
- **Endpoint**: `/api/servers/:serverId/password`
- **Método**: PATCH
- **Descripción**: Actualiza la Contraseña para un servidor específico.
- **Autenticación**: Requiere una sesión válida y un token CSRF
- **Parámetros**:
  - `serverId`: el identificador del servidor
- **Cuerpo de la solicitud**:

  ```json
  {
    "password": "new-password"
  }
  ```

- **Respuesta**:

  ```json
  {
    "message": "Password updated successfully",
    "serverId": "server-id"
  }
  ```

- **Respuestas de error**:
  - `400`: La Contraseña debe ser una cadena
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error al actualizar la contraseña
- **Notas**:
  - La Contraseña puede ser una cadena vacía para Borrar la Contraseña
  - La Contraseña se almacena de forma segura usando el Sistema de gestión de secretos

## Gestión de usuarios {/* #user-management */}

### Grupos de servidores - `/api/server-groups` {/* #server-groups---apiserver-groups */}
- **Endpoint**: `/api/server-groups`
- **Método**: GET, POST
- **Descripción**: GET devuelve los grupos visibles para el usuario que ha iniciado sesión, incluyendo el recuento de miembros. POST crea un grupo. El Nombre tiene entre 1 y 80 caracteres y es único sin distinguir entre mayúsculas y minúsculas. Un servidor pertenece a Un grupo o a ninguno.
- **Authentication**: Listar grupos visibles requiere una sesión autenticada. POST y las rutas de administración relacionadas requieren un administrador; solo las solicitudes que cambian el estado requieren un token CSRF.
- **Rutas relacionadas**:
  - `GET`, `PATCH` y `DELETE` `/api/server-groups/:id` leen el impacto de la eliminación, cambian el nombre o eliminan. Eliminar desagrupa los servidores, borra el acceso del grupo de usuario sin restaurar el acceso a todos los servidores y retira el resumen de ese grupo. Los servidores, las copias de seguridad y el historial de entrega permanecen
  - `GET /api/server-groups/roster` devuelve todos los grupos con sus Destinatarios de correos de copia de seguridad y cada servidor, incluidos los servidores Sin agrupar. Requiere una sesión de administrador
  - `GET /api/server-groups/:id/recipients` lee las Direcciones de correo electrónico de copia de seguridad del grupo. `PUT` las reemplaza usando una cadena `recipients`. Las direcciones están separadas por comas, puntos y coma o nuevas líneas; una cadena vacía borra la lista. Estos destinatarios se añaden a los correos electrónicos de copia de seguridad y de tareas atrasada elegibles y son independientes del Resumen diario
  - `POST /api/server-groups/moves/preview` con `{ "serverIds", "groupId" }` muestra una Vista previa de un movimiento masivo. `groupId` puede ser nulo para Sin agrupar. Los servidores que ya están en el Destino se omiten. La respuesta incluye una `revision` de la pertenencia Actual
  - `POST /api/server-groups/moves` con `{ "serverIds", "groupId", "revision" }` confirma esa Vista previa en una sola transacción. Un `revision` obsoleto devuelve `409` y no escribe nada
  - `POST /api/server-groups/impact` con `{ "serverId", "groupId" }` muestra una Vista previa de quién obtiene o pierde el acceso
  - `PATCH /api/servers/:serverId/group` con `{ "groupId" }` (o `null` para Sin agrupar) mueve un servidor. Esto es independiente de la actualización de metadatos del servidor, que sigue borrando los campos URL, Alias y Nota omitidos
  - Eliminar un grupo también deshabilita las Claves API de Lectura y Subir vinculadas a él. Su ID de grupo almacenado se mantiene, por lo que no pueden volver a habilitarse como claves sin restricciones
  - La fusión de servidores falla cuando el Destino y las fuentes pertenecen a más de un grupo con nombre

### Listar usuarios - `/api/users` {/* #list-users---apiusers */}
- **Endpoint**: `/api/users`
- **Método**: GET
- **Descripción**: Lista todos los usuarios con paginación y filtrado de búsqueda (opcional). Devuelve información del usuario, incluyendo el historial de inicio de sesión y el Estado de la cuenta.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Parámetros de consulta**:
  - `page` (opcional): Número de Página (Predeterminada: 1)
  - `limit` (opcional): Elementos por Página (Predeterminada: 50)
  - `search` (opcional): Término de búsqueda para Filtrar por nombre de usuario
- **Respuesta**:

  ```json
  {
    "users": [
      {
        "id": "user-id",
        "username": "admin",
        "isAdmin": true,
        "accessAllServers": true,
        "accessMode": "all",
        "accessGroupId": null,
        "serverIds": [],
        "mustChangePassword": false,
        "createdAt": "2024-01-01T00:00:00Z",
        "lastLoginAt": "2024-01-15T10:30:00Z",
        "lastLoginIp": "192.168.1.100",
        "failedLoginAttempts": 0,
        "lockedUntil": null,
        "isLocked": false
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 5,
      "totalPages": 1
    }
  }
  ```

- **Respuestas de Error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `500`: Error interno del servidor
- **Notas**:
  - Solo accesible para usuarios con perfil de Administración
  - Admite paginación y filtrado de búsqueda
  - Devuelve el Estado de la cuenta de usuario, incluyendo el estado de bloqueo

### Crear usuario - `/api/users` {/* #create-user---apiusers */}
- **Endpoint**: `/api/users`
- **Método**: POST
- **Descripción**: Crea una nueva cuenta de usuario. Puede generar una Contraseña temporal o utilizar una contraseña proporcionada.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Cuerpo de la solicitud**:

  ```json
  {
    "username": "newuser",
    "password": "optional-password",
    "isAdmin": false,
    "requirePasswordChange": true,
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- `username`: Obligatorio, debe tener entre 3 y 50 caracteres, único
  - `password`: (opcional), si no se proporciona, se genera una Contraseña temporal segura
  - `isAdmin`: (opcional), Predeterminada false. Los usuarios con perfil de Administración siempre reciben todos los servidores
  - `requirePasswordChange`: (opcional), Predeterminada true
  - `accessAllServers`: (opcional), Predeterminada true. Cuando es false, `serverIds` es el único conjunto de servidores que el usuario puede ver. Omita `accessMode` para mantener este comportamiento heredado
  - `accessMode`: (opcional) `all`, `servers` o `group`. Los modos son mutuamente excluyentes. Los administradores siempre se almacenan como `all`
  - `accessGroupId`: Obligatorio cuando `accessMode` es `group`. Los grupos desconocidos son rechazados. El acceso al grupo no almacena ningún `serverIds` y sigue la pertenencia Actual en cada solicitud
  - `serverIds`: Matriz (opcional) de ids de servidor existentes. Los ids desconocidos son rechazados. Se ignora cuando el usuario es un administrador o el acceso es `all`. Rechazado junto con un grupo
- **Respuesta**:

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "newuser",
      "isAdmin": false,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "generated-password-123"
  }
  ```

- `temporaryPassword` solo se incluye si la contraseña se generó automáticamente
- **Errores**: 
  - `400`: Formato de nombre de usuario no válido, infracción de la política de contraseñas o errores de validación
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `409`: El nombre de usuario ya existe
  - `500`: Error interno del servidor
- **Notas**:
  - Solo accesible para usuarios con rol de Administración
  - El nombre de usuario no distingue entre mayúsculas y minúsculas y se almacena en minúsculas
  - Si no se proporciona una contraseña, se genera una contraseña segura de 12 caracteres
  - Las contraseñas temporales generadas solo se devuelven una vez en la respuesta
  - La creación de usuarios se registra en el Registro de auditoría

### Actualizar usuario - `/api/users/:id` {/* #update-user---apiusersid */}
- **Endpoint**: `/api/users/:id`
- **Método**: PATCH
- **Descripción**: Actualiza la información del usuario, incluyendo el nombre de usuario, el estado de Administración, el requisito de cambio de contraseña y el restablecimiento de contraseña.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Parámetros**:
  - `id`: ID de usuario a actualizar
- **Cuerpo de la solicitud**:

  ```json
  {
    "username": "updated-username",
    "isAdmin": true,
    "requirePasswordChange": false,
    "resetPassword": true,
    "password": "optional-custom-password",
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- Todos los campos son opcionales
  - `accessAllServers`, `accessMode`, `accessGroupId` y `serverIds`: Mismas reglas que para la creación. Promover a un usuario a Administración otorga acceso a Todos los servidores. Degradarlo a un usuario normal restablece el acceso a Todos los servidores a menos que se envíe una lista o grupo Personalizado en la misma solicitud. Eliminar un grupo borra `accessGroupId` y deja a ese usuario sin acceso a ningún servidor
  - `resetPassword`: Si es verdadero, establece una nueva contraseña. `password`, cuando se proporciona, se utiliza después de las comprobaciones de política. Cuando se omite `password`, se genera una contraseña temporal
  - `requirePasswordChange`: Con `resetPassword`, el valor predeterminado es verdadero. Envíe `false` para borrar el indicador de cambio de contraseña obligatorio
- **Respuesta** (con restablecimiento de contraseña):

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "new-temp-password-456"
  }
  ```

- **Respuesta** (sin restablecimiento de contraseña):

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": false,
      "accessAllServers": true,
      "serverIds": []
    }
  }
  ```

- **Errores**:
  - `400`: Entrada no válida o errores de validación
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `404`: Usuario no encontrado
  - `409`: El nombre de usuario ya existe (si se cambia el nombre de usuario)
  - `500`: Error interno del servidor
- **Notas**:
  - Solo accesible para usuarios con rol de Administración
  - Los cambios de nombre de usuario se validan para garantizar su unicidad
  - Si se omite el restablecimiento de contraseña, se genera una contraseña temporal segura de 12 caracteres, que se devuelve una sola vez
  - Una contraseña de restablecimiento suministrada debe cumplir con la política de contraseñas y no se devuelve
  - Todos los cambios se registran en el Registro de auditoría

### Eliminar usuario - `/api/users/:id` {/* #delete-user---apiusersid */}
- **Endpoint**: `/api/users/:id`
- **Método**: DELETE
- **Descripción**: Elimina una cuenta de usuario. Impide eliminarse a sí mismo o la última cuenta de administrador.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Parámetros**:
  - `id`: ID de usuario a eliminar
- **Respuesta**:

  ```json
  {
    "success": true,
    "message": "User deleted successfully"
  }
  ```

- **Errores**:
  - `400`: No se puede eliminar su propia cuenta o la última cuenta de administrador
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `404`: Usuario no encontrado
  - `500`: Error interno del servidor
- **Notas**:
  - Solo accesible para usuarios con rol de Administración
  - No se puede eliminar su propia cuenta
  - No se puede eliminar la última cuenta de administrador (debe permanecer al menos un administrador)
  - La eliminación de usuarios se registra en el Registro de auditoría
  - Las sesiones asociadas se eliminan automáticamente (en cascada)

## Gestión del Registro de auditoría {/* #audit-log-management */}

### Listar registros de auditoría - `/api/audit-log` {/* #list-audit-logs---apiaudit-log */}
- **Endpoint**: `/api/audit-log`
- **Método**: GET
- **Descripción**: Recupera entradas del Registro de auditoría con capacidades de filtrado, paginación y búsqueda. Admite paginación basada en página y basada en desplazamiento.
- **Autenticación**: Requiere una sesión válida y un token CSRF (se requiere que el usuario haya iniciado sesión)
- **Parámetros de consulta**:
  - `page` (opcional): Número de página para la paginación basada en páginas
  - `offset` (opcional): Desplazamiento para la paginación basada en desplazamiento (tiene prioridad sobre la página)
  - `limit` (opcional): Elementos por página (Predeterminada: 50)
  - `startDate` (opcional): Filtrar registros desde esta Fecha (formato ISO)
  - `endDate` (opcional): Filtrar registros hasta esta Fecha (formato ISO)
  - `userId` (opcional): Filtrar por ID de Usuario
  - `username` (opcional): Filtrar por Nombre de usuario
  - `action` (opcional): Filtrar por nombre de Acción
  - `category` (opcional): Filtrar por Categoría (`auth`, `user_management`, `config`, `backup`, `server`)
  - `status` (opcional): Filtrar por Estado (`success`, `failure`, `error`)
- **Respuesta**:

  ```json
  {
    "logs": [
      {
        "id": 1,
        "timestamp": "2024-01-15T10:30:00Z",
        "userId": "user-id",
        "username": "admin",
        "action": "login",
        "category": "auth",
        "targetType": "user",
        "targetId": "user-id",
        "status": "success",
        "ipAddress": "192.168.1.100",
        "userAgent": "Mozilla/5.0...",
        "details": {
          "is_admin": true
        },
        "errorMessage": null
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 150,
      "totalPages": 3
    }
  }
  ```

- **Respuestas de error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error interno del servidor
- **Notas**:
  - Admite paginación basada en páginas (`page`) y basada en desplazamiento (`offset`)
  - El campo `details` contiene JSON analizado con contexto adicional
  - Todas las consultas al Registro de auditoría se registran

### Obtener valores de filtro del Registro de auditoría - `/api/audit-log/filters` {/* #get-audit-log-filter-values---apiaudit-logfilters */}
- **Endpoint**: `/api/audit-log/filters`
- **Método**: GET
- **Descripción**: Recupera los valores de filtro únicos disponibles para filtrar los registros de auditoría. Devuelve todas las acciones, categorías y estados distintos que existen en la base de datos del registro de auditoría. Útil para completar los menús desplegables de filtro en la interfaz de usuario.
- **Autenticación**: Requiere una sesión válida y un token CSRF (se requiere que el usuario haya iniciado sesión)
- **Respuesta**:

  ```json
  {
    "actions": [
      "login",
      "logout",
      "user_created",
      "user_updated",
      "config_updated"
    ],
    "categories": [
      "auth",
      "user_management",
      "config",
      "backup",
      "server"
    ],
    "statuses": [
      "success",
      "failure",
      "error"
    ]
  }
  ```

- **Respuestas de error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error interno del servidor
- **Notas**:
  - Devuelve matrices de valores únicos de la base de datos del registro de auditoría
  - Los valores se ordenan alfabéticamente
  - Se devuelven matrices vacías si no existen datos o en caso de error
  - Utilizado por el Visor de registros de auditoría para completar dinámicamente los menús desplegables de filtro

### Descargar registros de auditoría - `/api/audit-log/download` {/* #download-audit-logs---apiaudit-logdownload */}
- **Endpoint**: `/api/audit-log/download`
- **Método**: GET
- **Descripción**: Descarga los registros de auditoría en formato CSV o JSON con filtrado opcional. Útil para análisis externo y generación de informes.
- **Autenticación**: Requiere una sesión válida y un token CSRF (se requiere que el usuario haya iniciado sesión)
- **Parámetros de consulta**:
  - `format` (opcional): Formato de exportación - `csv` o `json` (Predeterminada: `csv`)
  - `startDate` (opcional): Filtrar registros desde esta Fecha (formato ISO)
  - `endDate` (opcional): Filtrar registros hasta esta Fecha (formato ISO)
  - `userId` (opcional): Filtrar por ID de Usuario
  - `username` (opcional): Filtrar por Nombre de usuario
  - `action` (opcional): Filtrar por nombre de Acción
  - `category` (opcional): Filtrar por Categoría
  - `status` (opcional): Filtrar por Estado
- **Respuesta** (CSV):
  - Content-Type: `text/csv`
  - Content-Disposition: `attachment; filename="audit-log-YYYY-MM-DD.csv"`
  - Archivo CSV con encabezados: ID, Marca de tiempo, ID de Usuario, Nombre de usuario, Acción, Categoría, Tipo de destino, ID de destino, Estado, Dirección IP, Agente de usuario, Detalles, Mensaje de error
- **Respuesta** (JSON):
  - Content-Type: `application/json`
  - Content-Disposition: `attachment; filename="audit-log-YYYY-MM-DD.json"`
  - Matriz JSON de entradas del registro de auditoría
- **Respuestas de error**:
  - `400`: No hay registros para exportar
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error interno del servidor
- **Notas**:
  - El límite de exportación es de 10.000 registros
  - El formato CSV escapa correctamente los caracteres especiales
  - El campo Detalles en CSV está serializado en JSON
  - El nombre del archivo incluye la Fecha Actual

### Limpiar registros de auditoría - `/api/audit-log/cleanup` {/* #cleanup-audit-logs---apiaudit-logcleanup */}
- **Endpoint**: `/api/audit-log/cleanup`
- **Método**: POST
- **Descripción**: Activa manualmente la limpieza de registros de auditoría antiguos según el periodo de retención. Admite el modo de prueba (dry-run) para obtener una vista previa de lo que se eliminaría.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Cuerpo de la solicitud**:

  ```json
  {
    "retentionDays": 90,
    "dryRun": false
  }
  ```

- `retentionDays` (opcional): Anular días de retención (30-365), de lo contrario utiliza el valor configurado
  - `dryRun` (opcional): Si es true, solo devuelve lo que se eliminaría sin llegar a borrarlo realmente
- **Respuesta** (prueba):

  ```json
  {
    "dryRun": true,
    "wouldDeleteCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90,
    "cutoffDate": "2024-01-01"
  }
  ```

- **Respuesta** (limpieza real):

  ```json
  {
    "success": true,
    "deletedCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90
  }
  ```

- **Respuestas de error**:
  - `400`: Días de retención no válidos (deben estar entre 30 y 365)
  - `401`: No autorizado: sesión o token CSRF no válido
  - `403`: Prohibido: se requieren privilegios de Administración
  - `500`: Error interno del servidor
- **Notas**:
  - Solo accesible para usuarios con privilegios de Administración
  - La retención Predeterminada es de 90 días si está no configurado
  - La operación de limpieza se registra en el Registro de auditoría
  - El modo de prueba (dry-run) es útil para previsualizar el impacto de la limpieza

### Obtener Retención del registro de auditoría - `/api/audit-log/retention` {/* #get-audit-log-retention---apiaudit-logretention */}
- **Endpoint**: `/api/audit-log/retention`
- **Método**: GET
- **Descripción**: Recupera la configuración Actual de retención del Registro de auditoría en días.
- **Autenticación**: Requiere una sesión válida y un token CSRF (no se requiere un Usuario conectado)
- **Respuesta**:

  ```json
  {
    "retentionDays": 90
  }
  ```

- **Respuestas de error**:
  - `500`: Error interno del servidor
- **Notas**:
  - La retención Predeterminada es de 90 días si está no configurado
  - Se puede acceder sin autenticación (solo Lectura)

### Actualizar Retención del registro de auditoría - `/api/audit-log/retention` {/* #update-audit-log-retention---apiaudit-logretention */}
- **Endpoint**: `/api/audit-log/retention`
- **Método**: PATCH
- **Descripción**: Actualiza el periodo de retención del Registro de auditoría en días. Este ajuste determina cuánto tiempo se conservan los registros de auditoría antes de la limpieza automática.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Cuerpo de la solicitud**:

  ```json
  {
    "retentionDays": 120
  }
  ```

- `retentionDays`: Obligatorio, debe estar entre 30 y 365 días
- **Respuesta**:

  ```json
  {
    "success": true,
    "retentionDays": 120
  }
  ```

- **Respuestas de error**:
  - `400`: Días de retención no válidos (deben ser entre 30 y 365)
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `500`: Error interno del servidor
- **Notas**:
  - Solo accesible para usuarios con privilegios de Administración
  - El cambio de configuración se registra en el Registro de auditoría
  - El periodo de retención afecta a las operaciones de limpieza automática y manual

## Claves API {/* #api-keys */}

### Listar Claves API - `/api/api-keys` {/* #list-api-keys---apiapi-keys */}
- **Endpoint**: `/api/api-keys`
- **Método**: GET
- **Descripción**: Lista Todos las claves API. Los secretos Nunca se devuelven; cada clave incluye una Huella digital (`Qk7v…3xTa`).
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Respuestas de error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `500`: Error interno del servidor

### Crear clave API - `/api/api-keys` {/* #create-api-key---apiapi-keys */}
- **Endpoint**: `/api/api-keys`
- **Método**: POST
- **Descripción**: Crea una clave API con un Ámbito definido. El secreto en texto plano solo se devuelve en esta respuesta.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Cuerpo de la solicitud**:

  ```json
  {
    "name": "Duplicati uploads",
    "scope": "upload",
    "description": "Optional",
    "expiresAt": null,
    "groupId": null
  }
  ```

- `groupId`: Opcional. Omítalo o envíe `null` para cada servidor. Un ID de grupo limita esta nueva clave de Lectura o Subir a dicho grupo. El límite se fija en el momento de la creación.
- **Respuestas de Error**:
  - `400`: Falta el Nombre, ámbito no válido (`upload` o `read`), o `groupId` Desconocido
  - `401`: No autorizado: sesión o token CSRF no válido
  - `403`: Prohibido: se requieren privilegios de Administración
  - `500`: Error interno del servidor

### Actualizar clave API - `/api/api-keys/:id` {/* #update-api-key---apiapi-keysid */}
- **Endpoint**: `/api/api-keys/:id`
- **Método**: PATCH
- **Descripción**: Habilita o deshabilita una clave.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF

### Eliminar clave API - `/api/api-keys/:id` {/* #delete-api-key---apiapi-keysid */}
- **Endpoint**: `/api/api-keys/:id`
- **Método**: DELETE
- **Descripción**: Elimina una clave. Los clientes existentes que utilicen ese secreto pierden el acceso inmediatamente.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF

## Gestión de bases de datos {/* #database-management */}

### Copia de seguridad de la base de datos - `/api/database/backup` {/* #backup-database---apidatabasebackup */}
- **Endpoint**: `/api/database/backup`
- **Método**: GET
- **Descripción**: Crea una Copia de seguridad de la base de datos en formato binario (.db) o SQL (.sql). El archivo de copia de seguridad se descarga automáticamente con un nombre de archivo que incluye una marca de tiempo.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Parámetros de consulta**:
  - `format` (opcional): Formato de copia de seguridad - `db` (binario) o `sql` (volcado SQL). Predeterminada: `db`
- **Respuesta**:
  - Content-Type: `application/octet-stream` (para .db) o `text/plain` (para .sql)
  - Content-Disposition: `attachment; filename="duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db"` o `.sql`
  - Contenido de archivo binario (para .db) o contenido de texto SQL (para .sql)
- **Respuestas de error**:
  - `400`: Formato no válido (debe ser "db" o "sql")
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `500`: Error al crear la Copia de seguridad de base de datos
- **Notas**:
  - Solo accesible para usuarios con privilegios de Administración
  - El formato binario utiliza el método de copia de seguridad de SQLite para garantizar la integridad
  - El formato SQL crea un volcado de texto de todo el contenido de la base de datos
  - La Marca de tiempo en el nombre del archivo utiliza la zona horaria local del Servidor
  - La operación de copia de seguridad se registra en el Registro de auditoría
  - Los archivos temporales se eliminan automáticamente después de la descarga

### Restaurar base de datos - `/api/database/restore` {/* #restore-database---apidatabaserestore */}
- **Endpoint**: `/api/database/restore`
- **Método**: POST
- **Descripción**: Restaura la base de datos desde un archivo de copia de seguridad (formato .db o .sql). Crea una copia de seguridad de seguridad antes de restaurar y borra todas las sesiones después de la restauración por seguridad.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Cuerpo de la solicitud**: FormData con un campo de archivo llamado `database`
  - El archivo debe ser `.db`, `.sqlite`, `.sqlite3` (formato binario) o `.sql` (formato SQL)
  - Tam. de archivo máximo: 200MB
- **Respuesta**:

  ```json
  {
    "success": true,
    "message": "Database restored successfully from DB file",
    "safetyBackupPath": "duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db",
    "requiresReauth": true
  }
  ```

- **Respuestas de error**:
  - `400`: No se proporcionó ningún archivo, el Tam. de archivo supera el límite, formato de archivo no válido o error en la comprobación de integridad de la base de datos
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `500`: Error al restaurar la base de datos (la base de datos original se restaura desde la copia de seguridad de seguridad si la restauración falla)
- **Notas**:
  - Solo accesible para usuarios con privilegios de Administración
  - Crea automáticamente una copia de seguridad de seguridad antes de restaurar
  - Admite formatos binarios (.db) y SQL (.sql)
  - Valida la integridad de la base de datos después de la restauración
  - Si la restauración falla, se restaura automáticamente desde la copia de seguridad de seguridad
  - Todas las sesiones se borran después de una restauración correcta por seguridad
  - Devuelve `requiresReauth: true` para indicar que el Usuario debe Iniciar sesión de nuevo
  - La operación de restauración se registra en el Registro de auditoría
  - Para el formato SQL, valida el contenido SQL antes de la ejecución
  - La conexión a la base de datos se reinicializa después de la restauración
  - Todas las cachés se invalidan después de la restauración

## Marcas de tiempo de copia de seguridad {/* #backup-timestamps */}

### Obtener Últ. copia de seguridad Marcas de tiempo - `/api/backups/last-timestamps` {/* #get-last-backup-timestamps---apibackupslast-timestamps */}
- **Endpoint**: `/api/backups/last-timestamps`
- **Método**: GET
- **Descripción**: Recupera la Marca de tiempo de la última copia de seguridad para cada combinación de servidor y copia de seguridad. Devuelve un mapa para facilitar la búsqueda.
- **Autenticación**: Requiere sesión válida y token CSRF
- **Respuesta**:

  ```json
  {
    "timestamps": {
      "server-id-1:Backup Name 1": "2024-03-20T10:00:00Z",
      "server-id-1:Backup Name 2": "2024-03-20T11:00:00Z",
      "server-id-2:Backup Name 1": "2024-03-20T12:00:00Z"
    },
    "raw": [
      {
        "server_name": "Server Name",
        "server_id": "server-id-1",
        "backup_name": "Backup Name 1",
        "date": "2024-03-20T10:00:00Z"
      }
    ]
  }
  ```

- **Respuestas de error**:
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `500`: Error al obtener las marcas de tiempo de la última copia de seguridad
- **Notas**:
  - Devuelve tanto un mapa (para facilitar la búsqueda por `server_id:backup_name`) como un formato de matriz sin procesar
  - Incluye encabezados de control de caché para evitar el almacenamiento en caché
  - Útil para realizar un seguimiento de las horas de la última copia de seguridad en todas las combinaciones de servidor y copia de seguridad
  - Las marcas de tiempo están en formato ISO

## Gestión de Registros de la aplicación {/* #application-logs-management */}

### Obtener Registros de la aplicación - `/api/application-logs` {/* #get-application-logs---apiapplication-logs */}
- **Endpoint**: `/api/application-logs`
- **Método**: GET
- **Descripción**: Recupera entradas de los Registros de la aplicación desde archivos de registro. Admite la lectura de archivos de registro actuales y rotados con funcionalidad de seguimiento (tail).
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Parámetros de consulta**:
  - `file` (opcional): Nombre del archivo de registro a leer - `application.log`, `application.log.1`, `application.log.2`, etc. Si no se proporciona, devuelve la lista de archivos disponibles
  - `tail` (opcional): Número de líneas a devolver desde el final del archivo (predeterminada: 1000, min: 1, max: 10000)
- **Respuesta** (con parámetro de archivo):

  ```json
  {
    "logs": "log content as string...",
    "fileSize": 1024000,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 5000,
    "currentFile": "application.log",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **Respuesta** (sin parámetro de archivo):

  ```json
  {
    "logs": "",
    "fileSize": 0,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 0,
    "currentFile": "",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **Error**: 
  - `400`: Parámetro tail no válido (debe ser 1-10000) o formato de parámetro de archivo no válido
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `404`: Archivo de registro no encontrado
  - `500`: Error al leer el archivo de registro
- **Notas**:
  - Solo accesible para usuarios con privilegios de Administración
  - Admite la lectura del archivo de registro Actual y de archivos de registro rotados (hasta 10 archivos rotados)
  - Devuelve las últimas N líneas (tail) del archivo de registro especificado
  - El Nombre del archivo de registro se determina mediante la variable de entorno (Predeterminada: `application.log`)
  - Devuelve una lista de Archivos de registro disponibles cuando no se proporciona el parámetro de archivo
  - Los nombres de archivo se validan para evitar ataques de recorrido de directorios
  - Los archivos rotados se numeran secuencialmente (`.1`, `.2`, etc.)

### Exportar Registros de la aplicación - `/api/application-logs/export` {/* #export-application-logs---apiapplication-logsexport */}
- **Endpoint**: `/api/application-logs/export`
- **Método**: GET
- **Descripción**: Exporta las entradas de los registros de la aplicación en formato de texto filtrado. Admite el filtrado por nivel de registro y cadena de Buscar.
- **Autenticación**: Requiere privilegios de Administración, sesión válida y token CSRF
- **Parámetros de consulta**:
  - `file` (obligatorio): Nombre del archivo de registro a exportar - `application.log`, `application.log.1`, `application.log.2`, etc.
  - `logLevels` (opcional): Lista separada por comas de los niveles de registro a incluir - `INFO`, `WARN`, `ERROR` (Predeterminada: `INFO,WARN,ERROR`)
  - `search` (opcional): Cadena de Buscar para filtrar líneas de registro (sin distinción entre mayúsculas y minúsculas)
- **Respuesta**:
  - Content-Type: `text/plain`
  - Content-Disposition: `attachment; filename="duplistatus-logs-YYYY-MM-DDTHH-MM-SS.txt"`
  - Contenido del registro filtrado como Texto sin formato
- **Error Responses**:
  - `400`: El parámetro de archivo es obligatorio o tiene un formato no válido
  - `401`: No autorizado - Sesión o token CSRF no válido
  - `403`: Prohibido - Se requieren privilegios de Administración
  - `500`: Error al exportar los registros
- **Notas**:
  - Solo accesible para usuarios con privilegios de Administración
  - Exporta entradas de registro filtradas según el nivel de registro y los criterios de Buscar
  - Admite el filtrado por niveles de registro: `INFO`, `WARN`, `ERROR`
  - El filtrado por cadena de Buscar no distingue entre mayúsculas y minúsculas
  - Las líneas vacías se filtran automáticamente
  - El Nombre del archivo de registro se determina mediante la variable de entorno (Predeterminada: `application.log`)
  - Los nombres de archivo se validan para evitar ataques de recorrido de directorios
  - El archivo exportado incluye la Marca de tiempo en el nombre del archivo
  - Útil para análisis externo y resolución de problemas
