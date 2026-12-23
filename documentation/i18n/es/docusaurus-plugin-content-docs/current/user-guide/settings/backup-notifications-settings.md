# Notificaciones de copia de seguridad {/* #backup-notifications */}

Utilice esta configuración para enviar notificaciones cuando se reciba un [nuevo registro de copia de seguridad](../../installation/duplicati-server-configuration.md).

![Alertas de copia de seguridad](../../assets/screen-settings-notifications.png)

La tabla de Notificaciones de copia de seguridad está organizada por servidor. El formato de visualización depende de cuántas copias de seguridad tenga un servidor:
- **Múltiples copias de seguridad**: Muestra una fila de encabezado del servidor con filas de copia de seguridad individuales debajo. Haga clic en el encabezado del servidor para expandir o contraer la lista de copias de seguridad.
- **Copia de seguridad única**: Muestra una **fila combinada** con un borde izquierdo azul, que muestra:
  -  **Nombre del servidor : Nombre de la copia de seguridad** si no hay ningún Alias del servidor configurado, o
  - **Alias del servidor (Nombre del servidor) : Nombre de la copia de seguridad** si está configurado.

Esta Página tiene una función de guardado automático. Cualquier cambio que realice se guardará automáticamente.

Cuando **Resumen diario** está habilitado, los correos electrónicos al destinatario de Correo electrónico predeterminado se suprimen. Los Destinos adicionales de correo electrónico en esta Página siguen recibiendo los eventos coincidentes. La configuración en esta Página se conserva y vuelve a estar activa cuando se desactiva el Resumen diario. Consulte [Resumen diario](daily-summary-settings.md).

<br/>

## Filtro {/* #filter */}

**Mostrar grupo** aparece cuando al menos un grupo contiene un servidor. Limita la tabla a **Todos los grupos**, un grupo que tiene un servidor visible, o **Sin agrupar** cuando algunos servidores visibles no tienen grupo. Los grupos vacíos se omiten. Cambiarlo solo cambia qué filas son visibles. Las ediciones que aún no ha guardado permanecen en su lugar, y guardar no elimina la configuración de las filas ocultas.

Utilice el campo **Filtrar por nombre de servidor** para encontrar copias de seguridad por Nombre del servidor o Alias.

Los administradores pueden abrir **Gestionar destinatarios del grupo** para editar las direcciones almacenadas en [Grupos de servidores](server-groups-settings.md#group-actions). Esas direcciones se añaden a los correos electrónicos de copia de seguridad y de tareas atrasada que cumplan los requisitos, sin añadir otra copia para las direcciones que ya reciben la alerta. Los destinatarios en esta Página permanecen en su lugar.

<br/>

## Configurar la configuración de notificación por copia de seguridad {/* #configure-per-backup-notification-settings */}

| Configuración                       | Descripción                                               | Valor predeterminado |
| :---------------------------- | :-------------------------------------------------------- | :------------ |
| **Eventos de notificación**       | Configurar cuándo enviar notificaciones para nuevos registros de copia de seguridad. | **Advertencias**    |
| **NTFY**                      | Habilitar o deshabilitar las Notificaciones NTFY para esta copia de seguridad.     | **Habilitado**     |
| **Correo electrónico**                     | Habilitar o deshabilitar las Notificaciones por correo electrónico para esta copia de seguridad.    | **Habilitado**    |

**Opciones de Eventos de notificación:**

- **all**: Enviar notificaciones para todos los eventos de copia de seguridad.
- **warnings**: Enviar notificaciones solo para advertencias y errores (predeterminado).
- **errors**: Enviar notificaciones solo para errores.
- **off**: Deshabilitar las notificaciones para nuevos registros de copia de seguridad para esta copia de seguridad.

<br/>

## Destinos adicionales {/* #additional-destinations */}

Los Destinos adicionales de notificación le permiten enviar notificaciones a Direcciones de correo electrónico específicas o temas de NTFY más allá de la configuración global. El Sistema utiliza un modelo de herencia jerárquica donde las copias de seguridad pueden heredar la configuración predeterminada de su Servidor, o anularla con valores específicos de la copia de seguridad.

La configuración de Destinos adicionales se indica mediante iconos contextuales junto a los nombres de Servidor y copia de seguridad:

- **Icono de servidor** <IconButton icon="lucide:settings-2" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} />: Aparece junto a los nombres de los servidores cuando se han configurado destinos adicionales predeterminados a nivel de servidor.

