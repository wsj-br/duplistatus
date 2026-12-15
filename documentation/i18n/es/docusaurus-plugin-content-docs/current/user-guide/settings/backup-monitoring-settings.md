# Supervisión de copia de seguridad {/* #backup-monitoring */}

![Alertas de copia de seguridad](../../assets/screen-settings-monitoring.png)

## Filtrado de servidores {/* #server-filtering */}

**Mostrar grupo** aparece cuando al menos un grupo contiene un servidor. Ofrece **Todos los grupos**, cada grupo que tiene un servidor visible, y **Sin agrupar** cuando algunos servidores visibles no tienen grupo. Los grupos vacíos se omiten. Hasta entonces, la página permanece como una lista simple. **Todos los grupos** muestra un encabezado contraíble para cada grupo. Contraer un grupo o cambiar el filtro mantiene las ediciones de supervisión no guardadas.

La lista de servidores en esta página también se puede filtrar usando el campo de filtro.

Cuándo **Resumen diario** está Habilitado, la detección de tareas atrasada continúa, pero el Correo electrónico de tareas atrasada al destinatario de Correo electrónico Predeterminada se suprime. Los destinos de correo electrónico adicionales continúan para los eventos coincidentes (atrasada cuenta como una Advertencia). Consulte [Resumen diario](daily-summary-settings.md).

**Coincidencias de filtro:**
- ID de servidor
- URL del servidor
- Nombres de tareas de copia de seguridad

Esto facilita la localización rápida de servidores o copias de seguridad específicos en la configuración de supervisión al administrar muchos sistemas.

## Configurar la configuración de supervisión de copia de seguridad {/* #configure-per-backup-monitoring-settings */}

-  **Nombre del servidor**: El nombre del servidor para supervisar las copias de seguridad atrasadas. 
   - Haga clic en <SvgIcon svgFilename="duplicati_logo.svg" height="18"/> para abrir la interfaz web del servidor duplicati
   - Haga clic en <IIcon2 icon="lucide:download" height="18"/> para recopilar registros de copia de seguridad de este servidor.
- **Nombre de la copia de seguridad**: El nombre de la copia de seguridad para supervisar las copias de seguridad atrasadas.
- **Próxima ejecución**: La próxima hora de copia de seguridad programada que se muestra en verde si está programada en el futuro, o en rojo si está atrasada. Al pasar el cursor sobre el valor de "Próxima ejecución" se muestra una información sobre herramientas que muestra la última marca de tiempo de la copia de seguridad de la base de datos, formateada con fecha/hora completa y tiempo relativo.
- **Supervisión de copia de seguridad**: Habilitar o deshabilitar la supervisión de copia de seguridad para esta copia de seguridad.
- **Intervalo de copia de seguridad esperado**: El intervalo de copia de seguridad esperado.
- **Unidad**: La unidad del intervalo esperado.
- **Días permitidos**: Los días de la semana permitidos para la copia de seguridad.

Si los iconos al lado del nombre del servidor están atenuados, el servidor no está configurado en la [Configuración → Configuración del servidor](/user-guide/settings/server-settings).

:::note
Cuando recopila registros de copia de seguridad de un servidor duplicati, **duplistatus** actualiza automáticamente los intervalos y las configuraciones de supervisión de copia de seguridad.
:::

:::tip
Para obtener mejores resultados, recopile los registros de copia de seguridad después de cambiar la configuración de los intervalos de los trabajos de copia de seguridad en su servidor duplicati. Esto garantiza que **duplistatus** permanezca sincronizado con su configuración Actual.
:::

## Configuraciones globales {/* #global-configurations */}

Estas configuraciones se aplican a todas las copias de seguridad:

| Configuración                         | Descripción                                                                                                                                                                                                                                                                                                                             |
|:--------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tolerancia de copia de seguridad**            | El período de gracia (tiempo adicional permitido) añadido al tiempo de copia de seguridad esperado antes de marcarla como atrasada. El valor predeterminado es **1 hora**.                                                                                                                                                                                                             |
| **Intervalo de supervisión de copia de seguridad** | Con qué frecuencia el sistema comprueba si hay copias de seguridad atrasadas. El valor predeterminado es **5 minutos**.                                                                                                                                                                                              |
| **Frecuencia de notificaciones**      | Con qué frecuencia enviar notificaciones de copia de seguridad atrasada: <br/> **Una vez`: Send **just one** notification when the backup becomes overdue. <br/> `Todos los días`: Send **daily** notifications while overdue (default). <br/> `Todas las semanas`: Send **weekly** notifications while overdue. <br/> `Todos los meses**: Enviar notificaciones **mensuales** mientras esté atrasada. <br/> Se registra un canal con error y el intervalo de frecuencia sigue aplicándose cuando se entregó otro canal. Las alertas se repiten en cada supervisión de copia de seguridad solo cuando todos los canales habilitados fallan. |

## Acciones disponibles {/* #available-actions */}

| Botón                                                              | Descripción                                                                                                                           |
|:--------------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------|
| <IconButton label="Guardar Configuración de Supervisión de copia de seguridad" />              | Guarda la Configuración, borra los temporizadores de cualquier copia de seguridad deshabilitada y ejecuta una comprobación de atraso.                                                |
| <IconButton icon="lucide:import" label="Recopilar todo (#)"/>          | Recopilar registros de copia de seguridad de todos los Servidores configurados; entre paréntesis, el Número de servidores de los que recopilar.                                   |
| <IconButton icon="lucide:download" label="Descargar CSV"/>           | Descargar un archivo CSV que contiene toda la Configuración de Supervisión de copia de seguridad y la "Marca de tiempo de Últ. copia de seguridad (DB)" de la base de datos.               |
| <IconButton icon="lucide:refresh-cw" label="Comprobar ahora"/>            | Ejecuta la comprobación de Copia de seguridad atrasada inmediatamente. Esto es útil después de cambiar la configuración. También activa un recálculo de la "Próxima ejecución". |
| <IconButton icon="lucide:timer-reset" label="Restablecer notificaciones"/> | Restablecer la última Notificaciones enviada para Todas las copias de seguridad.                                                                            |
