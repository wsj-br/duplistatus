# Versiones de duplicati {/* #duplicati-versions */}

Esta página muestra las últimas versiones de lanzamiento de duplicati almacenadas en la caché de **duplistatus** y permite a los administradores configurar la frecuencia con la que se actualizan desde GitHub.

![Versiones de duplicati](../../assets/screen-settings-duplicati-versions.png)

La caché es utilizada por el [panel](../dashboard.md#duplicati-server-version) y la página de [Servidores](server-settings.md) para colorear la versión de cada servidor y mostrar si es la Actual o si está obsoleta.

## Últimas versiones del canal {/* #latest-channel-versions */}

La tabla enumera la última versión almacenada en caché para cada canal de duplicati:

| Canal        | Descripción                                      |
|:---------------|:-------------------------------------------------|
| **Estable**     | Última versión estable                            |
| **Beta**       | Última versión beta                              |
| **Experimental** | Última versión experimental                    |
| **Canary**     | Última versión canary                            |

La última Hora de actualización correcta de GitHub se muestra encima de la tabla. Si aún no se ha encontrado un canal, o si la caché nunca se ha actualizado, la página muestra que la Versión no está disponible.

Los administradores pueden hacer clic en **Actualizar ahora** para obtener los últimos lanzamientos inmediatamente. Esto no requiere que el servicio cron esté en ejecución. Si no se puede acceder a GitHub, **duplistatus** mantiene la caché Anterior.

## Programación de comprobación de versiones {/* #version-check-schedule */}

**Mostrar versión en el panel** activa o desactiva la insignia de versión en la vista de tarjeta del [panel](../dashboard.md#duplicati-server-version). La tabla del panel siempre muestra la columna **Versión**. Está Activado de forma Predeterminada y también está disponible en la [Configuración de pantalla](display-settings.md). Esta es una preferencia de visualización por Usuario.

Los administradores pueden elegir con qué frecuencia **duplistatus** comprueba si hay nuevos lanzamientos de duplicati en GitHub:

| Intervalo           | Se ejecuta                                                         |
|:-------------------|:-------------------------------------------------------------|
| **Una vez al día**     | Una vez a la Hora de inicio configurada                            |
| **Cada 12 horas** | A la Hora de inicio y 12 horas después                         |
| **Cada 6 horas**  | A la Hora de inicio y cada 6 horas después de eso               |

La Hora de inicio se elige en la zona horaria de su navegador utilizando el mismo control de tiempo compacto que Resumen diario. Elija cualquier `HH:mm` Hora. **duplistatus** almacena ese valor en UTC y el servicio cron ejecuta la Comprobar en UTC.

Ejemplos:

- Diario con una Hora de inicio de 06:00 se ejecuta a las 06:00.
- Diario con una Hora de inicio de 06:30 se ejecuta a las 06:30.
- Cada 12 horas con una Hora de inicio de 08:15 se ejecuta a las 08:15 y 20:15.
- Cada 6 horas con una Hora de inicio de 02:45 se ejecuta a las 02:45, 08:45, 14:45 y 20:45.

Al iniciarse, **duplistatus** también actualiza la caché si es más antigua que el intervalo seleccionado (24 horas, 12 horas o 6 horas), incluso en una base de datos nueva y vacía. Los fallos transitorios de GitHub, como el HTTP 504, se reintentan. Las actualizaciones con Error mantienen las últimas versiones almacenadas en caché.

Los Usuarios normales pueden ver las versiones almacenadas en caché y la programación, y pueden cambiar **Mostrar versión en el panel** a Activado o Desactivado. Solo los administradores pueden cambiar el intervalo, la Hora de inicio o forzar una actualización.

:::note
Cambiar la programación escribe una entrada de `duplicati_version_check_updated` en el [Registro de auditoría](audit-logs-viewer.md). Las actualizaciones de GitHub correctas y con Error se registran como `duplicati_version_refresh` con un activador de `startup`, `cron` o `manual`.
:::
