# Resumen {/* #overview */}

Bienvenido a la guía de usuario de duplistatus. Este documento exhaustivo proporciona instrucciones detalladas para utilizar duplistatus para supervisar y gestionar sus operaciones de copia de seguridad de duplicati en múltiples servidores.

## ¿Qué es duplistatus? {/* #what-is-duplistatus */}

duplistatus es un potente panel de control de supervisión diseñado específicamente para sistemas de copia de seguridad de duplicati. Proporciona:

- Supervisión centralizada de múltiples servidores duplicati desde una única interfaz
- Seguimiento del estado en tiempo real de todas las operaciones de copia de seguridad
- Detección automatizada de copias de seguridad atrasadas con alertas configurables
- Métricas completas y visualización del rendimiento de las copias de seguridad
- Sistema de notificación flexible mediante NTFY y correo electrónico
- [Grupos de servidores](settings/server-groups-settings.md) para el panel de control, acceso de usuario, correo electrónico de grupo y un Resumen diario independiente
- Funciones opcionales de [configuración de seguridad](../installation/security-configuration.md)
- Soporte multilingüe (inglés, francés, alemán, español, portugués brasileño, hindi y chino simplificado).

## Instalación {/* #installation */}

Para conocer los requisitos previos y las instrucciones detalladas de instalación, consulte la [Guía de instalación](../installation/installation.md).

## Acceso al panel de control {/* #accessing-the-dashboard */}

Tras una instalación correcta, acceda a la interfaz web de duplistatus siguiendo estos pasos:

1. Abra su navegador web preferido
2. Navegue a `http://your-server-ip:9666`
   - Sustituya `your-server-ip` por la dirección IP o el Nombre de host real de su servidor duplistatus
   - El Puerto predeterminado es `9666`
3. Se le presentará una página de inicio de sesión.

Utilice estas credenciales para el primer uso (o después de una actualización desde versiones anteriores a la 0.9.x):
    - Nombre de usuario: `admin`
    - Contraseña: `Duplistatus09`

Seleccione el Idioma de la interfaz de usuario en la esquina superior derecha <IconButton icon="lucide:languages" label="Idioma" />, o en <IconButton icon="lucide:user" label="Nombre de usuario" /> después de iniciar sesión (véase más abajo).

Un inicio de sesión correcto comienza una sesión que caduca después de 90 días. Reiniciar una instancia de producción o restaurar su base de datos borra las sesiones, por lo que deberá iniciar sesión de nuevo. **Recordarme** solo almacena el nombre de usuario en el navegador.

4. Después de iniciar sesión, el panel de control principal se mostrará automáticamente (sin datos en el primer uso)

## Resumen de la interfaz de usuario {/* #user-interface-overview */}

duplistatus proporciona un panel de control intuitivo para supervisar las operaciones de copia de seguridad de duplicati en toda su infraestructura.

![Resumen del panel de control](../assets/screen-main-dashboard-card-mode.png)

La interfaz de usuario está organizada en varias secciones clave para proporcionar una experiencia de supervisión clara y completa:

1. [Barra de herramientas de la aplicación](#application-toolbar): Acceso rápido a funciones y configuraciones esenciales
2. [Resumen del panel de control](dashboard.md#dashboard-summary): Estadísticas generales para todos los servidores supervisados
3. Resumen de Servidores: [Diseño de tarjetas](dashboard.md#cards-layout) o [diseño de tabla](dashboard.md#table-layout) que muestra el estado más reciente de todas las copias de seguridad, incluida la [Versión del servidor duplicati](dashboard.md#duplicati-server-version) del último registro de copia de seguridad recibido
4. [Detalles de atraso](dashboard.md#overdue-details): Advertencias visuales para copias de seguridad atrasadas con información detallada al pasar el ratón
5. [Versiones de copia de seguridad disponibles](dashboard.md#available-backup-versions): Haga clic en el icono azul para ver las versiones de copia de seguridad disponibles en el destino
6. [Métricas de copia de seguridad](backup-metrics.md): Gráficos interactivos que muestran el rendimiento de la copia de seguridad a lo largo del tiempo
7. [Detalles del servidor](server-details.md): Lista completa de copias de seguridad registradas para servidores específicos, incluidas estadísticas detalladas
8. [Detalles de la copia de seguridad](server-details.md#backup-details): Información detallada para copias de seguridad individuales, incluidos registros de ejecución, Advertencias y Errores

## Barra de herramientas de la aplicación {/* #application-toolbar */}

La barra de herramientas de la aplicación proporciona un acceso cómodo a las funciones y ajustes clave, organizados para un flujo de trabajo eficiente.

![Barra de herramientas de la aplicación](../assets/duplistatus_toolbar.svg)

<table>
  <thead>
    <tr>
      <th style={{whiteSpace: 'nowrap'}}>Botón</th>
      <th>Descripción</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton label="Todos los servidores visibles" /></td>
      <td>Filtrar servidores por grupo de servidores. Consulte [Grupos de servidores](settings/server-groups-settings.md). <br/> _No visible si no hay grupos de servidores configurados o si todos los grupos están vacíos._</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:search" /> &nbsp; Filtrar</td>
      <td>Buscar y filtrar servidores por ID, URL o nombre del trabajo de copia de seguridad.</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:rotate-ccw" /> &nbsp; Actualizar pantalla</td>
      <td>Ejecutar una actualización manual inmediata de todos los datos en pantalla</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton label="Actualización automática" /></td>
      <td>Habilitar o deshabilitar la funcionalidad de actualización automática. Configurar en [Configuración de pantalla](settings/display-settings.md) <br/> _Clic derecho_ para abrir la página de Configuración de pantalla</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="ntfy.svg" /> &nbsp; Abrir NTFY</td>
      <td>Abrir el servidor NTFY configurado para su tema de notificaciones. <br/> _Clic derecho_ para mostrar un código QR con el que configurar su dispositivo para recibir notificaciones de duplistatus.</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> &nbsp; [Configuración de duplicati](duplicati-configuration.md)</td>
      <td>Abrir la interfaz web del servidor de Duplicati seleccionado <br/> _Clic derecho_ para abrir la interfaz de usuario heredada de Duplicati (`/ngax`) en una nueva pestaña</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:download" href="collect-backup-logs" /> &nbsp; [Recopilar registros](collect-backup-logs.md)</td>
      <td>Conectarse a los servidores de Duplicati y recuperar los registros de copia de seguridad <br/> _Clic derecho_ para recopilar registros de todos los servidores configurados</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:siren" tone="alert" href="delivery-failures" /> &nbsp; [Errores de entrega](delivery-failures.md)</td>
      <td>Se muestra a los administradores cuando falla la entrega por correo electrónico o ntfy. Si no hay errores registrados, el botón se oculta. Consulte [Errores de entrega](delivery-failures.md).</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:settings" href="settings/backup-notifications-settings" /> &nbsp; [Configuración](settings/backup-notifications-settings.md)</td>
      <td>Configurar notificaciones, supervisión, servidor SMTP y plantillas de notificación</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:user" label="nombre de usuario" /></td>
      <td>Mostrar el usuario conectado, tipo de usuario (**Administración**, **Usuario**), haga clic para ver el menú de usuario (incluye selección de idioma). Consulte más en [Gestión de usuarios](settings/user-management-settings.md)</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:book-open-text" href="overview" /> &nbsp; Guía del usuario</td>
      <td>Abrir la [Guía del usuario](overview.md) en la sección relevante para la página que está viendo actualmente. La información sobre herramientas muestra "Ayuda para [Nombre de página]" para indicar qué documentación se abrirá.</td>
    </tr>
  </tbody>
</table>

### Menú de usuario {/* #user-menu */}

Al hacer clic en el botón de Usuario se abre un menú desplegable con opciones específicas para el usuario. Las opciones del menú varían según si ha iniciado sesión como administrador o como usuario normal. Ambos roles pueden cambiar el idioma de la interfaz a través del submenú **Idioma**. El idioma seleccionado se queda Guardado en la cuenta con la que se inició sesión (no como una configuración de todo el Sistema), por lo que diferentes cuentas pueden mantener idiomas distintos y la elección sigue al usuario a otro navegador. Idiomas admitidos: inglés, francés, alemán, español, portugués brasileño, hindi y chino simplificado.

<table>
  <tr>
    <th>Administración</th>
    <th>Usuario normal</th>
  </tr>
  <tr>
    <td style={{verticalAlign: 'top'}}>![Menú de usuario - Administración](../assets/screen-user-menu-admin.png)</td>
    <td style={{verticalAlign: 'top'}}>![Menú de usuario - Usuario](../assets/screen-user-menu-user.png)</td>
  </tr>
</table>

## Configuración esencial {/* #essential-configuration */}

1. Configure sus [servidores duplicati](../installation/duplicati-server-configuration.md) para enviar mensajes de registro de copia de seguridad a duplistatus (obligatorio). Los administradores pueden hacerlo desde [Configuración → Servidores](settings/server-settings.md) con [**Configurar nuevo servidor**](settings/server-settings.md#set-up-new-server).
2. Recopilar registros de copia de seguridad iniciales: **Configurar nuevo servidor** puede recopilarlos de inmediato. También puede usar [Recopilar registros de copia de seguridad](collect-backup-logs.md) para rellenar la base de datos con datos históricos de copia de seguridad de todos sus servidores duplicati. Esto también actualiza automáticamente los intervalos de Supervisión de copia de seguridad según la configuración de cada servidor.
3. Configurar ajustes del servidor: configure alias y notas del servidor en [Configuración → Servidor](settings/server-settings.md) para que su panel sea más informativo.
4. Configurar ajustes de NTFY: configure las Notificaciones a través de NTFY en [Configuración → NTFY](settings/ntfy-settings.md).
5. Configurar la configuración de correo electrónico: configure las notificaciones por correo electrónico en [Configuración → Correo electrónico](settings/email-settings.md).
6. Configurar notificaciones de copia de seguridad: configure las notificaciones por copia de seguridad o por servidor en [Configuración → Notificaciones de copia de seguridad](settings/backup-notifications-settings.md).
7. Opcionalmente, restrinja el acceso: cree [Claves API](settings/api-keys-settings.md) y/o [listas de permitidos de IP](settings/ip-allowlist-settings.md) si desea proteger `/api/upload` y la interfaz de administración. Ambas están en Desactivado de forma Predeterminada.

<br/>

:::info[IMPORTANTE]
Recuerde configurar los servidores duplicati para enviar los registros de copia de seguridad a duplistatus, tal como se describe en la sección [Configuración de duplicati](../installation/duplicati-server-configuration.md).
:::

<br/>

:::note
 Todos los nombres de productos, logotipos y marcas comerciales son propiedad de sus respectivos dueños. Los iconos y nombres se utilizan solo con fines de identificación y no implican respaldo.
:::

<small>

> **Nota sobre las traducciones de la interfaz de usuario y la documentación:** Todos los idiomas de la interfaz y la documentación, excepto el inglés (Reino Unido), se tradujeron con IA utilizando [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/); la redacción puede ser imprecisa o contener Errores.

</small>