- **Icono de copia de seguridad** <IconButton icon="lucide:external-link" style={{border: 'none', padding: 0, color: '#60a5fa', background: 'transparent'}} /> (azul): Aparece junto a los nombres de las copias de seguridad cuando se han configurado destinos adicionales personalizados (que anulan los valores predeterminados del servidor).

- **Icono de copia de seguridad** <IconButton icon="lucide:external-link" style={{border: 'none', padding: 0, color: '#64748b', background: 'transparent'}} /> (gris): Aparece junto a los nombres de las copias de seguridad cuando la copia de seguridad hereda los destinos adicionales de los valores predeterminados del servidor.

Si no se muestra ningún icono, el servidor o la copia de seguridad no tienen destinos adicionales configurados.

![Destinos adicionales a nivel de servidor](../../assets/screen-settings-notifications-server.png)

### Destinos adicionales predeterminados para este servidor {/* #server-level-defaults */}

Puede configurar destinos adicionales predeterminados a nivel de servidor que todas las copias de seguridad en ese servidor heredarán automáticamente.

1. Vaya a [Configuración → Notificaciones de copia de seguridad](backup-notifications-settings.md).
2. La tabla está agrupada por servidor, con filas de encabezado de servidor distintas que muestran el Nombre del servidor, Alias y N.º de copias de seguridad.
   - **Nota**: Para los servidores con una sola copia de seguridad, se muestra una fila combinada en lugar de un encabezado de servidor independiente. Los valores predeterminados a nivel de servidor no se pueden configurar directamente desde las filas combinadas. Si necesita configurar los valores predeterminados del servidor para un servidor con una sola copia de seguridad, puede hacerlo añadiendo temporalmente otra copia de seguridad a ese servidor, o los Destinos adicionales de la copia de seguridad heredarán automáticamente cualquier valor predeterminado del servidor existente.
3. Haga clic en cualquier parte de una fila de servidor para expandir la sección **Destinos adicionales predeterminados para este servidor**.
4. Configure los siguientes ajustes predeterminados:
   - **Evento de notificación**: Elija qué eventos activan las notificaciones a los destinos adicionales (**Todos**, **Advertencias**, **Errores** o **Desactivado**).
   - **Correos electrónicos adicionales**: Introduzca una o varias direcciones de correo electrónico (separadas por comas) que recibirán notificaciones para todas las copias de seguridad en este servidor. Haga clic en el botón del icono <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para enviar un correo electrónico de prueba a las direcciones del campo.
   - **Tema NTFY adicional**: Introduzca un nombre de tema de NTFY personalizado donde se publicarán las notificaciones para todas las copias de seguridad en este servidor. Haga clic en el botón del icono <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para enviar una notificación de prueba al tema, o haga clic en el botón del icono <IconButton icon="lucide:qr-code" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para mostrar un código QR del tema y Configure su dispositivo para recibir notificaciones.

**Gestión de valores predeterminados del servidor:**

- **Sincronizar con todos**: borra todas las anulaciones de copia de seguridad, haciendo que todas las copias de seguridad hereden de los valores predeterminados del servidor.
- **Borrar todo**: borra todos los destinos adicionales tanto de los valores predeterminados del servidor como de todas las copias de seguridad, manteniendo la estructura de herencia.

### Configuración por copia de seguridad {/* #per-backup-configuration */}

Las copias de seguridad individuales heredan automáticamente los valores predeterminados del servidor, pero puede anularlos para tareas de copia de seguridad específicas.

1. Haga clic en cualquier parte de una fila de copia de seguridad para expandir su sección **Destinos adicionales**.
2. Configure los siguientes ajustes:
   - **Evento de notificación**: Elija qué eventos activan las notificaciones a los destinos adicionales (**Todos**, **Advertencias**, **Errores** o **Desactivado**).
   - **Correos electrónicos adicionales**: Introduzca una o varias direcciones de correo electrónico (separadas por comas) que recibirán notificaciones además del destinatario global. Haga clic en el botón del icono <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para enviar un correo electrónico de prueba a las direcciones del campo.
   - **Tema NTFY adicional**: Introduzca un nombre de tema de NTFY personalizado donde se publicarán las notificaciones además del tema predeterminado. Haga clic en el botón del icono <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para enviar una notificación de prueba al tema, o haga clic en el botón del icono <IconButton icon="lucide:qr-code" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para mostrar un código QR del tema y Configure su dispositivo para recibir notificaciones.

