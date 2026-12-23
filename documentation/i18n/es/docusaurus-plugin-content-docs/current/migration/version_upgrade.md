# Guía de migración {/* #migration-guide */}

Esta guía explica cómo actualizar entre versiones de duplistatus. Las migraciones son automáticas: el esquema de la base de datos se actualiza por sí mismo al iniciar una nueva versión.

Los pasos manuales solo son necesarios si ha personalizado las plantillas de notificación (la versión 0.8.x cambió las variables de plantilla) o si tiene integraciones de API externas que necesitan actualizarse (la versión 0.7.x cambió los nombres de los campos de la API, la versión 0.9.x requiere autenticación de NTFY.).

## Resumen {/* #overview */}

duplistatus migra automáticamente el esquema de su base de datos al actualizar. El sistema:

1. Crea una copia de seguridad de su base de datos antes de realizar cambios
2. Actualiza el esquema de la base de datos a la última versión
3. Conserva todos los datos existentes (servidores, copias de seguridad, configuración)
4. Verifica que la migración se haya completado correctamente

## Realizar una copia de seguridad de su base de datos antes de la migración {/* #backing-up-your-database-before-migration */}

Antes de actualizar a una nueva versión, se recomienda crear una copia de seguridad de su base de datos. Esto garantiza que pueda restaurar sus datos si algo sale mal durante el proceso de migración.

### Si está ejecutando la versión 1.2.1 o posterior {/* #if-youre-running-version-121-or-later */}

Utilice la función de copia de seguridad de base de datos integrada:

1. Navegue a [Configuración → Mantenimiento de base de datos](../user-guide/settings/database-maintenance.md) en la interfaz web
2. En la sección **Copia de seguridad de base de datos**, seleccione un formato de copia de seguridad:
   - **Archivo de base de datos (.db)**: Formato binario: copia de seguridad más rápida, conserva exactamente toda la estructura de la base de datos
   - **Volcado SQL (.sql)**: Formato de texto: sentencias SQL legibles por humanos
3. Haga clic en **Descargar copia de seguridad**
4. El archivo de copia de seguridad se descargará en su equipo con un nombre de archivo con marca de tiempo

