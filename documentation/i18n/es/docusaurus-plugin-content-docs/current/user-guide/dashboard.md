# Resumen {/* #dashboard */}

## Resumen del panel {/* #dashboard-summary */}

Esta sección muestra estadísticas agregadas de los servidores que el usuario que ha iniciado sesión puede ver. Los administradores ven todos los servidores. Un usuario que no sea administrador ve todos los servidores a menos que un administrador limite esa cuenta en [Usuarios](settings/user-management-settings.md#server-visibility). Un filtro de grupo limita aún más los totales, las tarjetas, la tabla y los gráficos a ese grupo.

Si aún no hay servidores registrados, el panel muestra **No se encontraron servidores** con instrucciones para abrir **Configuración → Servidores** y hacer clic en [**Configurar nuevo servidor**](settings/server-settings.md#set-up-new-server), o para usar **Recopilar registros de copia de seguridad** en la barra de herramientas. **Abrir configuración del servidor** dirige a Configuración → Servidores.

![Resumen del panel - resumen](../assets/screen-dashboard-summary.png)
![Resumen del panel - tabla](../assets/screen-dashboard-summary-table.png)

- **Total de servidores**: El número de servidores que se están supervisando.                                                                                                             
- **Total de tareas de copia de seguridad**: El número total de tareas (tipos) de copia de seguridad configuradas para todos los servidores.                                                                                
- **Total de ejecuciones de copia de seguridad**: El número total de registros de copia de seguridad de las ejecuciones recibidas o recopiladas para todos los servidores.                                                                   
- **Tam. total de copia de seguridad**: El tamaño combinado de todos los datos de origen, basado en los últimos registros de copia de seguridad recibidos.                                                                    
- **Alm. total utilizado**: El espacio de almacenamiento total utilizado por las copias de seguridad en el destino de copia de seguridad (p. ej., almacenamiento en la nube, servidor FTP, unidad local), basado en los últimos registros de copia de seguridad.                
- **Tam. total subido**: La cantidad total de datos subidos desde el servidor duplicati al destino (p. ej., almacenamiento local, FTP, proveedor de nube).                                       
- **Copias de seguridad atrasadas** (tabla): El número de copias de seguridad que están atrasadas. Consulte [Configuración de notificaciones de copia de seguridad](settings/backup-notifications-settings.md)                          
- **Alternancia de diseño**: Cambia entre el diseño de tarjetas (Predeterminada) y el diseño de tabla.

Estos títulos mantienen **Total** cuando **Todos los servidores visibles** está seleccionado, incluso cuando el filtro de grupo está oculto porque ningún grupo contiene un servidor. Cuando un grupo o **Sin agrupar** está
seleccionado, **Total** se sustituye por ese nombre, por ejemplo **Servidores de la oficina** y **Tareas de copia de seguridad de la oficina**. Una cuenta limitada a un grupo utiliza el nombre de ese grupo. **Copias de seguridad atrasadas** se mantiene igual.

:::tip Nota: ¿Ve servidores duplicados?
Si el mismo servidor aparece más de una vez en el panel, utilice [Configuración → Mantenimiento de base de datos → Combinar servidores duplicados](settings/database-maintenance.md#merge-duplicate-servers) para consolidarlos. Los duplicados pueden ocurrir cuando reinstala o actualiza duplicati, porque el `machine_id` del servidor puede cambiar y **duplistatus** lo trata entonces como un servidor nuevo.
:::

## Filtrado de servidores {/* #server-filtering */}

Puede filtrar los servidores y las copias de seguridad que se muestran en el panel utilizando el campo de búsqueda en la barra de herramientas de la aplicación. Haga clic en el icono de filtro <IconButton icon="lucide:search" /> para mostrar el campo de búsqueda. Junto a él, aparece **Grupo** cuando al menos un grupo contiene un servidor. Limita el panel a **Todos los servidores visibles**, un [Grupo de servidores](settings/server-settings.md#server-groups) que contiene un servidor, o **Sin agrupar** cuando algunos servidores no tienen grupo. Los grupos vacíos se omiten. La elección permanece en la dirección de la página y actualiza las tarjetas, la tabla, los totales y los gráficos inmediatamente, y persiste tras actualizar y cambiar entre tarjetas y tabla. La búsqueda sigue restringiendo los servidores dentro de ese grupo. Los totales y los gráficos siguen el mismo ámbito. Un grupo que falta o no es visible muestra un aviso de no disponible y **Borrar filtro**; no vuelve a mostrar todos los servidores. Una cuenta limitada a un grupo ve ese grupo como una etiqueta en lugar del selector.

**Coincidencias de filtro:**
- ID de servidor
- URL del servidor
- Nombres de tareas de copia de seguridad

**Ámbito:**
- Filtra tanto las vistas de tarjeta como de tabla en el panel
- El estado de la sesión se mantiene a través del proveedor de filtros del servidor del panel
- Se borra al actualizar o salir del panel

Esto facilita la localización rápida de servidores o copias de seguridad específicos entre muchos sistemas supervisados.

## Diseño de tarjetas {/* #cards-layout */}

El diseño de tarjetas muestra el estado del registro de copia de seguridad más reciente recibido para cada copia de seguridad.

![Diseño de tarjetas](../assets/duplistatus_dash-cards.svg)

- **Nombre del servidor**: Nombre del servidor duplicati (o el Alias)
  - Al pasar el ratón sobre el **Nombre del servidor** se mostrará el nombre del servidor y la nota
- **Estado general**: El estado del servidor. Las copias de seguridad atrasadas se mostrarán con un estado de **Advertencia**
- **Grupo**: Una pequeña píldora a la izquierda de la versión, que muestra el Nombre del grupo del servidor. Los servidores sin grupo no tienen píldora. La píldora se oculta cuando ningún grupo contiene un servidor, y se puede desactivar en [Configuración de pantalla](settings/display-settings.md).
- **Versión**: La Versión de duplicati del último registro de copia de seguridad, que se muestra a la izquierda del indicador de estado. Consulte [Versión del servidor duplicati](#duplicati-server-version).
- **Información de resumen**: El número consolidado de archivos, el tamaño y el almacenamiento utilizado para todas las copias de seguridad de este servidor. También muestra el tiempo transcurrido de la copia de seguridad más reciente recibida (pase el cursor por encima para mostrar la marca de tiempo)
- **Lista de copias de seguridad**: Una tabla con todas las copias de seguridad configuradas para este servidor, con 3 columnas:
  - **Nombre de la copia de seguridad**: Nombre de la copia de seguridad en el servidor duplicati
  - **Historial de estado**: Estado de las últimas 10 copias de seguridad recibidas.
  - **Últ. copia de seguridad**: El tiempo transcurrido desde la hora actual hasta el último registro recibido. Mostrará un icono de advertencia si la copia de seguridad está atrasada.
    - La hora se muestra en formato abreviado: `m` para minutos, `h` para horas, `d` para días, `w` para semanas, `mo` para meses, `y` para años.

El orden de las tarjetas sigue el **Orden de las tarjetas** en [Configuración de pantalla](settings/display-settings.md). Con **Por grupo primero** activado, las tarjetas permanecen en orden de nombre de grupo, con los servidores sin agrupar al final, y ese orden se aplica dentro de cada grupo. Con esta opción desactivada, el orden se aplica a toda la lista de tarjetas.

La vista del panel ofrece dos pantallas informativas, accesibles haciendo clic en el botón superior derecho del panel lateral:

- Estado: Muestra estadísticas de las tareas de copia de seguridad por estado, con una lista de copias de seguridad atrasadas y tareas de copia de seguridad con estado de advertencias/errores. Cuando se selecciona un grupo o **Sin agrupar**, los encabezados dicen **Correcto en _Nombre del grupo_**, **Copias de seguridad atrasadas en _Nombre del grupo_** y **Advertencias y errores en _Nombre del grupo_**. Una cuenta limitada a un grupo ve el nombre de ese grupo en esos encabezados.

![panel de estado](../assets/screen-overview-side-status.png)

- Métricas: Mostrar gráficos con duración, tam. de archivo y tam. de alm. a lo largo del tiempo. Si no hay ningún servidor seleccionado, el título es **Todos los servidores** para todos los servidores visibles o incluye el nombre del grupo, por ejemplo **Todos los servidores en Office** o **Todos los servidores en Sin agrupar**. Los usuarios limitados a un grupo ven el nombre de ese grupo. El diseño de la tabla utiliza el mismo título debajo de la lista de servidores.

![panel de gráficos](../assets/screen-overview-side-charts.png)

### Detalles de la copia de seguridad {/* #backup-details */}

Al pasar el cursor sobre una copia de seguridad en la lista se muestran los detalles del último registro de copia de seguridad recibido y cualquier información de atraso.

![Detalles de atraso](../assets/screen-backup-tooltip.png)

- **Nombre del servidor : Copia de seguridad**: El nombre o Alias del servidor duplicati y la copia de seguridad, también mostrará el nombre del servidor y la nota.
  - El Alias y la nota se pueden configurar en [Configuración → Configuración del servidor](settings/server-settings.md).
- **Notificación**: Un icono que muestra la configuración de [Notificaciones de copia de seguridad](#notifications-icons) para nuevos registros de copia de seguridad.
- **Fecha**: La marca de tiempo de la copia de seguridad y el tiempo transcurrido desde la última actualización de pantalla.
- **Estado**: El estado de la última copia de seguridad recibida (Correcto, Advertencia, Error, Fatal).
- **Duración, Recuento de archivos, Tam. de archivo, Tam. de Alm., Tam. subido**: Valores según lo informado por el servidor duplicati.
- **Versiones disponibles**: El número de versiones de copia de seguridad almacenadas en el destino de la copia de seguridad en el momento de la misma.

Si esta copia de seguridad está atrasada, la información sobre herramientas también muestra:

- **Copia de seguridad esperada**: La hora en que se esperaba la copia de seguridad, incluido el periodo de gracia configurado (tiempo adicional permitido antes de marcarla como atrasada).

También puede hacer clic en los botones de la parte inferior para abrir [Configuración → Notificaciones de copia de seguridad](settings/backup-notifications-settings.md) para configurar los ajustes de supervisión o abrir la interfaz web del servidor duplicati.

## Diseño de tabla {/* #table-layout */}

El diseño de tabla enumera los registros de copia de seguridad más recientes recibidos para todos los servidores y copias de seguridad.

Cuando se selecciona **Todos los servidores visibles** y al menos un grupo contiene un servidor, esas filas se sitúan bajo encabezados de grupo contraíbles. El nombre del grupo está en negrita y verde, con el número de servidores visibles al lado. Los nombres de los servidores en un grupo abierto están sangrados, y **Sin agrupar** aparece al final. Elegir un grupo, o **Sin agrupar**, en la barra de herramientas devuelve a una lista plana. Ordenar una columna organiza las filas dentro de cada grupo abierto y mantiene los grupos juntos. Se recuerda qué grupos están contraídos para el usuario que ha iniciado sesión.

![Modo de tabla del panel](../assets/screen-main-dashboard-table-mode.png)

- **Nombre del servidor**: El nombre del servidor duplicati (o Alias)
  - Debajo del nombre se encuentra la Nota del servidor
- **Nombre de la copia de seguridad**: El Nombre de la copia de seguridad en el servidor duplicati.
- **Versión**: La Versión de duplicati del registro de la última copia de seguridad para ese trabajo de copia de seguridad. Consulte [Duplicati Server Version](#duplicati-server-version).
- **Versiones disponibles**: El Número de versiones de copia de seguridad almacenadas en el destino de la copia de seguridad. Si el icono aparece en gris, no se recibió información detallada en el registro. Consulte las [Instrucciones de Configuración de duplicati](../installation/duplicati-server-configuration.md) para obtener Detalles.
- **N.º de copias de seguridad**: El Número de copias de seguridad reportadas por el servidor duplicati.
- **Fecha de la últ. copia de seguridad**: La Marca de tiempo del último registro de copia de seguridad recibido y el tiempo transcurrido desde la última Actualizar de pantalla.
- **Estado de la últ. copia de seguridad**: El Estado de la última copia de seguridad recibida (Correcto, Advertencia, Error, Fatal).
- **Duración**: La Duración de la copia de seguridad en HH:MM:SS.
- **Advertencias/Errores**: El Número de advertencias y errores reportados en el registro de la copia de seguridad, que se muestra como `warnings/errors` (por ejemplo, `0/0`).
- **Configuración**:
  - **Notificaciones**: Un icono que muestra la Configuración de notificaciones configurada para los nuevos registros de copia de seguridad.
  - **Configuración de duplicati**: Un botón para abrir la interfaz web del servidor duplicati

Puede utilizar la [Configuración de pantalla](settings/display-settings.md) para configurar el tamaño de la tabla y otras configuraciones.

Los gráficos de Métricas debajo de la tabla utilizan el mismo título que el panel lateral de tarjetas.

### Iconos de Notificaciones {/* #notifications-icons */}

| Icon                                                                                                                               | Notification Option | Descripción                                                                                         |
|------------------------------------------------------------------------------------------------------------------------------------|---------------------|-----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:message-square-off" style={{border: 'none', padding: 0, color: '#9ca3af', background: 'transparent'}} />  | Desactivado                 | No se enviarán notificaciones cuando se reciba un nuevo registro de Copia de seguridad                                     |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#60a5fa', background: 'transparent'}} /> | Todos                 | Se enviarán notificaciones para cada nuevo registro de Copia de seguridad, independientemente de su Estado.                      |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#fbbf24', background: 'transparent'}} /> | Advertencias            | Se enviarán notificaciones solo para registros de Copia de seguridad con un Estado de Advertencia, Desconocido, Error o Fatal. |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#f87171', background: 'transparent'}} /> | Errores              | Se enviarán notificaciones solo para registros de Copia de seguridad con un Estado de Error o Fatal.                    |

:::note
Esta Configuración de notificaciones solo se aplica cuando **duplistatus** recibe un nuevo registro de copia de seguridad de un servidor duplicati. Las notificaciones de Copia de seguridad atrasada se configuran por separado y se enviarán independientemente de esta configuración.
:::

### Detalles de atraso {/* #overdue-details */}

Al pasar el ratón sobre el icono de advertencia de atrasada, se muestran Detalles sobre la Copia de seguridad atrasada.

![Detalles de atraso](../assets/screen-overdue-backup-hover-card.png)

- **Comprobar**: Cuándo se realizó la última comprobación de atrasada. Configure la frecuencia en [Configuración de Notificaciones de copia de seguridad](settings/backup-notifications-settings.md).
- **Últ. copia de seguridad**: Cuándo se recibió el último registro de copia de seguridad.
- **Copia de seguridad esperada**: La Hora en que se esperaba la copia de seguridad, incluido el periodo de gracia configurado (tiempo adicional permitido antes de marcarla como atrasada).
- **Última notificación**: Cuándo se envió la última notificación de atrasada.

## Duplicati Server Version {/* #duplicati-server-version */}

El panel muestra la Versión de duplicati reportada en el último registro de copia de seguridad para cada servidor (vista de tarjeta) o trabajo de copia de seguridad (vista de tabla).

- **Dónde aparece**: A la izquierda del indicador de Estado en las tarjetas, y en la columna **Versión** en la tabla (después de **Atrasada / Próxima ejecución**). Puede ocultar el distintivo de la tarjeta desde [Configuración de pantalla](settings/display-settings.md) o [Versiones de duplicati](settings/duplicati-versions.md). La columna de la tabla siempre permanece visible.
- **Color**: El texto gris significa que la Versión coincide con el último lanzamiento para ese Canal (o la comparación no está disponible). El amarillo de Advertencia significa que la Versión es anterior al último lanzamiento para ese Canal.
- **Información sobre herramientas**: Pase el ratón o haga clic en el Número de Versión para ver el Canal de actualización (`stable`, `beta`, `experimental` o `canary`), la Versión del servidor y la última Versión disponible para ese Canal.

**duplistatus** compara la versión del registro de copia de seguridad con las últimas versiones de duplicati publicadas en GitHub. Los administradores pueden ver las versiones del canal almacenadas en caché y configurar el intervalo de comprobación y la hora de inicio en [Configuración → Versiones de duplicati](settings/duplicati-versions.md). La caché también se actualiza al iniciar si es más antigua que el intervalo seleccionado. Las actualizaciones de GitHub correctas y con `duplicati_version_refresh` se registran en el [Registro de auditoría](settings/audit-logs-viewer.md) (iniciadas por `startup`, `cron` o `manual`).

:::important
**duplistatus** no consulta al Servidor de duplicati la versión que se está ejecutando actualmente. Utiliza la versión almacenada en el último registro de copia de seguridad que se recibió o [Recopilado](collect-backup-logs.md). Después de actualizar duplicati, el panel sigue mostrando la versión anterior hasta que llega un nuevo registro de copia de seguridad.
:::

### Versiones de copia de seguridad disponibles {/* #available-backup-versions */}

Al hacer clic en el icono del reloj azul se abre una lista de las versiones de copia de seguridad disponibles en el momento de la copia de seguridad, según lo informado por el Servidor de duplicati.

![Versiones disponibles](../assets/screen-available-backups-modal.png)

- **Detalles de la copia de seguridad**: Muestra el nombre del servidor y el alias, la nota del servidor, el nombre de la copia de seguridad y cuándo se ejecutó la copia de seguridad.
- **Detalles de la versión**: Muestra el número de versión, la fecha de creación y la antigüedad.

:::note
Si el icono aparece en gris, significa que no se recibió información detallada en los registros de mensajes.
Consulte las [Configuración de duplicati instrucciones](../installation/duplicati-server-configuration.md) para obtener más detalles.
:::
