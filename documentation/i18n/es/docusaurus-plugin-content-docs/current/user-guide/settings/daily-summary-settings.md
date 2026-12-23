# Resumen diario {/* #daily-summary */}

Resumen diario es un modo de notificación opcional que envía **una** instantánea localizada de cada tarea de copia de seguridad conocida a una hora local exacta. Mientras está habilitado, los correos electrónicos de copia de seguridad y de tareas atrasadas al destinatario de Correo electrónico predeterminado (Configuración → Correo electrónico → Correo electrónico del destinatario) se pausan. Los destinos de correo electrónico adicionales configurados en [Notificaciones de copia de seguridad](backup-notifications-settings.md) siguen recibiendo los eventos correspondientes. Las notificaciones NTFY por tarea continúan. Esos ajustes permanecen guardados y vuelven a activarse tan pronto como se desactiva Resumen diario.

La instantánea es el estado **actual** en el momento del envío (el resultado más reciente para cada tarea). No es un historial de las ejecuciones del día anterior.

![Configuración de Resumen diario](../../assets/screen-settings-daily-summary.png)

## Requisitos {/* #requirements */}

- SMTP debe estar configurado. El correo electrónico se envía una vez, al **Anular destinatario SMTP** si hay uno guardado, de lo contrario al destinatario SMTP de [Configuración de correo electrónico](/user-guide/settings/email-settings). La anulación puede ser una lista separada por comas. Cada dirección recibe el mismo resumen completo, y la lista reemplaza al destinatario predeterminado.
- Compruebe su configuración SMTP y asegúrese de que funciona antes de confiar en Resumen diario.
- La entrega programada requiere el servicio cron. El despachador se ejecuta una vez al día a la hora de envío UTC almacenada.

## Qué se incluye {/* #what-is-included */}

Las tareas conocidas son la **última copia de seguridad observada** para cada servidor y Nombre de la copia de seguridad: el mismo conjunto que el panel y Configuración → Supervisión de copia de seguridad.

Los grupos de estado (Correcto, Advertencia, Error, Fatal, Desconocido) son mutuamente excluyentes y suman el recuento de tareas. **Atrasada** se cuenta por separado: una tarea correcta atrasada sigue siendo Correcto y también atrasada.

## Programación {/* #schedule */}

Elija una `HH:mm` hora exacta en la **zona horaria de su navegador**. duplistatus almacena la programación en UTC y muestra ambos valores en la Página (el mismo patrón que en las **Versiones de duplicati**). Los cambios en esta página se guardan automáticamente. La Hora de envío Predeterminada para instalaciones nuevas es **01:00 UTC**.

- Habilitar o cambiar la programación comienza en la **siguiente** ocurrencia futura, nunca con un envío sorpresa inmediato.
- La hora del reloj programada siempre envía cuando se ejecuta la tarea cron. **Enviar resumen ahora**, un reintento o un envío anterior el mismo día no lo omiten.

## URL del panel público {/* #public-dashboard-url */}

La **URL del panel público** opcional en esta Página alimenta el marcador de posición `{duplistatus_link}` en los correos electrónicos de Resumen diario. Utilice una URL `http://` o `https://` sin barra diagonal final. Déjela vacía para omitir el enlace.

Cuando `DUPLISTATUS_PUBLIC_URL` se establece en el entorno, anula la configuración guardada (consulte [Variables de entorno](/installation/environment-variables)).

## Anular destinatario SMTP {/* #override-smtp-recipient */}

El **Anular destinatario SMTP** opcional envía el Resumen diario a una dirección diferente a la del destinatario en Configuración de correo electrónico. Déjelo vacío para seguir usando ese valor predeterminado. También puede introducir direcciones separadas por comas. Cada dirección recibe el mismo resumen completo. La lista reemplaza al destinatario predeterminado, así que incluya su propia dirección si desea seguir recibiéndolo. El valor se almacena en la clave de configuración `daily_summary` (`smtpRecipient`) y se utiliza para envíos programados, **Enviar resumen ahora** y reintentos. Las API de envío todavía no aceptan un destinatario en la solicitud.