Para obtener más Detalles, consulte la documentación de autenticación de NTFY. [Mantenimiento de base de datos](../user-guide/settings/database-maintenance.md#database-backup)

Para una restauración completa en otra instancia, conserve también el archivo `/app/data/.duplistatus.key` correspondiente. La exportación de la base de datos no lo incluye. Mantenga la clave privada y conserve sus permisos `0400`. Sin esa clave, deberá volver a introducir la configuración cifrada, como las contraseñas de SMTP y del servidor duplicati.

### Si está ejecutando una versión anterior a la 1.2.1 {/* #if-youre-running-a-version-before-121 */}

#### Copia de seguridad {/* #backup */}

Debe realizar una copia de seguridad manual de la base de datos antes de continuar. El archivo de base de datos se encuentra en `/app/data/backups.db` dentro del contenedor.

##### Para usuarios de Linux {/* #for-linux-users */}
Si utiliza Linux, no se preocupe por iniciar contenedores auxiliares. Puede utilizar el comando nativo `cp` para extraer la base de datos directamente del contenedor en ejecución a su host.

###### Uso de Docker o Podman: {/* #using-docker-or-podman */}

```bash
# Replace 'duplistatus' with your actual container name if different
docker cp duplistatus:/app/data/backups.db ./duplistatus-backup-$(date +%Y%m%d).db
```

(Si utiliza Podman, simplemente reemplace `docker` con `podman` en el comando anterior.)

##### Para usuarios de Windows {/* #for-windows-users */}
Si está ejecutando Docker Desktop en Windows, tiene dos formas sencillas de gestionar esto sin utilizar la línea de comandos:

###### Opción A: Utilizar Docker Desktop (la más sencilla) {/* #option-a-use-docker-desktop-easiest */}
1. Abra el panel de Docker Desktop.
2. Vaya a la pestaña Contenedores y haga clic en su contenedor duplistatus.
3. Haga clic en la pestaña Archivos.
4. Navegue a `/app/data/`.
5. Haga clic con el botón derecho en `backups.db` y seleccione **Guardar** como... para descargarla en sus carpetas de Windows.

###### Opción B: Usar PowerShell {/* #option-b-use-powershell */}
Si prefiere el terminal, puede usar PowerShell para copiar el archivo a su escritorio:

```powershell
docker cp duplistatus:/app/data/backups.db $HOME\Desktop\duplistatus-backup.db
```

##### Si usa montajes de enlace (bind mounts) {/* #if-you-use-bind-mounts */}
Si configuró originalmente su contenedor usando un montaje de enlace (p. ej., asignó una carpeta local como `/opt/duplistatus` al contenedor), no necesita comandos de Docker en absoluto. Simplemente copie el archivo usando su administrador de archivos:
- Linux: `cp /path/to/your/folder/backups.db ~/backups.db`
- Windows: Simplemente copie el archivo en el **Explorador de archivos** desde la carpeta que designó durante la configuración.

#### Restaurar sus datos {/* #restoring-your-data */}
Si necesita restaurar su base de datos desde una Copia de seguridad anterior, siga los pasos a continuación según su sistema operativo.

:::info[IMPORTANTE] 
Detenga el contenedor antes de restaurar la base de datos para evitar la corrupción de archivos.
:::

##### Para usuarios de Linux {/* #for-linux-users-1 */}
La forma más sencilla de restaurar es "enviar" el archivo de copia de seguridad de vuelta a la ruta de almacenamiento interna del contenedor.

###### Usando Docker o Podman: {/* #using-docker-or-podman-1 */}

```bash
# stop the container
docker stop duplistatus

# Replace 'duplistatus-backup.db' with your actual backup filename
docker cp ./duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### Para usuarios de Windows {/* #for-windows-users-1 */}
Si está usando Docker Desktop, puede realizar la restauración a través de la GUI o PowerShell.

###### Opción A: Usar Docker Desktop (GUI) {/* #option-a-use-docker-desktop-gui */}
1. Asegúrese de que el contenedor duplistatus esté en ejecución (Docker Desktop requiere que el contenedor esté activo para subir archivos a través de la GUI).
2. Vaya a la pestaña Archivos en su Configuración de contenedor.
3. Navegue a `/app/data/`.
4. Haga clic derecho en el archivo backups.db existente y seleccione Eliminar.
5. Haga clic en el botón Importar (o haga clic derecho en el área de la carpeta) y seleccione su archivo de copia de seguridad desde su equipo.

Cambiar nombre al archivo importado exactamente a backups.db si tiene una Marca de tiempo en el nombre.

Reinicie el contenedor.

###### Opción B: Usar PowerShell {/* #option-b-use-powershell-1 */}

```powershell
# Copy the file from your Desktop back into the container
docker cp $HOME\Desktop\duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### Si usa montajes de enlace (bind mounts) {/* #if-you-use-bind-mounts-1 */}
Si está usando una carpeta local asignada al contenedor, no necesita ningún comando especial.

1. Detenga el contenedor.
2. Copie manualmente su archivo de copia de seguridad en su carpeta asignada (p. ej., `/opt/duplistatus` o `C:\duplistatus_data`).
3. Asegúrese de que el archivo se llame exactamente `backups.db`.
4. Inicie el contenedor.

:::note
Si restaura la base de datos manualmente, puede encontrar Errores de permisos. 

Comprobar los registros del contenedor y ajuste los permisos si es necesario. Consulte la sección [Solución de problemas](#troubleshooting-your-restore--rollback) a continuación para obtener más información.
::: 

## Proceso de migración automática {/* #automatic-migration-process */}

Cuándo inicia una nueva Versión, las migraciones se ejecutan automáticamente:

1. **Creación de copia de seguridad**: Se crea una copia de seguridad con Marca de tiempo en su directorio de datos
2. **Actualización de esquema**: Las tablas y campos de la base de datos se actualizan según sea necesario
3. **Migración de datos**: Todos los datos existentes se conservan y migran
4. **Verificación**: El Correcto de la migración se registra

### Supervisión de la migración {/* #monitoring-migration */}

Comprobar los registros de Docker para supervisar el progreso de la migración:

```bash
docker logs <container-name>
```

Busque mensajes como:
- `"Found X pending migrations"`
- `"Running consolidated migration X.0..."`
- `"Migration X.0 completed successfully"`
- `"Database backup created: /path/to/backups-copy-YYYY-MM-DDTHH-MM-SS.db"`
- `"All migrations completed successfully"`

## Notas de migración específicas de la Versión {/* #version-specific-migration-notes */}

### Actualización a la Versión 1.6.0 (Esquema v4.5) {/* #upgrading-to-version-160-schema-v45 */}

- Las migraciones 4.4 y 4.5 se ejecutan automáticamente al iniciar. Los servidores existentes se inician como Sin agrupar; el Historial de copias de seguridad, el acceso de Usuario y los ámbitos de las claves de API se conservan. No se requiere reagrupación ni reemplazo de claves.
- Si utiliza [group-scoped upload keys](../user-guide/settings/api-keys-settings.md), mueva los servidores ya registrados al grupo correspondiente antes de cambiar a esas claves. Un servidor nuevo se une al grupo de la clave en su primera subida; un servidor ya registrado mediante **Recopilar registros de copia de seguridad** no se mueve mediante una subida.
- El inicio en producción borra las sesiones existentes. Vuelva a Iniciar sesión después de actualizar. Las nuevas sesiones autenticadas caducan después de 90 días a menos que se invaliden antes.
- Después del siguiente inicio de sesión, los valores existentes del navegador para el Idioma, el tema, el Formato regional y el resto de la Configuración de pantalla se importan una vez a la cuenta con la que se ha iniciado sesión.
- Un intervalo de comprobación de copia de seguridad atrasada almacenado existente no cambia. Las nuevas instalaciones comprueban si hay Copias de seguridad atrasadas cada 10 minutos.
- Las Plantillas de notificación almacenadas sin modificar se actualizan automáticamente para incluir `{server_group}`. Si personalizó una plantilla, añada `{server_group}` usted mismo, o Restablecer esa plantilla o Todos las plantillas a la Predeterminada en [Configuración → Plantillas](../user-guide/settings/notification-templates.md).

Consulte las [release notes](../release-notes.md) para ver qué ha cambiado.

### Actualización a la Versión 0.9.x o posterior (Esquema v4.0) {/* #upgrading-to-version-09x-or-later-schema-v40 */}

:::warning
**La autenticación es obligatoria.** Todos los usuarios deben iniciar sesión después de la actualización.
:::

#### Qué cambia automáticamente {/* #what-changes-automatically */}

- El esquema de la base de datos se migra de v3.1 a v4.0
- Nuevas tablas creadas: `users`, `sessions`, `audit_log`
- Cuenta de Administración predeterminada creada automáticamente
- Todas las sesiones existentes invalidadas

#### Qué debe hacer {/* #what-you-must-do */}

1. **Iniciar sesión** con las credenciales de administración predeterminadas:
   - Nombre de usuario: `admin`
   - Contraseña: `Duplistatus09`
2. **Cambiar la contraseña** cuando se le solicite (obligatorio en el primer inicio de sesión)
3. **Crear cuentas de usuario** para otros usuarios (Configuración → Usuarios)
4. **Actualizar las integraciones de API externas** para incluir la autenticación (consulte [Cambios en la API incompatibles con versiones anteriores](api-changes.md))
5. **Configurar la retención del registro de auditoría** si es necesario (Configuración → Registro de auditoría)

#### Si está Bloqueado {/* #if-youre-locked-out */}

Utilice la herramienta de recuperación de administración:

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

Consulte la [Guía de recuperación de Administración](../user-guide/admin-recovery.md) para obtener más Detalles.

### Actualización a la Versión 0.8.x {/* #upgrading-to-version-08x */}

#### Qué cambia automáticamente {/* #what-changes-automatically-1 */}

- Esquema de la base de datos actualizado a v3.1
- Clave maestra generada para el cifrado (almacenada en `.duplistatus.key`)
- Sesiones invalidadas (se crearon nuevas sesiones protegidas contra CSRF)
- Contraseñas cifradas utilizando el nuevo Sistema

#### Qué debe hacer {/* #what-you-must-do-1 */}

1. **Actualizar las plantillas de Mensajes** si las personalizó:
   - Reemplace `{backup_interval_value}` y `{backup_interval_type}` con `{backup_interval}`
   - Las Plantillas predeterminadas se actualizan automáticamente

#### Notas de seguridad {/* #security-notes */}

- Asegúrese de que el archivo `.duplistatus.key` esté respaldado (tiene permisos 0400)
- Las sesiones caducan después de 24 horas

### Actualización a la Versión 0.7.x {/* #upgrading-to-version-07x */}

#### Qué cambia automáticamente {/* #what-changes-automatically-2 */}

- La tabla `machines` se ha renombrado a `servers`
- Los campos `machine_id` se han renombrado a `server_id`
- Se han añadido nuevos campos: `alias`, `notes`, `created_at`, `updated_at`

#### Qué debe hacer {/* #what-you-must-do-2 */}

1. **Actualizar las integraciones de API externas**:
   - Cambie `totalMachines` → `totalServers` en `/api/summary`
   - Cambie `machine` → `server` en los objetos de respuesta de la API
   - Cambie `backup_types_count` → `backup_jobs_count` en `/api/lastbackups/{serverId}`
   - Actualice las rutas de los endpoints de `/api/machines/...` a `/api/servers/...`
2. **Actualizar las plantillas de notificaciones**:
   - Reemplace `{machine_name}` con `{server_name}`

Consulte [Cambios en la API incompatibles con versiones anteriores](api-changes.md) para obtener los pasos detallados de migración de la API.

## Lista de comprobación posterior a la migración {/* #post-migration-checklist */}

Tras la actualización, verifique:

- [ ] Todos los servidores aparecen correctamente en el panel
- [ ] El Historial de copias de seguridad está completo y accesible
- [ ] Las Notificaciones funcionan (probar NTFY/Correo electrónico)
- [ ] Las Integraciones de API externas funcionan (si procede)
- [ ] La Configuración es accesible y correcta
- [ ] La Supervisión de copia de seguridad funciona correctamente
- [ ] Inicio de sesión realizado correctamente (0.9.x+)
- [ ] Se ha cambiado la Contraseña de administración predeterminada (0.9.x+)
- [ ] Se han Creado cuentas de Usuario para otros Usuarios (0.9.x+)
- [ ] Se han actualizado las Integraciones de API externas con autenticación (0.9.x+)

## Solución de problemas {/* #troubleshooting */}

### Fallos en la migración {/* #migration-fails */}

1. Comprobar el espacio en disco (la Copia de seguridad requiere espacio)
2. Verificar los permisos de escritura en el directorio de datos
3. Revisar los registros del contenedor para ver Errores específicos
4. Restaurar desde la Copia de seguridad si es necesario (consulte Reversión a continuación)

### Datos faltantes tras la migración {/* #data-missing-after-migration */}

1. Verificar que la Copia de seguridad se ha Creado (comprobar el directorio de datos)
2. Revisar los registros del contenedor para ver los Mensajes de creación de copia de seguridad
3. Comprobar la integridad del archivo de base de datos

### Problemas de autenticación (0.9.x+) {/* #authentication-issues-09x */}

1. Verificar que la cuenta de Administración predeterminada existe (comprobar registros)
2. Probar las credenciales predeterminadas: `admin` / `Duplistatus09`
3. Utilizar la herramienta de recuperación de Administración si está Bloqueado
4. Verificar que la tabla `users` existe en la base de datos

### Errores de API {/* #api-errors */}

1. Revisar [Cambios en la API incompatibles con versiones anteriores](api-changes.md) para ver las actualizaciones de los endpoints
2. Actualizar las Integraciones externas con los nuevos nombres de campo
3. Añadir autenticación a las solicitudes de API (0.9.x+)
4. Probar los endpoints de la API después de la migración

### Problemas con la clave maestra (0.8.x+) {/* #master-key-issues-08x */}

1. Asegúrese de que el archivo `.duplistatus.key` sea accesible
2. Comprobar que los permisos del archivo sean 0400
3. Comprobar los registros del contenedor para ver si hay Errores de generación de claves

### Configuración de DNS de Podman {/* #podman-dns-configuration */}

Si utiliza Podman y experimenta problemas de conectividad de red después de una actualización, es posible que deba Configurar los ajustes de DNS para su contenedor. Consulte la [sección de configuración de DNS](../installation/installation.md#configuring-dns-for-podman-containers) en la guía de instalación para obtener Detalles.

## Procedimiento de reversión {/* #rollback-procedure */}

Si necesita volver a una Versión Anterior:

1. **Detenga el contenedor**: `docker stop <container-name>` (o `podman stop <container-name>`)
2. **Busque su Copia de seguridad**: 
   - Si creó una copia de seguridad mediante la interfaz web (Versión 1.2.1+), utilice ese archivo de copia de seguridad descargado
   - Si creó una copia de seguridad de volumen manual, extráigala primero
   - Las copias de seguridad de migración automática se encuentran en el directorio de datos (archivos `.db` con marca de tiempo)
3. **Restaure la base de datos**: 
   - **Para copias de seguridad de la interfaz web (Versión 1.2.1+)**: Utilice la función de restauración en **Configuración → Mantenimiento de base de datos** (consulte [Mantenimiento de base de datos](../user-guide/settings/database-maintenance.md#database-restore))
   - **Para copias de seguridad manuales**: Reemplace `backups.db` en su directorio/volumen de datos con el archivo de copia de seguridad
4. **Utilice la Versión de imagen anterior**: Extraiga y ejecute la imagen de contenedor anterior
5. **Inicie el contenedor**: Inicie con la Versión anterior

:::warning
La reversión puede provocar la pérdida de datos si el esquema más reciente es incompatible con la Versión anterior. Asegúrese siempre de tener una Copia de seguridad reciente antes de intentar la reversión.
:::

### Solución de problemas de su restauración / reversión {/* #troubleshooting-your-restore--rollback */}

Si la aplicación no se inicia o sus datos no aparecen después de una restauración o reversión, Comprobar los siguientes problemas comunes:

#### 1. Permisos de archivo de Mantenimiento de base de datos (Linux/Podman) {/* #1-database-file-permissions-linuxpodman */}

Si restauró el archivo como el Usuario `root`, es posible que la aplicación dentro del contenedor no tenga permiso de Lectura o escritura en él.

* **El síntoma:** Los registros muestran "Permission Denied" o "Read-only database."
* **La solución:** Restablecer los permisos del archivo dentro del contenedor para asegurarse de que sea accesible.

```bash
# Set ownership (usually UID 1000 or the app user)
docker exec -u 0 duplistatus chown 1000:1000 /app/data/backups.db
# Set read/write permissions
docker exec -u 0 duplistatus chmod 664 /app/data/backups.db
```

#### 2. Nombre de archivo incorrecto {/* #2-incorrect-filename */}

La aplicación busca específicamente un archivo llamado `backups.db`.

* **El síntoma:** La aplicación se inicia pero parece "vacía" (como una instalación nueva).
* **La solución:** Comprobar el directorio `/app/data/`. Si su archivo se llama `duplistatus-backup-2024.db` o tiene una extensión `.sqlite`, la aplicación lo ignorará. Utilice el comando `mv` o la interfaz gráfica de Docker Desktop para Cambiar nombre exactamente a `backups.db`.

#### 3. Contenedor no reiniciado {/* #3-container-not-restarted */}

En algunos sistemas, usar `docker cp` mientras el contenedor está en ejecución puede no Actualizar inmediatamente la conexión de la aplicación a la Mantenimiento de base de datos.

* **La solución:** Realice siempre un reinicio completo después de una restauración:

```bash
docker restart duplistatus
```

#### 4. Desajuste de Versión de Mantenimiento de base de datos {/* #4-database-version-mismatch */}

Si está restaurando una copia de seguridad de una versión mucho más reciente de duplistatus en una versión anterior de la aplicación, es posible que el esquema de la base de datos sea incompatible.

* **La solución:** Asegúrese siempre de ejecutar la misma versión (o una más reciente) de la imagen de duplistatus que la que creó la copia de seguridad. Comprobar su versión con:

```bash
docker inspect duplistatus --format '{{.Config.Image}}'
```

## Versiones del esquema de la base de datos {/* #database-schema-versions */}

| Versión de la aplicación | Versión del esquema | Cambios clave |
|----------------------------|----------------|----------------------------------------------------|
| 0.6.x y anteriores | v1.0 | Esquema inicial |
| 0.7.x | v2.0, v3.0 | Configuraciones añadidas, cambio de nombre de máquinas → Servidores |
| 0.8.x | v3.1 | Campos de copia de seguridad mejorados, compatibilidad con cifrado |
| 0.9.x–1.4.x                | v4.0           | Control de acceso de usuario, autenticación, registro de auditoría |
| 1.5.x                      | v4.1–v4.3      | Claves API, Resumen diario y acceso al servidor por usuario |
| 1.6.0                      | v4.4, v4.5     | Grupos de servidores, Resumen diario de grupo y Destinatarios de correos de copia de seguridad, y Claves API con ámbito de grupo |

## Obtener Ayuda {/* #getting-help */}

- **Documentación**: [User Guide](../user-guide/overview.md)
- **Referencia de API**: [API Documentation](../api-reference/overview.md)
- **Cambios en la API**: [Backward-incompatible API changes](api-changes.md)
- **Notas de la versión**: Comprobar las [release notes](../release-notes.md) para ver cambios detallados
- **Comunidad**: [GitHub Discussions](https://github.com/wsj-br/duplistatus/discussions)
- **Problemas**: [GitHub Issues](https://github.com/wsj-br/duplistatus/issues)
