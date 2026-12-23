# Mantenimiento de base de datos {/* #database-maintenance */}

Gestione sus datos de copia de seguridad y optimice el rendimiento mediante operaciones de mantenimiento de base de datos.

![Mantenimiento de base de datos](../../assets/screen-settings-database-maintenance.png)

<br/>

## Copia de seguridad de base de datos {/* #database-backup */}

Cree una copia de seguridad de toda su base de datos para su custodia o fines de migración.

1.  Vaya a [Configuración → Mantenimiento de base de datos](database-maintenance.md).
2.  En la sección **Copia de seguridad de base de datos**, seleccione un Formato de copia de seguridad:
    - **Archivo de base de datos (.db)**: Formato binario: copia de seguridad más rápida, conserva toda la estructura de la base de datos exactamente
    - **Volcado SQL (.sql)**: Formato de texto: sentencias SQL legibles por humanos, se pueden editar antes de restaurar
3.  Haga clic en <IconButton icon="lucide:download" label="Descargar copia de seguridad" />.
4.  El archivo de copia de seguridad se descargará en su equipo con un nombre de archivo con marca de tiempo.

**Formatos de copia de seguridad:**

- **Formato .db**: Recomendado para copias de seguridad periódicas. Crea una copia exacta del archivo de base de datos utilizando la API de copia de seguridad de SQLite, lo que garantiza la coherencia incluso mientras la base de datos está en uso.
- **Formato .sql**: Útil para migración, inspección o cuando necesite editar los datos antes de restaurarlos. Contiene todas las sentencias SQL necesarias para volver a crear la base de datos.

Ninguno de los formatos incluye `/app/data/.duplistatus.key`. Realice una copia de seguridad de ese archivo también si necesita restaurar la configuración cifrada en otra instancia. Mantenga la clave privada y conserve sus permisos `0400`.

**Prácticas recomendadas:**

- Cree copias de seguridad periódicas antes de realizar operaciones importantes (limpieza, fusión, etc.)
- Almacene las copias de seguridad en una ubicación segura separada de la aplicación
- Pruebe los procedimientos de restauración periódicamente para asegurarse de que las copias de seguridad sean válidas

<br/>

## Restaurar base de datos {/* #database-restore */}

Restaure su base de datos a partir de un archivo de copia de seguridad creado anteriormente.

1.  Vaya a [Configuración → Mantenimiento de base de datos](database-maintenance.md).
2.  En la sección **Restaurar base de datos**, haga clic en la entrada de archivo y seleccione un archivo de copia de seguridad:
    - Formatos admitidos: `.db`, `.sql`, `.sqlite`, `.sqlite3`
    - Tam de archivo: máximo: 200MB
3.  Haga clic en <IconButton icon="lucide:upload" label="Restaurar base de datos" />.
4.  Confirme la acción en el cuadro de diálogo.

**Proceso de restauración:**

- Se crea automáticamente una copia de seguridad de seguridad de la base de datos Actual antes de la restauración
- La base de datos Actual se reemplaza por el archivo de copia de seguridad
- Todos los Usuarios se cierran por seguridad (los usuarios deben Iniciar sesión de nuevo)
- La integridad de la base de datos se verifica después de la restauración
- Todos los cachés se borran para garantizar datos actualizados

**Formatos de restauración:**

- **Archivos .db**: El archivo de base de datos se reemplaza directamente. Método de restauración más rápido.
- **Archivos .sql**: Se ejecutan sentencias SQL para volver a crear la base de datos. Permite la restauración selectiva si es necesario.

:::warning
Restaurar una base de datos **reemplazará todos los datos actuales**. Esta acción no se puede deshacer.  
Se crea automáticamente una copia de seguridad de seguridad, pero se recomienda crear su propia copia de seguridad antes de restaurar.
 
**Importante:** Después de la restauración, todas las sesiones de usuario se cierran por seguridad. Tendrá que Iniciar sesión de nuevo.
:::

**Solución de problemas:**

- Si la restauración falla, la base de datos original se restaura automáticamente desde la copia de seguridad de seguridad
- Asegúrese de que el archivo de copia de seguridad no esté dañado y coincida con el formato esperado
- Para un traslado a otra instancia, restaure el `.duplistatus.key` correspondiente en el directorio de datos antes de iniciar la aplicación con la base de datos restaurada. Sin la clave coincidente, deberá volver a introducir la configuración cifrada, como las contraseñas de SMTP y del servidor duplicati.
- Para bases de datos grandes, el proceso de restauración puede tardar varios minutos

<br/>

---

<br/>

:::note
Esto se aplica a todas las funciones de mantenimiento a continuación: todas las estadísticas en el panel, las páginas de detalles y los gráficos se calculan utilizando datos de la base de datos **duplistatus**. Eliminar información antigua afectará a estos cálculos.
 
Si elimina datos accidentalmente, puede restaurarlos utilizando la función [Recopilar registros de copia de seguridad](../collect-backup-logs.md).
:::

El servicio cron también **compacta** la base de datos cada Domingo a las 04:00 UTC. Ese proceso elimina las filas de copia de seguridad cuyo servidor ya no existe, las filas de servidor sin informes de copia de seguridad restantes, la configuración sobrante de Supervisión de copia de seguridad y la configuración de notificaciones atrasada, las filas de entrega de Resumen diario antiguas, y ejecuta SQLite `VACUUM` para recuperar espacio en el archivo. Eliminar un servidor o una tarea de copia de seguridad limpia la configuración coincidente de inmediato.

