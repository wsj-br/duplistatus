# Plantillas {/* #templates */}

**duplistatus** utiliza cuatro plantillas para los mensajes de notificación. Los cuerpos de los correos electrónicos están en Markdown (encabezados, listas, enlaces y tablas). NTFY para Correcto, Advertencia/Error y Copia de seguridad atrasada utiliza el mismo cuerpo en Markdown, enviado con `Markdown: yes` para que los clientes de ntfy puedan renderizarlo. Cualquier tabla GFM omite su fila de encabezado y envía el cuerpo como Texto sin formato, ya que ntfy no renderiza tablas. Resumen diario es solo para Correo electrónico.

La Página incluye un selector de **Idioma de la plantilla** que establece la configuración regional para las plantillas Predeterminada. Cambiar el Idioma actualiza la configuración regional para los nuevos valores predeterminados, pero **no** cambia el texto de las plantillas existentes. Para aplicar un nuevo Idioma a sus plantillas, edítelas manualmente o utilice **Restablecer esta plantilla a los valores predeterminados** (para la pestaña Actual) o **Restablecer todo a los valores predeterminados** (para todas las plantillas).

![plantillas de notificación](../../assets/screen-settings-templates.png)

| Plantilla           | Descripción                                         |
| :----------------- | :-------------------------------------------------- |
| **Correcto**        | Se utiliza cuando las copias de seguridad se completan correctamente.            |
| **Advertencia/Error**  | Se utiliza cuando las copias de seguridad se completan con advertencias o errores. |
| **Copia de seguridad atrasada** | Se utiliza cuando las copias de seguridad están atrasada.                      |
| **Resumen diario**  | Plantilla de correo electrónico en Markdown para la instantánea diaria opcional. |

<br/>

## Idioma de la plantilla {/* #template-language */}

Un selector de **Idioma de la plantilla** en la parte superior de la Página le permite elegir el Idioma para las plantillas Predeterminada (inglés, alemán, francés, español, portugués, hindi y chino simplificado). Cambiar el Idioma actualiza la configuración regional para los valores predeterminados, pero las plantillas personalizadas existentes mantienen su texto Actual hasta que las actualice o utilice uno de los botones de Restablecer.

<br/>

## Acciones disponibles {/* #available-actions */}

| Botón                                                              | Descripción                                                                                         |
|:--------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton label="Guardar Configuración de la plantilla" />                      | Guarda la Configuración al cambiar la plantilla. El botón guarda la plantilla que se está mostrando (Correcto, Advertencia/Error, Copia de seguridad atrasada o Resumen diario). |
| <IconButton icon="lucide:send" label="Enviar prueba de notificación"/>     | Comprueba la plantilla después de actualizarla. Las variables se reemplazarán con sus nombres para la prueba. Para las Notificaciones por correo electrónico, el Título de la plantilla se convierte en la línea de Asunto del correo electrónico. No disponible en la pestaña Resumen diario. |
| <IconButton icon="lucide:rotate-ccw" label="Restablecer esta plantilla a los valores predeterminados"/> | Restaura la plantilla Predeterminada para la **plantilla seleccionada** (la pestaña Actual). Recuerde Guardar después de Restablecer. |
| <IconButton icon="lucide:rotate-ccw" label="Restablecer todo a los valores predeterminados"/> | Restaura todas las plantillas (Correcto, Advertencia/Error, Copia de seguridad atrasada y Resumen diario) a los valores predeterminados para el Idioma de la plantilla seleccionado. Recuerde Guardar después de Restablecer. |

<br/>

## Variables {/* #variables */}

Los cuerpos de los correos electrónicos están en Markdown. Se admiten encabezados, listas, enlaces y tablas. Los valores de los marcadores de posición se insertan como texto con escape y no pueden introducir Markdown o HTML. El HTML sin procesar incrustado anteriormente en plantillas personalizadas ahora tiene escape. NTFY recibe el mismo Markdown, excepto las tablas GFM: la fila de encabezado se omite y las filas del cuerpo se envían como Texto sin formato, para cualquier diseño de columna.

Los cuerpos predeterminados de Correcto, Advertencia/Error y Atrasada utilizan el mismo estilo de Markdown que Resumen diario: un encabezado, valores en negrita y una tabla de resumen. Los valores predeterminados almacenados sin modificar se actualizan al cargar; las plantillas personalizadas se conservan.

Todas las plantillas de Correcto, Advertencia/Error y Atrasada admiten variables que se reemplazarán con valores reales. La siguiente tabla muestra las variables disponibles:

| Variable               | Descripción                                     | Usos     |
|:-----------------------|:------------------------------------------------|:-----------------|
| `{server_name}`        | Nombre del servidor.                             | Correcto, Advertencia, Atrasada |
| `{server_alias}`       | Alias del servidor.                            | Correcto, Advertencia, Atrasada |
| `{server_note}`        | Nota para el servidor.                            | Correcto, Advertencia, Atrasada |
| `{server_url}`         | URL del servidor duplicati de configuración web   | Correcto, Advertencia, Atrasada |
| `{backup_name}`        | Nombre de la copia de seguridad.                             | Correcto, Advertencia, Atrasada |
| `{status}`             | Estado de la Copia de seguridad (Correcto, Advertencia, Error, Fatal). | Correcto, Advertencia |
| `{backup_date}`        | Fecha y hora de la Copia de seguridad.                    | Correcto, Advertencia |
| `{duration}`           | Duración de la Copia de seguridad.                         | Correcto, Advertencia |
| `{uploaded_size}`      | Cantidad de datos subidos.                        | Correcto, Advertencia |
| `{storage_size}`       | Información de Usos de almacenamiento.                      | Correcto, Advertencia |
| `{available_versions}` | Número de Versiones de copia de seguridad disponibles.            | Correcto, Advertencia |
| `{file_count}`         | Número de archivos procesados.                      | Correcto, Advertencia |
| `{file_size}`          | Tamaño total de los Archivos de copia de seguridad.                  | Correcto, Advertencia |
| `{messages_count}`     | Número de mensajes.                             | Correcto, Advertencia |
| `{warnings_count}`     | Número de advertencias.                             | Correcto, Advertencia |
| `{errors_count}`       | Número de errores.                               | Correcto, Advertencia |
| `{log_text}`           | Solo líneas de registro de Advertencia y Error (no registros de información completos). NTFY utiliza un resumen breve y puede truncar. | Correcto, Advertencia |
| `{last_backup_date}`   | Fecha de la Últ. copia de seguridad.                        | Atrasada          |
| `{last_elapsed}`       | Tiempo transcurrido desde la Últ. copia de seguridad.             | Atrasada          |
| `{expected_date}`      | Fecha de copia de seguridad esperada.                           | Atrasada          |
| `{expected_elapsed}`   | Tiempo transcurrido desde la Fecha esperada.           | Atrasada          |
| `{backup_interval}`    | Cadena de intervalo (p. ej., "1D", "2W", "1M").       | Atrasada          |
| `{overdue_tolerance}`  | Configuración de tolerancia de atraso.                      | Atrasada          |

Las plantillas de Resumen diario utilizan un conjunto diferente de variables para la instantánea del estado actual:

| Variable | Descripción |
|:---------|:------------|
| `{summary_date}` | Fecha de calendario local de la instantánea |
| `{generated_at}` | Hora en que se generó la instantánea |
| `{time_zone}` | Zona horaria IANA guardada |
| `{server_count}` / `{job_count}` | Servidores y tareas conocidas |
| `{success_count}` / `{warning_count}` / `{error_count}` / `{fatal_count}` / `{unknown_count}` / `{no_report_count}` | Cubetas de estado mutuamente excluyentes |
| `{overdue_count}` | Tareas atrasadas (ortogonal al estado; puede solaparse con las cubetas anteriores) |
| `{problem_table}` / `{all_jobs_table}` | Tablas generadas de tareas que requieren atención y Todos las tareas. Columnas: Servidor, Copia de seguridad, Atrasada, Últ. estado, Últ. resultado, Duración, Advertencias, Errores, Subido. |
| `{duplistatus_link}` | Enlace al panel de control de duplistatus (se omite cuando no hay una URL pública configurada). Prefiera esto a los enlaces Markdown creados manualmente. |
| `{duplistatus_url}` | La misma URL como Texto sin formato (vacía cuando no hay una URL pública configurada). |
| `{latest_uploaded_size}` / `{latest_source_size}` / `{latest_storage_size}` / `{latest_file_count}` / `{total_warnings}` / `{total_errors}` | Totales de los últimos resultados |

El Asunto del correo electrónico del Resumen diario Predeterminada es:

```text
Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal
```

Los asuntos predeterminados almacenados sin modificar se actualizan a este formato. Los asuntos personalizados se dejan sin cambios. `{unknown_count}` y `{no_report_count}` permanecen en el cuerpo del correo electrónico, no en el asunto predeterminado.

Utilice **Vista previa** para renderizar el Asunto, HTML del correo y Texto sin formato del correo electrónico sin enviarlo. Las vistas previas de Correcto, Advertencia/Error y Atrasada también incluyen la carga útil Markdown de NTFY. La vista previa se abre en un cuadro de diálogo. Los botones de HTML del correo, Texto sin formato y NTFY se sitúan sobre el asunto. El HTML del correo sigue el tema actual Claro u Oscuro.
