# Detalles del servidor {/* #server-details */}

Al hacer clic en un servidor desde el panel de control se abre una página con una lista de copias de seguridad para ese servidor. Puede ver Todas las copias de seguridad o seleccionar una específica si el servidor tiene varias configuradas.

![Detalles del servidor](../assets/screen-server-backup-list.png)

## Servidor/Estadísticas de la copia de seguridad {/* #serverbackup-statistics */}

Esta sección muestra las estadísticas de todas las copias de seguridad en el servidor o de una sola copia de seguridad seleccionada.

- **TOTAL DE TAREAS DE COPIA DE SEGURIDAD**: Número total de tareas de copia de seguridad configuradas en este servidor.
- **TOTAL DE EJECUCIONES DE COPIA DE SEGURIDAD**: Número total de ejecuciones de copia de seguridad realizadas (según lo informado por el servidor duplicati).
- **VERSIONES DISPONIBLES**: Número de versiones disponibles (según lo informado por el servidor duplicati).
- **DURACIÓN MEDIA**: Duración media de las copias de seguridad registradas en la base de datos **duplistatus**.
- **TAM. DE LA ÚLT. COPIA DE SEGURIDAD**: Tamaño de los archivos de origen del último registro de copia de seguridad recibido.
- **ALM. TOTAL UTILIZADO**: Almacenamiento utilizado en el destino de la copia de seguridad, según lo informado en el último registro de copia de seguridad.
- **TOTAL SUBIDO**: Suma de todos los datos subidos registrados en la base de datos **duplistatus**.

Si esta copia de seguridad o cualquiera de las copias de seguridad en el Servidor (cuando **Todas las copias de seguridad** está seleccionado) está atrasada, aparecerá un mensaje debajo del resumen.

![Detalles del servidor - Copias de seguridad programadas atrasadas](../assets/screen-server-overdue-message.png)

Haga clic en <IconButton icon="lucide:settings" href="settings/backup-monitoring-settings" label="Configurar"/> para ir a [Configuración → Supervisión de copia de seguridad](settings/backup-monitoring-settings.md). O haga clic en <SvgButton SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> en la barra de herramientas para abrir la interfaz web del servidor duplicati y comprobar los registros.

<br/>

## Historial de copias de seguridad {/* #backup-history */}

Esta tabla enumera los registros de copia de seguridad para el servidor seleccionado.

![Historial de copias de seguridad](../assets/screen-backup-history.png)

- **Nombre de la copia de seguridad**: El nombre de la copia de seguridad en el servidor duplicati.
- **Fecha**: La marca de tiempo de la copia de seguridad y el tiempo transcurrido desde la última actualización de pantalla.
- **Estado**: El estado de la copia de seguridad (Correcto, Advertencia, Error, Fatal).
- **Advertencias/Errores**: El número de advertencias/errores informados en el registro de la copia de seguridad.
- **Versiones disponibles**: El número de versiones de copia de seguridad disponibles en el destino de la copia de seguridad. Si el icono aparece atenuado, no se recibió información detallada.
- **Recuento de archivos, Tam. de archivo, Tam. subido, Duración, Tam. de Alm.**: Valores según lo informado por el servidor duplicati.

:::tip Consejos
• Use el menú desplegable en la sección **Historial de copias de seguridad** para seleccionar **Todas las copias de seguridad** o una copia de seguridad específica para este servidor.

• Puede ordenar cualquier columna haciendo clic en su encabezado; haga clic de nuevo para invertir el orden de clasificación.
 
• Haga clic en cualquier lugar de una fila para ver los [Detalles de la copia de seguridad](#backup-details).

::: 

:::note
Cuándo se selecciona **Todas las copias de seguridad**, la lista muestra todas las copias de seguridad ordenadas de la más reciente a la más antigua de forma Predeterminada.
:::

<br/>

## Detalles de la copia de seguridad {/* #backup-details */}

Al hacer clic en un distintivo de estado en el panel de control (vista de tabla) o en cualquier fila de la tabla del historial de copias de seguridad, se muestra la información detallada de la copia de seguridad.

![Detalles de la copia de seguridad](../assets/screen-backup-detail.png)

- **Detalles del servidor**: nombre del servidor, alias y nota.
- **Información de la copia de seguridad**: La marca de tiempo de la copia de seguridad y su ID.
- **Estadísticas de la copia de seguridad**: Un resumen de los contadores, tamaños y duración informados.
- **Resumen del registro**: El número de mensajes informados.
- **Versiones disponibles**: Una lista de versiones disponibles (solo se muestra si la información se recibió en los registros).
- **Mensajes/Advertencias/Errores**: Las entradas del registro de ejecución recibidas de duplicati. El subtítulo indica cuándo el informe contiene menos entradas que el total reportado.

<br/>

:::note
Las [instrucciones de Configuración de duplicati](../installation/duplicati-server-configuration.md#log-lines-and-available-versions) explican cómo incluir entradas de registro y ajustar el límite de informes. Las versiones disponibles se reportan a partir de la ejecución seleccionada; duplistatus no verifica que esas versiones aún puedan restaurarse.
:::