**Indicadores de herencia:**

- **Icono de enlace** <IconButton icon="lucide:link" style={{border: 'none', padding: 0, color: '#3b82f6', background: 'transparent'}} /> en azul: Indica que el valor se hereda de los valores predeterminados del servidor. Al hacer clic en el campo se creará una anulación para su edición.
- **Icono de enlace roto** <IconButton icon="lucide:link-2-off" style={{border: 'none', padding: 0, color: '#3b82f6', background: 'transparent'}} /> en azul: Indica que el valor ha sido anulado. Haga clic en el icono para volver a la herencia.

**Comportamiento de los destinos adicionales:**

- Las notificaciones se envían tanto a la configuración global como a los Destinos adicionales cuando están configurados.
- El ajuste de Evento de notificación para los Destinos adicionales es independiente del ajuste principal de Evento de notificación.
- Si los Destinos adicionales se establecen en **Desactivado**, no se enviarán notificaciones a esos destinos, pero las notificaciones principales seguirán funcionando según la configuración principal.
- Las alertas **atrasada** cuentan como una **Advertencia** para el filtro de Evento de notificación adicional: se envían cuando el evento es **Todos** o **Advertencias**, y no cuando es **Errores** o **Desactivado**. El mismo filtro se aplica a los temas de NTFY adicionales.
- Cuando una Copia de seguridad hereda de los valores predeterminados del servidor, cualquier cambio en los valores predeterminados del servidor se aplicará automáticamente a esa copia de seguridad (a menos que se haya anulado).
- Mientras [Resumen diario](daily-summary-settings.md) esté Habilitado, los destinos de Correo electrónico adicionales seguirán recibiendo los eventos coincidentes; solo se suprime el destinatario de Correo electrónico predeterminado.

<br/>

## Edición masiva {/* #bulk-edit */}

Puede editar la configuración de los destinos adicionales para varias Copias de seguridad a la vez utilizando la función de edición masiva. Esto es especialmente útil cuando necesita aplicar los mismos Destinos adicionales a muchas Tareas de copia de seguridad.

![Diálogo de edición masiva](../../assets/screen-settings-notifications-bulk.png)

1. Vaya a [Configuración → Notificaciones de copia de seguridad](backup-notifications-settings.md).
2. Utilice las casillas de verificación en la primera columna para seleccionar las Copias de seguridad o Servidores que desea editar.
   - Utilice la casilla de verificación en la fila de encabezado para seleccionar o deseleccionar todos las Copias de seguridad visibles.
   - Puede utilizar el filtro para reducir la lista antes de seleccionar.
3. Una vez seleccionadas las Copias de seguridad, aparecerá una barra de acción masiva que muestra el Número de Copias de seguridad seleccionadas.
4. Haga clic en **Edición masiva** para abrir el diálogo de edición.
5. Configurar los ajustes de los destinos adicionales:
   - **Evento de notificación**: Establezca el evento de notificación para todas las Copias de seguridad seleccionadas.
   - **Correos electrónicos adicionales**: Introduzca las Direcciones de correo electrónico (separadas por comas) para aplicar a todas las Copias de seguridad seleccionadas.
   - **Tema NTFY adicional**: Introduzca un Nombre de tema de NTFY para aplicar a todas las Copias de seguridad seleccionadas.
   - Los botones de Probar están disponibles en el diálogo de edición masiva para verificar las Direcciones de correo electrónico y los temas de NTFY antes de aplicarlos a varias Copias de seguridad.
6. Haga clic en **Guardar** para aplicar la configuración a todas las Copias de seguridad seleccionadas.

**Borrar masivo:**

Para eliminar toda la configuración de destinos adicionales de las Copias de seguridad seleccionadas:

1. Seleccione las Copias de seguridad que desea borrar.
2. Haga clic en **Borrar masivo** en la barra de acción masiva.
3. Confirme la Acción en el cuadro de diálogo.

Esto eliminará todas las Direcciones de correo electrónico adicionales, los temas de NTFY y el Evento de notificación para las Copias de seguridad seleccionadas. Después de borrar, las Copias de seguridad volverán a la configuración de Heredando de los valores predeterminados del servidor (si hay alguno configurado).

<br/>
