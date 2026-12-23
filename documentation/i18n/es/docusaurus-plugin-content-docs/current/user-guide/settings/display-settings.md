# Pantalla {/* #display */}

Configurar la interfaz de usuario y las preferencias de visualización. Estas opciones se guardan en la cuenta con la que se ha iniciado sesión, por lo que siguen al Usuario entre navegadores y se mantienen después de Cerrar sesión, tras borrar los datos del sitio y después de reiniciar el contenedor.

![Configuración de pantalla](../../assets/screen-settings-display.png)

<br/>

| Configuración             | Descripción                                         | Valor predeterminado |
|:--------------------------|:----------------------------------------------------|:-------------------|
| **Tamaño de tabla**       | Número de filas por página en la página de detalles del servidor. | 5 filas            |
| **Mostrar versión en el panel** | Mostrar u ocultar la versión de duplicati en las tarjetas del panel. La tabla del panel siempre muestra la columna Versión. También disponible en [Versiones de duplicati](duplicati-versions.md). | Activado |
| **Mostrar grupo en el panel** | Mostrar u ocultar el nombre del grupo de servidores en las tarjetas del panel. La etiqueta permanece oculta cuando ningún grupo contiene un servidor. | Activado |
| **Tema**                  | Elegir claro, oscuro o coincidir con la apariencia de su sistema operativo (prefiere el modo claro/oscuro). | Seguir al SO cuando no está configurado |
| **Intervalo de tiempo del gráfico** | Intervalo de tiempo mostrado en los gráficos. Opciones disponibles: **1W** (últimos 7 días), **2W** (últimos 14 días), **1M** (últimos 30 días), **3M** (últimos 90 días). También puede alternar el intervalo de tiempo directamente desde los encabezados de los gráficos. | 1 mes              |
| **Estilo de gráfico**     | Elegir entre gráficos de líneas suavizadas o visualización de gráfico de barras. Ambos modos utilizan agregación por bloques de tiempo para una visualización óptima. También puede alternar directamente desde los encabezados de los gráficos. | Líneas suavizadas  |
| **Formato regional**      | Seleccionar una configuración regional de formato independiente del idioma de su interfaz de usuario (416 configuraciones regionales admitidas). Esto afecta a cómo se muestran las fechas, horas y números. Las frases de tiempo relativo (por ejemplo, "en 2 horas") siguen el Formato regional a menos que **Mantener tiempo relativo en el idioma de la interfaz** esté habilitado. Una vista previa en vivo incluye fecha, hora, número y una muestra de tiempo relativo. Ejemplo: Idioma de la interfaz = Alemán, Formato regional = Inglés (RU) → Interfaz en alemán con formatos de fecha del RU. | Basado en el idioma de la interfaz |
| **Mantener tiempo relativo en el idioma de la interfaz** | Cuando está habilitado, frases como "en 2 horas" siguen **Usuario → Idioma** en lugar del Formato regional. Las fechas, horas y números siguen utilizando el Formato regional. Desactivado de forma predeterminada. | Desactivado |
| **Intervalo de actualización automática** | Con qué frecuencia se actualizan las páginas automáticamente. | 1 minuto           |
| **Orden de las tarjetas** | Cómo se ordenan las tarjetas del panel. | Nombre del servidor (a-z) |
| **Por grupo primero**     | Cuando está activado, las tarjetas permanecen en orden de nombre de grupo, con los servidores sin agrupar al final, y el **Orden de las tarjetas** se aplica dentro de cada grupo. Cuando está desactivado, el **Orden de las tarjetas** se aplica a toda la lista de tarjetas. | Activado |
| **Inicio de la semana**   | Configurar cuándo comienza la semana.                | Basado en la configuración regional |

<br/>

:::tip
**Acceso rápido**: Puede acceder rápidamente a esta página haciendo clic derecho en el botón de actualización automática en la barra de herramientas de la aplicación.
:::