<br/>

## Periodo de limpieza de datos {/* #data-cleanup-period */}

Elimine los registros de copia de seguridad obsoletos para liberar espacio de almacenamiento y mejorar el rendimiento del sistema.

1.  Vaya a [Configuración → Mantenimiento de base de datos](database-maintenance.md).
2.  Elija un periodo de retención:
    - **6 meses**: Conservar registros de los últimos 6 meses.
    - **1 año**: Conservar registros del último año.
    - **2 años**: Conservar registros de los últimos 2 años (Predeterminada).
    - **Eliminar todos los datos**: Eliminar todos los registros de copia de seguridad y servidores. 
3.  Haga clic en <IconButton icon="lucide:trash-2" label="Borrar registros antiguos" />.
4.  Confirme la Acción en el cuadro de diálogo.

**Efectos de la limpieza:**

- Elimina los registros de copia de seguridad anteriores al periodo seleccionado
- Actualiza todas las estadísticas y Métricas relacionadas

:::warning

Seleccionar la opción "Eliminar todos los datos" **eliminará permanentemente todos los registros de copia de seguridad y la configuración** del sistema.

Se recomienda encarecidamente crear una Copia de seguridad de base de datos antes de proceder con esta Acción.

:::

<br/>

## Eliminar datos de la tarea de copia de seguridad {/* #delete-backup-job-data */}

Elimine los datos de una tarea de copia de seguridad (tipo) específica.

1.  Vaya a [Configuración → Mantenimiento de base de datos](database-maintenance.md).
2.  Seleccione una tarea de copia de seguridad de la lista desplegable.
    - Las copias de seguridad se ordenarán por Alias del servidor o Nombre, y luego por el Nombre de la copia de seguridad.
3.  Haga clic en <IconButton icon="lucide:folder-open" label="Eliminar tarea de copia de seguridad" />.
4.  Confirme la Acción en el cuadro de diálogo.

**Efectos de la eliminación:**

- Elimina permanentemente todos los datos asociados con esta tarea de copia de seguridad / Servidor.
- Limpia la configuración asociada.
- Actualiza las estadísticas del panel en consecuencia.

<br/>

## Eliminar datos del servidor {/* #delete-server-data */}

Elimine un servidor específico y todos sus datos de copia de seguridad asociados.

1.  Vaya a [Configuración → Mantenimiento de base de datos](database-maintenance.md).
2.  Seleccione un servidor de la lista desplegable.
3.  Haga clic en <IconButton icon="lucide:server" label="Eliminar datos del servidor" />.
4.  Confirme la Acción en el cuadro de diálogo.

**Efectos de la eliminación:**

- Elimina permanentemente el servidor seleccionado y todos sus registros de copia de seguridad
- Limpia la configuración asociada
- Actualiza las estadísticas del panel en consecuencia

<br/>

## Combinar servidores duplicados {/* #merge-duplicate-servers */}

Detecte y combine servidores duplicados que tengan el mismo nombre pero diferentes ID. Utilice esta función para consolidarlos en una única entrada de servidor.

Esto puede ocurrir cuando el `machine-id` de duplicati cambia después de una actualización o reinstalación. Los servidores duplicados solo se muestran cuando existen. Si no se detectan duplicados, la sección mostrará un mensaje indicando que todos los servidores tienen nombres únicos.

1.  Vaya a [Configuración → Mantenimiento de base de datos](database-maintenance.md).
2.  Si se detectan servidores duplicados, aparecerá una sección de **Combinar servidores duplicados**.
3.  Revise la lista de grupos de servidores duplicados:
    - Cada grupo muestra servidores con el mismo nombre pero diferentes ID
    - El **Servidor de destino** (el más reciente por Fecha de creación) está resaltado
    - Los **ID de servidor antiguos** que se combinarán se enumeran por separado
4.  Seleccione los grupos de servidores que desea combinar marcando la casilla de verificación junto a cada grupo.
5.  Haga clic en <IconButton icon="lucide:git-merge" label="Combinar servidores seleccionados" />.
6.  Confirme la Acción en el cuadro de diálogo.

**Proceso de combinación:**

- Todos los ID de servidor antiguos se combinan en el servidor de destino (el más reciente por Fecha de creación)
- Si los servidores que se están combinando pertenecen a más de un [Grupo de servidores](server-settings.md#server-groups), la combinación se detiene hasta que compartan Un grupo o estén todos Sin agrupar. Se mantiene un solo grupo en el servidor superviviente
- Todos los registros de Copia de seguridad y la Configuración se transfieren al servidor de destino
- Los valores de `backup_id` duplicados para el mismo Nombre de la copia de seguridad se consolidan en un único ID (prevalece la fila de copia de seguridad más reciente)
- Las entradas de servidor antiguas se eliminan
- Las Estadísticas del panel se actualizan automáticamente

:::info[IMPORTANTE]
Esta acción no se puede deshacer. Se recomienda realizar una Copia de seguridad de base de datos antes de confirmar.
:::

<br/>
