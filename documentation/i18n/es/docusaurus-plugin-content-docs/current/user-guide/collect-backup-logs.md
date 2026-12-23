# Recopilar registros de copia de seguridad {/* #collect-backup-logs */}

**duplistatus** puede recuperar registros de copia de seguridad directamente de los servidores duplicati para completar la base de datos o restaurar datos de registro faltantes. La aplicación omite automáticamente cualquier registro duplicado que ya exista en la base de datos.

## Pasos para recopilar registros de copia de seguridad {/* #steps-to-collect-backup-logs */}

### Recopilación manual {/* #manual-collection */}

1.  Haga clic en el icono <IconButton icon="lucide:download" /> **Recopilar registros de copia de seguridad** en la [Barra de herramientas de la aplicación](overview.md#application-toolbar).

![Ventana emergente de Recopilar registros de copia de seguridad](../assets/screen-collect-button-popup.png)

2.  Seleccionar servidor

Si tiene direcciones de servidor configuradas en [Configuración → Configuración del servidor](settings/server-settings.md), seleccione una de la lista desplegable para una recopilación instantánea. Si no tiene ningún servidor configurado, puede introducir los detalles del servidor duplicati manualmente.

3.  Introduzca los detalles del servidor duplicati:
    - **Nombre de host**: El nombre de host o la Dirección IP del servidor duplicati. Puede introducir varios nombres de host separados por comas, por ejemplo `192.168.1.23,someserver.local,192.168.1.89`
    - **Puerto**: El Número de puerto utilizado por el servidor duplicati (Predeterminada: `8200`).
    - **Contraseña**: Introduzca la Contraseña de autenticación si es necesario.
    - **Descargar datos JSON recopilados**: Habilitar esta opción para Descargar los datos recopilados por duplistatus.
4.  Haga clic en **Recopilar copias de seguridad**.

***Notas:***
- Si introduce varios nombres de host, la recopilación se realizará utilizando el mismo puerto y contraseña para Todos los servidores.
- **duplistatus** detectará automáticamente el mejor protocolo de conexión (HTTPS o HTTP). Primero intenta HTTPS (con una validación SSL adecuada), luego HTTPS con certificados autofirmados y, finalmente, HTTP como alternativa.

:::tip
Los botones <IconButton icon="lucide:download" /> están disponibles en [Configuración → Supervisión de copia de seguridad](settings/backup-monitoring-settings.md) y [Configuración → Configuración del servidor](settings/server-settings.md) para la recopilación de un solo servidor.
:::

<br/>

### Recopilación masiva {/* #bulk-collection */}

_Haga clic con el botón derecho_ en el botón <IconButton icon="lucide:download" /> **Recopilar registros de copia de seguridad** en la barra de herramientas de la aplicación para recopilar desde Todos los servidores configurados.

![Menú contextual de Recopilar todo](../assets/screen-collect-button-right-click-popup.png)

:::tip
También puede utilizar el botón <IconButton icon="lucide:import" label="Recopilar todo"/> en las páginas [Configuración → Supervisión de copia de seguridad](settings/backup-monitoring-settings.md) y [Configuración → Configuración del servidor](settings/server-settings.md) para recopilar desde Todos los servidores configurados.
:::

## Cómo funciona el proceso de recopilación {/* #how-the-collection-process-works */}

- **duplistatus** detecta automáticamente el mejor protocolo de conexión y se conecta al servidor duplicati especificado.
- Recupera el Historial de copias de seguridad, la información de registro y la Configuración de copia de seguridad (para la Supervisión de copia de seguridad).
- Se omiten los registros que ya están presentes en la base de datos de **duplistatus**.
- Los nuevos datos se procesan y almacenan en la base de datos local, incluida la Versión de duplicati informada en cada registro de copia de seguridad. La [versión del panel](dashboard.md#duplicati-server-version) se toma del último registro almacenado: **duplistatus** no lee la versión que se está ejecutando actualmente en el servidor. Después de una actualización de duplicati, recopile o espere a una nueva copia de seguridad para que el panel pueda mostrar la nueva versión.
- La URL utilizada (con el protocolo detectado) se almacenará o actualizará en la base de datos local.
- **Nombre del servidor**: un servidor existente mantiene su nombre almacenado; la recopilación no lo cambia, incluso cuando duplicati informa un nombre de máquina diferente (duplicati a menudo informa el nombre de host del SO, por ejemplo, un ID de contenedor Docker). Se crea un nuevo servidor con el nombre que informa duplicati; cuando otro servidor ya utiliza ese nombre, se añade un sufijo numérico (por ejemplo `oc-micro (2)`). El nombre sigue al `--machine-name` informado en los registros de copia de seguridad; utilice el **Alias** en [Configuración del servidor](settings/server-settings.md) para cambiar cómo se muestra el servidor.
- Si se selecciona la opción de descarga, se descargarán los datos JSON recopilados siempre que se reciban datos del servidor duplicati, incluso si los registros fallan en la validación o no se pueden importar a la base de datos. El nombre del archivo tendrá este formato: `[serverName]_collected_[Timestamp].json`. La Marca de tiempo utiliza el formato de Fecha ISO 8601 (YYYY-MM-DDTHH:MM:SS).
- El panel se actualiza para reflejar la nueva información.

:::note ¿Ve servidores duplicados después de recopilar datos?
Si el mismo servidor aparece más de una vez después de recopilar registros de Copia de seguridad (o tras una reinstalación/actualización de duplicati), normalmente se debe a un cambio en `machine_id` o a un error en la API de duplicati que mezcla el id de `identity` y el `machine_id`. La solución consiste en alinear los ids en el Servidor de duplicati (Editar `identity.txt`/`machineid.txt` o establecer **Duplicati → Configuración → Opciones avanzadas → Machine-id**), reiniciar duplicati y, a continuación, combinar las entradas en **duplistatus** a través de [Configuración → Mantenimiento de base de datos → Combinar servidores duplicados](settings/database-maintenance.md#merge-duplicate-servers). Consulte [Servidores duplicados en el panel de control](troubleshooting.md#duplicate-servers-on-the-dashboard) para ver los pasos completos.
:::

## Solución de problemas de recopilación {/* #troubleshooting-collection-issues */}

La recopilación de registros de Copia de seguridad requiere que el servidor de duplicati sea accesible desde la instalación de **duplistatus**. Si encuentra problemas, compruebe lo siguiente:

- Compruebe que el Nombre de host (o Dirección IP) y el Número de puerto sean correctos. Puede Probar esto accediendo a la interfaz de usuario del servidor duplicati en su navegador (p. ej., `http://hostname:port`).
- Comprobar que **duplistatus** puede conectarse al servidor duplicati. Un problema común es la resolución de nombres DNS (el Sistema no puede encontrar el servidor por su Nombre de host). Consulte más información en la [sección de solución de problemas](troubleshooting.md#collect-backup-logs-not-working).
- Asegúrese de que la Contraseña que proporcionó sea correcta.
- En Duplicati 2.4+, `/api/v1/systeminfo` deja la opción `machine-id` Predeterminada vacía y `/api/v1/serversettings` solo incluye `--machine-id` cuando se anula explícitamente. Cuándo ninguno proporciona un id, **duplistatus** asigna un ID de servidor provisional (`pending-*`) utilizando el `MachineName` del servidor y lo fusiona automáticamente en el `machine-id` real de Duplicati tan pronto como llega la primera Copia de seguridad Subir.