## Comportamiento de reemplazo {/* #replacement-behaviour */}

Cuando Resumen diario está activado:

- el correo electrónico de subida y de tareas atrasadas al destinatario de Correo electrónico predeterminado no se envía
- los destinos de correo electrónico adicionales en Notificaciones de copia de seguridad siguen recibiendo eventos coincidentes (atrasada cuenta como una Advertencia para ese filtro)
- las notificaciones NTFY por tarea continúan
- las marcas de tiempo de tareas atrasadas no avanzan cuando no se envió nada, por lo que las alertas de tareas atrasadas pueden reanudarse inmediatamente cuando se desactiva el modo
- la vista previa de la plantilla, las pruebas de transporte y **Enviar resumen ahora** siguen funcionando

**Enviar resumen ahora** es una entrega adicional. No consume la siguiente aparición programada.

## Resúmenes de grupo {/* #group-summaries */}

Además del resumen completo, los **Resúmenes de grupo** pueden enviar un correo electrónico independiente para un grupo de servidores. Cada grupo tiene como máximo un informe. Utiliza la misma hora de envío UTC que el resumen completo y se puede habilitar mientras el resumen completo esté desactivado. No pausa el correo electrónico por tarea y no reemplaza el resumen completo del administrador.

Añada un informe eligiendo el grupo, introduciendo una o más Direcciones de correo electrónico y guardando. La lista de grupos muestra el recuento de Servidor de cada grupo, de la misma forma que el filtro de grupo del panel. Las direcciones se comprueban individualmente y cada destinatario recibe su propia Copia. El Asunto comienza con el Nombre del grupo. El cuerpo utiliza la misma Plantilla de correo electrónico de resumen diario, con recuentos y tablas limitados a las Tareas de ese grupo. Un grupo vacío, o un grupo sin Tareas de Copia de seguridad todavía, se Omitido y el motivo se muestra en el informe. **Vista previa** muestra el Ámbito Actual. **Enviar ahora** confirma el grupo, los Destinatarios y el recuento de Servidor antes de enviar. **Error en el reintento** vuelve a enviar el mensaje almacenado solo a los destinatarios que no lo recibieron. Cambiar la pertenencia o los destinatarios, o deshabilitar o eliminar el informe, detiene un reintento Pendiente en lugar de enviar el ámbito antiguo.

Las entregas programadas, las de **Enviar resumen ahora** y las de reintento se registran en el [Registro de auditoría](audit-logs-viewer.md) como `daily_summary_sent` (Operaciones del sistema). Guardar la configuración es `daily_summary_updated` (Configuración).

## Plantillas {/* #templates */}

Editar la Plantilla de correo electrónico de resumen diario (Markdown) en [Configuración → Plantillas](/user-guide/settings/notification-templates). El Asunto Predeterminada incluye `{summary_date}` más los recuentos de Correcto, Advertencia, atrasada, Error y Fatal, de modo que la línea de la bandeja de entrada resume la instantánea. atrasada puede solaparse con los recuentos de Estado. Los cuerpos de Correo electrónico para Correcto, Advertencia/Error, atrasada y Resumen diario utilizan Markdown. El cuerpo de Resumen diario Predeterminada incluye `{server_group}` en el encabezado y en la tabla de resumen. La plantilla Predeterminada incluye `{duplistatus_link}` al final cuando se configura una URL del panel público en esta Página o mediante `DUPLISTATUS_PUBLIC_URL`. Los cuerpos Predeterminada almacenados sin modificar se actualizan; las plantillas personalizadas se mantienen.

**Generar vista previa** en esta página abre el mismo cuadro de diálogo de vista previa que [Configuración → Plantillas](/user-guide/settings/notification-templates): asunto del correo electrónico más HTML del correo y Texto sin formato. El HTML del correo sigue el tema Actual Claro u Oscuro. El resumen de Texto sin formato y las tablas de trabajo mantienen sus columnas alineadas cuando las etiquetas incluyen emojis.
