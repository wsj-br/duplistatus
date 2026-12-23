# Solución de problemas {/* #troubleshooting */}

### El panel no se carga {/* #dashboard-not-loading */}
- Comprobar si el contenedor se está ejecutando: `docker ps`
- Verificar que el puerto 9666 sea accesible
- Comprobar los registros del contenedor: `docker logs duplistatus`
- Si utiliza un proxy inverso, compruebe los registros del proxy inverso en busca de errores
- Si utiliza listas blancas de IP, compruebe los registros de la lista blanca de IP en busca de errores

### Sin datos de copia de seguridad {/* #no-backup-data */}
- Verificar la configuración del servidor duplicati
- Comprobar la conectividad de red entre servidores
- Revisar los registros de duplistatus en busca de errores
- Asegurarse de que las tareas de copia de seguridad se estén ejecutando
- Si utiliza claves API, asegúrese de que la clave API sea correcta, que el ámbito sea correcto y no esté caducado (una clave de lectura no puede subir archivos)

### Las notificaciones no funcionan {/* #notifications-not-working */}
- Comprobar la configuración de notificaciones
- Verificar la conectividad del servidor NTFY (si utiliza NTFY)
- Probar la configuración de notificaciones
- Comprobar los registros de notificaciones
- Si es administrador, busque la sirena roja en la barra de herramientas y abra la página de configuración de Correo electrónico o NTFY vinculada. Consulte [Errores de entrega](delivery-failures.md).

### Las nuevas copias de seguridad no aparecen {/* #new-backups-not-showing */}

Si ve advertencias del servidor duplicati como `HTTP Response request failed for:` y `Failed to send message: System.Net.Http.HttpRequestException:`, y las nuevas copias de seguridad no aparecen en el panel o en el Historial de copias de seguridad:

