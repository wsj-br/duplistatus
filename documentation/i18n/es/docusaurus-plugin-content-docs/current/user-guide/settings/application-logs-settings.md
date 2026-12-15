# Registros de la aplicación {/* #application-logs */}

El Visor de registros de la aplicación permite a los administradores supervisar todos los registros de la aplicación en un solo lugar, con filtrado, exportación y actualizaciones en tiempo real directamente desde la interfaz web.

![Visor de registros de la aplicación](../../assets/screen-settings-application-logs.png)

<br/>

## Acciones disponibles {/* #available-actions */}

| Botón                                                              | Descripción                                                                                         |
|:--------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:refresh-cw" label="Actualizar" />            | Recarga manualmente los registros del archivo seleccionado. Muestra un icono de carga mientras se actualiza y restablece el seguimiento para la detección de nuevas líneas. |
| <IconButton icon="lucide:copy" label="Copiar al portapapeles" />         | Copia todas las líneas de registro filtradas al portapapeles. Respeta el filtro de búsqueda actual. Útil para compartir rápidamente o pegar en otras herramientas. |
| <IconButton icon="lucide:download" label="Exportar" />               | Descargar registros como un archivo de texto. Exporta desde la versión del archivo seleccionada actualmente y aplica el filtro de búsqueda actual (si existe). Formato del nombre de archivo: `duplistatus-logs-YYYY-MM-DD.txt` (fecha en formato ISO). |
| <IconButton icon="lucide:arrow-down-from-line" />                   | Salta rápidamente al principio de los registros mostrados. Útil cuando el Desplazamiento automático está deshabilitado o al navegar por archivos de registro extensos. |
| <IconButton icon="lucide:arrow-down-to-line" />                    | Salta rápidamente al final de los registros mostrados. Útil cuando el Desplazamiento automático está deshabilitado o al navegar por archivos de registro extensos. |

<br/>

## Controles y filtros {/* #controls-and-filters */}

| Control | Descripción |
|:--------|:-----------|
| **Versión del archivo** | Seleccione qué archivo de registro ver: **Actual** (archivo activo) o archivos rotados (`.1`, `.2`, etc., donde los números más altos son más antiguos). |
| **Líneas a mostrar** | Muestra las **100**, **500**, **1000** (Predeterminada), **5000** o **10000** líneas más recientes del archivo seleccionado. |
| **Desplazamiento automático** | Cuando está Habilitado (Predeterminada para el archivo actual), se desplaza automáticamente a las nuevas entradas de registro y se actualiza cada 2 segundos. Solo funciona para la versión del archivo **Actual**. |
| **Buscar** | Filtra las líneas de registro por texto (sin distinción entre mayúsculas y minúsculas). Los filtros se aplican a las líneas mostradas actualmente. |

<br/>

El encabezado de visualización de registros muestra el recuento de líneas filtradas, el total de líneas, el Tam. de archivo y la Marca de tiempo de la última modificación.

<br/>
