# Métricas de copia de seguridad {/* #backup-metrics */}

Se muestra un gráfico de las métricas de copia de seguridad a lo largo del tiempo tanto en el panel (vista de tabla) como en la página de detalles del servidor.

- **Panel**, el gráfico muestra el número total de copias de seguridad registradas en la base de datos **duplistatus**. Si utiliza el diseño de tarjetas, puede seleccionar un servidor para ver sus métricas consolidadas (cuando el panel lateral muestra las métricas).
- **Página de detalles del servidor**, el gráfico muestra las métricas para el servidor seleccionado (para todas sus copias de seguridad) o para una sola copia de seguridad específica.

![Métricas de copia de seguridad](../assets/screen-metrics.png)

## Controles de gráfico integrados {/* #inline-chart-controls */}

Los controles de acceso rápido están disponibles directamente en los encabezados del panel de gráficos para una configuración sencilla sin tener que navegar a Configuración de pantalla:

### Selector de intervalo de tiempo {/* #time-range-selector */}

En el encabezado del gráfico aparecen botones tipo píldora para una selección rápida del intervalo de tiempo: **1W | 2W | 1M | 3M**

- **1W**: Últimos 7 días (ventana móvil)
- **2W**: Últimos 14 días (ventana móvil)
- **1M**: Últimos 30 días (ventana móvil, Predeterminada)
- **3M**: Últimos 90 días (ventana móvil)

Los cambios realizados aquí se sincronizan con su Configuración de pantalla, por lo que su preferencia se recuerda al actualizar la Página.

### Conmutador de estilo de gráfico {/* #chart-style-toggle */}

Un botón de conmutación en el encabezado del gráfico le permite cambiar entre:

- **Líneas suavizadas**: Muestra los puntos de datos conectados con curvas suaves
- **Gráfico de barras**: Muestra los datos como barras discretas para cada periodo de tiempo

Ambos modos utilizan agregación por bloques de tiempo para una visualización óptima. Los periodos vacíos en el modo de barras no muestran ninguna barra. Su preferencia persiste al actualizar la Página y se sincroniza con la Configuración de pantalla.

## Consolidación de datos del gráfico {/* #chart-data-consolidation */}

Cuando se producen varias copias de seguridad el mismo día, **duplistatus** consolida los datos antes de mostrarlos en los gráficos:

- **SUM**: Se utiliza para métricas acumulativas (Duración, Recuento de archivos, Tam. de archivo, Tam. subido)
- **LAST**: Se utiliza para Tam. de Alm. (el valor más reciente del día)
- **MAX**: Se utiliza para Versiones disponibles (el recuento más alto del día)

Esta consolidación se produce antes de aplicar la agrupación por bloques de tiempo, lo que garantiza unas métricas agregadas precisas. Por ejemplo, dos copias de seguridad el 12/05/26 producirán un punto de datos consolidado en el gráfico.

## Definiciones de métricas {/* #metric-definitions */}

- **Tam. subido**: Cantidad total de datos subidos/transmitidos durante las copias de seguridad desde el servidor duplicati al destino (almacenamiento local, FTP, proveedor en la nube, ...) por día.
- **Duración**: La duración total de todas las copias de seguridad recibidas por día en HH:MM.
- **Recuento de archivos**: La suma del contador de recuento de archivos recibido para todas las copias de seguridad por día.
- **Tam. de archivo**: La suma del tamaño de archivo informado por el servidor duplicati para todas las copias de seguridad recibidas por día.
- **Tam. de Alm.**: La suma del Alm. usado en el destino de la Copia de seguridad según lo notificado por el Servidor duplicati por día.
- **Versiones disponibles**: La suma de todas las versiones disponibles para Todas las copias de seguridad por día.

:::note
Puede utilizar el control [Configuración de pantalla](settings/display-settings.md) para Configurar el intervalo de tiempo del gráfico.
:::