- **Comprobar Configuración de duplicati**: Confirme que duplicati esté configurado correctamente para enviar JSON a **duplistatus**. En duplicati 2.0.9.106 y versiones posteriores, utilice `--send-http-json-urls` apuntando a `/api/upload`. En versiones anteriores de duplicati, utilice `--send-http-url` con `--send-http-result-output-format=Json`. Consulte [Configuración del servidor duplicati](../installation/duplicati-server-configuration.md).
- **Comprobar conectividad de red**: Asegúrese de que el servidor duplicati pueda conectarse al servidor **duplistatus**. Confirme que el puerto sea correcto (Predeterminada: `9666`).
- **HTTP 401**: Se requieren Claves API y a la URL de subida le falta una clave de ámbito de subida válida. Añadir `?api_key=` como se describe en [Claves API](settings/api-keys-settings.md).
- **HTTP 403**: El ámbito de la clave es incorrecto (una clave de lectura no puede subir archivos), o el host de duplicati no está en la [Lista blanca de IP de API externa](settings/ip-allowlist-settings.md).
- **HTTP 413**: El informe JSON es mayor que el límite de tamaño de subida (Predeterminada 5 MB). Baje `--send-http-max-log-lines` o aumente el límite en Configuración → Claves API.
- **HTTP 429**: Se superó el límite de tasa de subida por IP. Espere `Retry-After`, o aumente los límites si muchas tareas finalizan al mismo tiempo.
- **Revisar registros de duplicati**: Compruebe si hay errores de solicitud HTTP en los registros de duplicati.
- **Informes duales**: Si también envía informes de formulario a [Duplicati Monitoring](https://www.duplicati-monitoring.com/), un Error o HTTP 500 de ese servicio puede impedir que duplicati envíe el informe JSON a **duplistatus**. Las URLs de formulario se envían primero. Consulte [Informes a duplistatus y Duplicati Monitoring](../installation/duplicati-server-configuration.md#reporting-to-duplistatus-and-duplicati-monitoring).

### Servidores duplicados en el panel {/* #duplicate-servers-on-the-dashboard */}

Si el mismo servidor aparece más de una vez en el panel, esto suele ocurrir después de [recopilar registros de copia de seguridad](collect-backup-logs.md), o después de reinstalar o actualizar el servidor duplicati.

**Causas:**

- **`machine_id` cambiado**: Cuando reinstala o actualiza duplicati, el `machine_id` del servidor puede cambiar, y **duplistatus** lo trata entonces como un servidor nuevo.
- **Error de API de duplicati**: En versiones más recientes de duplicati existe un error donde algunos puntos finales de API mezclan el id `identity` y el `machine_id`. Esta inconsistencia hace que **duplistatus** registre el mismo servidor bajo diferentes IDs, generando Servidores duplicados.

**Solución:**

1.  En el **Servidor duplicati**, haga **uno** de los siguientes pasos:
    - Editar los archivos `identity.txt` y `machineid.txt` para que ambos contengan el **mismo** id; o
    - Abrir **duplicati → Configuración → Opciones avanzadas → Machine-id** y establecer un valor (se rellena automáticamente; solo acepte el valor sugerido).
2.  **Reiniciar** el servidor duplicati para que el cambio surta efecto.
3.  En **duplistatus**, consolide las entradas duplicadas usando [Configuración → Mantenimiento de base de datos → Combinar servidores duplicados](settings/database-maintenance.md#merge-duplicate-servers).

### Las notificaciones no funcionan (detallado) {/* #notifications-not-working-detailed */}

Si las notificaciones no se envían o no se reciben:

- **Comprobar Configuración de NTFY**: Asegúrese de que la URL de NTFY y el tema sean correctos. Utilice el botón **Enviar notificación de prueba** para Probar.
- **Comprobar conectividad de red**: Verifique que **duplistatus** pueda acceder a su servidor NTFY. Revise la configuración del firewall si corresponde.
- **Comprobar Configuración de notificaciones**: Confirme que las notificaciones estén Habilitado para las copias de seguridad relevantes.

### Versiones disponibles no aparecen {/* #available-versions-not-appearing */}

Si las versiones de copia de seguridad no se muestran en el panel o en la página de detalles:

- **Comprobar Configuración de duplicati**: Asegúrese de que `send-http-log-level=Information` y `send-http-max-log-lines=500` estén configurados en las opciones avanzadas de Duplicati. Duplicati mantiene las primeras N líneas de registro. Si la lista de versiones sigue faltando, aumente el límite o utilice `0` cuando no esté enviando también informes a la Supervisión de copia de seguridad. El **recuento** de versiones aún puede aparecer a partir de las estadísticas JSON cuando falta la lista detallada. Consulte [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions).
- **Duplicati 2.4.1.0 y versiones posteriores**: Si el recuento está presente y la lista de marcas de tiempo está vacía, es posible que las líneas de retención hayan sido reemplazadas por `-redacted-`. Consulte [Version list empty after Duplicati 2.4.1.0](#version-list-empty-after-duplicati-2410).

### La lista de versiones está vacía después de Duplicati 2.4.1.0 {/* #version-list-empty-after-duplicati-2410 */}

Si el recuento de versiones disponibles sigue apareciendo pero la lista de marcas de tiempo está vacía después de actualizar Duplicati a 2.4.1.0 o posterior:

- Abra un registro de copia de seguridad reciente en **duplistatus**. Las líneas `Backups to consider:`, `Time frames and intervals pairs:` y `All backups to delete:` muestran `-redacted-` en lugar de fechas.
- En ese servidor Duplicati, abra **Configuración → Opciones predeterminadas** (o las opciones avanzadas de la copia de seguridad) y añada `--allow-paths-in-log-messages=true`. Deje `--reduced-reporting` sin establecer, porque esa opción elimina el texto del mensaje.
- Ejecute la copia de seguridad de nuevo. El siguiente informe completará la lista. Los informes ya almacenados permanecerán redactados.

Esta opción también envía rutas de archivos locales desde advertencias y errores en el informe HTTP. Consulte [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions).

### Las alertas de Copia de seguridad atrasada no funcionan {/* #overdue-backup-alerts-not-working */}

Si no se están enviando las notificaciones de copia de seguridad atrasada:

- **Comprobar Configuración de retraso**: Confirme que la supervisión de copia de seguridad está habilitada para la copia de seguridad. Verifique el intervalo esperado y la configuración de tolerancia.
- **Comprobar Frecuencia de notificación**: Si está configurado como **Una vez**, las alertas solo se envían una vez por cada evento de retraso.
- **Comprobar Servicio Cron**: Asegúrese de que el servicio cron que supervisa las copias de seguridad atrasadas se esté ejecutando correctamente. Compruebe los Registros de la aplicación en busca de errores. Verifique que el servicio cron sea accesible en el puerto configurado (Predeterminada: `8667`).

### Recopilar registros de copia de seguridad no funciona {/* #collect-backup-logs-not-working */}

Si la recopilación manual de registros de copia de seguridad falla:

- **Comprobar Acceso al servidor**: Verifique que el nombre de host y el puerto del servidor Duplicati sean correctos. Confirme que el acceso remoto esté habilitado en Duplicati. Asegúrese de que la Contraseña de autenticación sea correcta.
- **Comprobar Conectividad de red**: Pruebe la conectividad desde **duplistatus** al servidor Duplicati. Confirme que el puerto del servidor Duplicati sea accesible (Predeterminada: `8200`).
  Por ejemplo, si está utilizando Docker, puede usar `docker exec -it <container-name> /bin/sh` para acceder a la línea de comandos del contenedor y ejecutar herramientas de red como `ping` y `curl`.

    ```bash
    docker exec -it duplistatus /bin/sh
    ping duplicati-server.local
    curl -I http://duplicati-server.local:8200
    ```

Compruebe también la configuración de DNS dentro del contenedor (consulte más en [DNS Configuration for Podman Containers](../installation/installation.md#configuring-dns-for-podman-containers))

- En **duplicati 2.4 y posteriores**, `/api/v1/systeminfo` enumera `machine-id` con una Predeterminada vacía y `/api/v1/serversettings` solo expone `--machine-id` cuando se anula explícitamente. **Configurar nuevo servidor** y **Recopilar registros de copia de seguridad** leen `--machine-id` de la Configuración del servidor cuando está presente; de lo contrario, registran el servidor con un id provisional (`pending-*`) bajo su `MachineName` notificado y lo reemplazan automáticamente con el `machine-id` real de duplicati cuando llega la primera Subir de copia de seguridad.

### Actualización desde una versión anterior (antes de 0.9.x) y no puedo iniciar sesión {/* #upgrade-from-an-earlier-version-before-09x-and-cant-login */}

**duplistatus** desde la versión 0.9.x requiere autenticación de usuario. Se crea automáticamente una cuenta `admin` predeterminada al instalar la aplicación por primera vez o al actualizar desde una versión anterior: 
    - Nombre de usuario: `admin`
    - Contraseña: `Duplistatus09`

Puede crear cuentas de Usuarios adicionales en [Settings > Users](settings/user-management-settings.md) después del primer Iniciar sesión.

### Contraseña de Administración perdida o cuenta Bloqueado {/* #lost-admin-password-or-locked-out */}

Si ha perdido su contraseña de administrador o se le ha bloqueado el acceso a su cuenta (todavía puede abrir `/login`):

- **Usar Script de recuperación de administración**: Consulte la guía [Admin Account Recovery](admin-recovery.md) para obtener instrucciones sobre cómo recuperar el acceso de administrador en entornos Docker.
- **Verificar Acceso al contenedor**: Asegúrese de tener acceso de ejecución de Docker al contenedor para ejecutar el script de recuperación.

Si el navegador muestra **Access denied** (HTTP 403) antes de iniciar sesión, se trata de un [bloqueo de la Lista blanca de IP](#locked-out-by-ip-allowlist), no de una contraseña olvidada. El script de recuperación de Administración no puede omitirlo.

### Bloqueado por la Lista blanca de IP {/* #locked-out-by-ip-allowlist */}

Si Configuración → [Lista blanca de IP](settings/ip-allowlist-settings.md) está Habilitado con un CIDR faltante o incorrecto, el proxy rechaza la solicitud antes de la autenticación. Síntomas típicos:

- Las páginas (`/`, `/login`, `/settings`, …) devuelven un **Access denied** (HTTP 403) en texto plano.
- Las API de sesión y de Administración devuelven JSON `{ "errorCode": "IP_NOT_ALLOWED" }`.
- `/api/health` y `/api/ping` también devuelven 403 desde una IP no listada cuando cualquiera de las listas blancas está habilitada. Siguen respondiendo desde loopback. Las cookies de inicio de sesión no ayudan.

Para confirmar que la aplicación está activa durante un bloqueo, ejecute la prueba desde dentro del contenedor (loopback siempre está permitido):

```bash
docker exec duplistatus curl -sf http://127.0.0.1:9666/api/ping
```

La ruta de Guardar intenta evitar esto: no puede habilitar la lista de **Administración** a menos que su IP actual ya esté en los CIDR (excepto al guardar desde loopback). Aún puede bloquearse a sí mismo usando un CIDR que coincida ahora pero no más tarde (VPN, DHCP, otra red), configurando incorrectamente los Proxies de confianza o habilitando la lista desde `127.0.0.1` / `::1` sin agregar esa dirección.

Las variables de entorno anulan la base de datos, por lo que puede recuperarse sin la interfaz de usuario. No sobrescriben la Configuración; se requiere un reinicio para que el proceso las detecte.

**Deshabilitar la lista de Administración** (recuperación habitual):

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

**O manténgala habilitada e inyecte un CIDR que incluya su IP actual:**

```bash
ADMIN_IP_ALLOWLIST=203.0.113.10/32
```

Luego reinicie la aplicación:

- **Docker Compose**: establezca las mismas claves bajo `environment` en `docker-compose.yml` (el archivo incluye ejemplos comentados) y vuelva a crear el contenedor de la aplicación. `docker exec` no cambia las variables de entorno de un contenedor en ejecución.
- **Local / systemd**: exporte la variable en el entorno del servicio y reinicie el proceso de Next.js (no solo el servicio cron).

Una vez que pueda abrir la interfaz de usuario de nuevo:

1. Iniciar sesión y corrija los CIDR y los Proxies de confianza en Configuración → Lista blanca de IP.
2. Elimine la anulación del entorno para que la Configuración vuelva a ser la fuente de verdad.

La lista blanca de la **API externa** (`/api/upload`, `/api/summary`, `/api/lastbackup*`) no bloquea el panel. Recupérela de la misma manera con `EXTERNAL_API_IP_ALLOWLIST_ENABLED=false` o `EXTERNAL_API_IP_ALLOWLIST`. Si las cargas de duplicati fallan con HTTP 403 después de habilitar esa lista, consulte [New Backups Not Showing](#new-backups-not-showing). La recuperación de Proxies de confianza utiliza `IP_TRUSTED_PROXIES` (un valor no vacío también implica trust-proxy).

Consulte [Lista blanca de IP](settings/ip-allowlist-settings.md#environment-overrides) y [Environment Variables](../installation/environment-variables.md).

### Copia de seguridad de base de datos y migración {/* #database-backup-and-migration */}

Cuándo migrar desde versiones anteriores o crear una Copia de seguridad de base de datos:

**Si está ejecutando la Versión 1.2.1 o posterior:**
- Utilice la función de Copia de seguridad de base de datos integrada en [Configuración → Mantenimiento de base de datos](user-guide/settings/database-maintenance.md)
- Seleccione su formato preferido (.db o .sql) y haga clic en **Descargar copia de seguridad**
- El archivo de copia de seguridad se descargará en su equipo
- Consulte [Mantenimiento de base de datos](settings/database-maintenance.md#database-backup) para obtener instrucciones detalladas

**Si está ejecutando una versión anterior a la 1.2.1:**
- Deberá realizar una copia de seguridad manualmente. Consulte la [Migration Guide](../migration/version_upgrade.md#backing-up-your-database-before-migration) para obtener más información.

Si sigue experimentando problemas, pruebe los siguientes pasos:

1.  **Inspeccionar Registros de la aplicación**: Si utiliza Docker, ejecute `docker logs <container-name>` para revisar información detallada sobre el Error.
2.  **Validar Configuración**: Comprobar dos veces todos los ajustes de Configuración en su herramienta de gestión de contenedores (Docker, Portainer, Podman, etc.), incluidos los puertos, la red y los permisos.
3.  **Verificar la conectividad de red**: Confirmar que todas las conexiones de red están en estado Estable.
4.  **Comprobar el servicio Cron**: Asegúrese de que el servicio cron se esté ejecutando junto con la aplicación principal. Comprobar los registros de ambos servicios.
5.  **Consultar la documentación**: Consulte la Guía de instalación y el archivo README para obtener más información.
6.  **Informar de problemas**: Si el problema persiste, envíe un informe detallado en el [repositorio de GitHub de duplistatus](https://github.com/wsj-br/duplistatus/issues).

<br/>

# Recursos adicionales {/* #additional-resources */}

- **Guía de instalación**: [Guía de instalación](../installation/installation.md)
- **Documentación de duplicati**: [docs.duplicati.com](https://docs.duplicati.com)
- **Documentación de la API**: [Referencia de la API](../api-reference/overview.md)
- **Repositorio de GitHub**: [wsj-br/duplistatus](https://github.com/wsj-br/duplistatus)
- **Guía de desarrollo**: [Guía de desarrollo](../development/setup.md)
- **Esquema de base de datos**: [Documentación de la base de datos](../development/database)

### Soporte {/* #support */}
- **Problemas de GitHub**: [Informar de errores o solicitar funciones](https://github.com/wsj-br/duplistatus/issues)
