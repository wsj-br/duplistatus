# Cómo construí esta aplicación usando herramientas de IA {/* #how-i-build-this-application-using-ai-tools */}

# Motivación {/* #motivation */}

Empecé a usar duplicati como herramienta de copia de seguridad para mis servidores domésticos. Probé el [Duplicati dashboard](https://app.duplicati.com/) oficial y [Duplicati Monitoring](https://www.duplicati-monitoring.com/), pero tenía dos requisitos principales: (1) autohospedado; y (2) una API expuesta para la integración con [Homepage](https://gethomepage.dev/), ya que la uso para la página de inicio de mi laboratorio doméstico.

También intenté conectarme directamente a cada servidor de duplicati en la red, pero el método de autenticación no era compatible con Homepage (o no fui capaz de configurarlo correctamente).

Como también estaba experimentando con herramientas de código de IA, decidí intentar usar IA para construir esta herramienta. Este es el proceso que seguí...

# Herramientas utilizadas {/* #tools-used */}

1. Para la interfaz de usuario: [Google's Firebase Studio](https://firebase.studio/)
2. Para la implementación: Cursor (https://www.cursor.com/)

:::note
Usé Firebase para la interfaz de usuario, pero también puedes usar [v0.app](https://v0.app/) o cualquier otra herramienta para generar el prototipo. Usé Cursor para generar la implementación, pero puedes usar otras herramientas, como VS Code/Copilot, Windsurf, ...
:::

# Interfaz de usuario {/* #ui */}

Creé un nuevo proyecto en [Firebase Studio](https://studio.firebase.google.com/) y utilicé este prompt en la función "Prototype an app with AI":

> Una aplicación de panel web usando tailwind/react para consolidar en una base de datos sqllite3 el resultado de la copia de seguridad enviado por la solución de copia de seguridad duplicati usando la opción --send-http-url (formato JSON) de varias máquinas, manteniendo un seguimiento del estado de la copia de seguridad, tamaño, tamaños subidos.
> 
> La primera página del panel debe tener una tabla con la últ. copia de seguridad de cada máquina en la primera página, incluyendo el Nombre, número de copias de seguridad almacenadas en la base de datos, el Estado de la últ. copia de seguridad, Duración (hh:mm:ss), Número de advertencias y Errores.
> 
> Al hacer clic en una línea de máquina, mostrar una página de Detalles de la máquina seleccionada con una lista de las copias de seguridad almacenadas (paginada), incluyendo el Nombre, Fecha y Hora de la copia de seguridad, incluyendo hace cuánto tiempo fue, el Estado, Número de advertencias y Errores, Número de Archivos, el tamaño de los Archivos, Tam. subido y el Alm. total utilizado. También incluya en la página de Detalles un gráfico usando Tremor con la evolución de los campos: Tam. subido; Duración en minutos, número de archivos examinados, tamaño de los archivos examinados. El gráfico debe trazar un campo a la vez, con un menú desplegable para seleccionar el campo deseado a trazar. Además, el gráfico tiene que presentar todas las copias de seguridad almacenadas en la base de datos, no solo las que se muestran en la tabla paginada.
> 
> La aplicación tiene que exponer un punto final de API para recibir el POST del servidor duplicati y otro punto final de API para recuperar todos los detalles de la últ. copia de seguridad de una máquina como un JSON.
> 
> El diseño debe ser moderno, responsivo e incluir iconos y otras ayudas visuales para facilitar la lectura. El código tiene que ser limpio, conciso y fácil de mantener. Use herramientas modernas como pnpm para gestionar las dependencias.
> 
> La aplicación tiene que tener un tema Oscuro y Claro seleccionable.
> 
> La base de datos debe almacenar estos campos recibidos por el JSON de duplicati:

```json
"{ "Data": { "DeletedFiles": 0, "DeletedFolders": 0, "ModifiedFiles": 0, "ExaminedFiles": 15399, "OpenedFiles": 1861, "AddedFiles": 1861, "SizeOfModifiedFiles": 0, "SizeOfAddedFiles": 13450481, "SizeOfExaminedFiles": 11086692615, "SizeOfOpenedFiles": 13450481, "NotProcessedFiles": 0, "AddedFolders": 419, "TooLargeFiles": 0, "FilesWithError": 0, "ModifiedFolders": 0, "ModifiedSymlinks": 0, "AddedSymlinks": 0, "DeletedSymlinks": 0, "PartialBackup": false, "Dryrun": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "EndTime": "2025-04-21T23:46:38.3568274Z", "BeginTime": "2025-04-21T23:45:46.9712217Z", "Duration": "00:00:51.3856057", "WarningsActualLength": 0, "ErrorsActualLength": 0, "BackendStatistics": { "BytesUploaded": 8290314, "BytesDownloaded": 53550393, "KnownFileSize": 9920312634, "LastBackupDate": "2025-04-22T00:45:46+01:00", "BackupListCount": 6, "ReportedQuotaError": false, "ReportedQuotaWarning": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "BeginTime": "2025-04-21T23:45:46.9712252Z", "Duration": "00:00:00", "WarningsActualLength": 0, "ErrorsActualLength": 0 } }, "Extra": { "OperationName": "Backup", "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", "machine-name": "WSJ-SER5", "backup-name": "WSJ-SER5 Local files", "backup-id": "DB-2" } } "
```

esto generó un App Blueprint, que luego modifiqué ligeramente (como se muestra a continuación) antes de hacer clic en **Prototype this App**:

![appblueprint](/img/app-blueprint.png)

Más tarde utilicé estos prompts para ajustar y refinar el diseño y el comportamiento:

> eliminar el botón "Ver detalles" de la página de resumen del panel y el enlace en el nombre de la máquina; si el usuario hace clic en cualquier parte de la fila, mostrará la página de Detalles.

> al presentar tamaños en bytes, usar una escala automática (KB, MB, GB, TB).

> en la página de Detalles, mover el gráfico después de la tabla. Cambiar el color del gráfico de barras a otro color compatible con los temas Claro y Oscuro.

> en la página de Detalles, reducir el número de filas para presentar 5 copias de seguridad por página.

> en el resumen del panel, poner un resumen en la parte superior con el número de máquinas en la base de datos, número total de copias de seguridad de todas las máquinas, el Tam. total subido de todas las copias de seguridad y Alm. total utilizado por todas las máquinas. Incluir iconos para facilitar la visualización.

> por favor, persistir el tema seleccionado por el usuario. Además, añadir algunos márgenes laterales y hacer que la interfaz de usuario use el 90% del ancho disponible.

> en la tarjeta de encabezado de detalles de la máquina, incluya un resumen con el total de copias de seguridad almacenadas para esta máquina, una estadística del estado de la copia de seguridad, el número de advertencias y errores de la últ. copia de seguridad, la duración media en hh:mm:ss, el tam. total subido de todas las copias de seguridad y el alm. usado según la información de la copia de seguridad recibida.

> haga que el resumen sea más pequeño y compacto para reducir el espacio utilizado.

> al presentar la fecha de la últ. copia de seguridad, muestre en la misma celda, en una fuente gris pequeña, el tiempo transcurrido desde que se realizó la copia de seguridad (por ejemplo, hace x minutos, hace x horas, hace x días, hace x semanas, hace x meses, hace x años).

> en el resumen del panel, coloque la fecha de la últ. copia de seguridad antes del estado de la últ. copia de seguridad

Tras iterar a través de estas instrucciones, Firebase generó el prototipo tal como se muestra en las capturas de pantalla a continuación:

![prototipo](/img/screen-prototype.png)

![detalle-prototipo](/img/screen-prototype-detail.png)

:::note
Un punto interesante fue que, desde la primera interacción, Firebase Studio generó datos aleatorios para completar las páginas/gráficos, haciendo que el prototipo funcionara como una aplicación real.
:::

Tras completar el prototipo inicial, accedí al código fuente haciendo clic en el botón `</>` de la interfaz. Luego utilicé la extensión de Git para exportar el código y enviarlo (push) a un repositorio privado en [GitHub](https://www.github.com).

# Backend {/* #backend */}

## Configuración {/* #setup */}

Descargué el código de GitHub (usando el comando `git clone`) a una carpeta local (en mi caso, una Raspberry Pi 5 con Linux) e instalé las dependencias Node.js, npm y pnpm. Consulte más detalles en [DEVELOPMENT.md](../development/setup.md).

Configuré Cursor para acceder a la carpeta de código desde mi máquina Windows mediante una conexión SSH.

Copié una muestra del JSON enviado por duplicati en un archivo (consulte el documento [sample backup report](../api-reference/database-values)), eliminando algunos campos no deseados.

## Implementación {/* #implementation */}

Utilicé una instrucción inicial para comenzar la implementación, centrándome en la persistencia, correcciones y nuevas funcionalidades. Fue un proceso largo pero muy interesante.

### Uso de IA para generar la instrucción {/* #using-ai-to-generate-the-prompt */}

Creé un prompt detallado usando Cursor Chat (modo **Manual**, modelo **Auto**):

> mejore este texto como una instrucción para la herramienta cursor ai para generar la implementación de un prototipo de aplicación:
> 
> por favor, cree un plan para generar la implementación completa de un prototipo de aplicación Next.js a partir de esta base de código. Su implementación debe analizar exhaustivamente la base de código proporcionada para mantener la estética visual exacta, la experiencia de usuario y el flujo de navegación. Para el almacenamiento de datos, utilice SQLite3. Genere la base de datos y complétela utilizando la estructura y el contenido encontrados en el documento [sample backup report](../api-reference/database-values), asegurándose de que cada campo del JSON esté completamente integrado y persistido.

La IA generó la siguiente instrucción:

>Cree un plan de implementación integral para un prototipo de aplicación Next.js con los siguientes requisitos:
>
>1. Pila técnica:
>   - Next.js 14+ con App Router
>   - TypeScript para seguridad de tipos
>   - SQLite3 para persistencia de datos
>   - TailwindCSS para estilos
>   - React Server Components donde sea apropiado
>   - Componentes de cliente para elementos interactivos
>
>2. Diseño de base de datos:
>   - Analice el documento de informe de copia de seguridad de muestra para crear un esquema de SQLite óptimo
>   - Diseñe tablas para almacenar de manera eficiente todos los datos de copia de seguridad
>   - Incluya índices para consultas comunes
>   - Implemente validación de datos y seguridad de tipos
>
>3. Estructura de la aplicación:
>   - Implemente la interfaz de usuario/experiencia de usuario exacta de la base de código proporcionada
>   - Cree componentes reutilizables para elementos comunes
>   - Configure el enrutamiento adecuado usando App Router
>   - Implemente diseños adaptables
>   - Añada soporte para temas Oscuro/Claro
>
>4. Funciones principales:
>   - Panel de resumen con tabla de estado de la máquina
>   - Vista detallada de la máquina con Historial de copias de seguridad
>   - Visualización de datos mediante gráficos
>   - Actualizaciones en tiempo real del Estado de la copia de seguridad
>   - Manejo adecuado de Errores y estados de carga
>
>5. Gestión de datos:
>   - Cree rutas de API para operaciones de datos
>   - Implemente estrategias eficientes de obtención de datos
>   - Añada una validación de datos adecuada
>   - Incluya manejo de Errores para operaciones de base de datos
>
>Por favor, proporcione un plan de implementación detallado que cubra todos estos aspectos manteniendo el diseño visual y la experiencia de usuario existentes.

He copiado el prompt generado al portapapeles.

### Iniciar el proceso de implementación {/* #start-the-implementation-journey */}

Creé un nuevo chat haciendo clic en el botón **+**, cambié al modo **Agent** y pegué el prompt usando Ctrl+Shift+V (como texto).

Después de que se generó el plan, escribí `please, implement this plan` en el chat para comenzar la implementación.

:::note
Solo incluí el punto de partida ya que no registré todos los prompts utilizados. Hubo muchos de ellos.
:::

# Notas {/* #notes */}

- Algunos modelos pueden bloquearse al corregir Errores. "claude-3.5" y "claude-4" suelen ser mejores, pero a veces hay que probar otro modelo (GPT, Gemini, etc.).
Para Errores complejos, utilice un prompt para analizar las posibles causas del Error en lugar de simplemente pedir que se solucione.
- Al realizar modificaciones complejas, utilice un prompt para crear un plan y luego pídale al agente de IA que lo implemente. Esto siempre funciona mejor.
- Sea específico al cambiar el código fuente. Si es posible, seleccione la parte relevante del código en el editor y presione Ctrl+L para incluirla en el chat como contexto.
- Incluya también una referencia al archivo que está mencionando en el chat para ayudar al agente de IA a centrarse en la parte relevante del código y evitar realizar cambios en otras partes del mismo.
- Tengo la tendencia a antropomorfizar al agente de IA dado que utiliza persistentemente "nosotros", "nuestro código" y "¿le gustaría que yo...". Esto también es para mejorar mis probabilidades de supervivencia en caso (o [cuando](https://ai-2027.com/)) de que Skynet se vuelva consciente y se invente el Terminator.
- A veces, utilice [Gemini](https://gemini.google.com/app), [Deepseek](https://chat.deepseek.com/), [ChatGPT](https://chat.openai.com/), [Manus](https://manus.im/app),... para generar prompts con mejores instrucciones para el agente de IA.
