# Resumen {/* #overview */}

La página de Configuración ofrece una interfaz unificada para configurar todos los aspectos de **duplistatus**. Puede acceder a ella haciendo clic en el botón <IconButton icon="lucide:settings" /> **Configuración** en la [Barra de herramientas de la aplicación](../overview.md#application-toolbar). Nota: los usuarios normales verán un menú simplificado con menos opciones en comparación con los administradores.

## Vista de administrador {/* #administrator-view */}

Los administradores ven toda la configuración disponible.

<table>
  <tr>
    <td>
      ![Settings Sidebar - Admin View](../../assets/screen-settings-left-panel-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Notificaciones</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Notificaciones de copia de seguridad</a>: Configurar los ajustes de notificación por copia de seguridad</li>
            <li><a href="backup-monitoring-settings.md">Supervisión de copia de seguridad</a>: Configurar la detección y las alertas de copias de seguridad atrasadas</li>
            <li><a href="daily-summary-settings.md">Resumen diario</a>: Instantánea diaria opcional que sustituye a los correos electrónicos enviados al destinatario predeterminado (los destinos adicionales continúan)</li>
            <li><a href="notification-templates.md">Plantillas</a>: Personalizar las plantillas de mensajes de notificación</li>
          </ul>
        </li><br/>
        <li>
          <strong>Integraciones</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: Configurar el servicio de notificaciones push NTFY</li>
            <li><a href="email-settings.md">Correo electrónico</a>: Configurar las notificaciones por correo electrónico SMTP</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">Sistema</strong>
          <ul>
            <li><a href="server-settings.md">Servidores</a>: Gestionar las configuraciones del servidor duplicati</li>
            <li><a href="server-groups-settings.md">Grupos de servidores</a>: Mover servidores entre grupos y establecer los destinatarios de correos de copia de seguridad del grupo (solo administración)</li>
            <li><a href="display-settings.md">Configuración de pantalla</a>: Configurar el tema, el intervalo de tiempo del gráfico, el estilo de gráfico, el formato regional, el intervalo de actualización automática, el orden de clasificación de tarjetas, el orden de tarjetas por grupo, el nombre del grupo del panel y el inicio de semana</li>
            <li><a href="duplicati-versions.md">Versiones de duplicati</a>: Ver las versiones de lanzamiento de duplicati almacenadas en caché y configurar el programa de comprobación de versiones</li>
            <li><a href="database-maintenance.md">Mantenimiento de base de datos</a>: Realizar la limpieza de la base de datos (solo administración)</li>
            <li><a href="api-keys-settings.md">Claves API</a>: Gestionar claves con ámbito y protección de API externa (solo administración)</li>
            <li><a href="ip-allowlist-settings.md">Lista blanca de IP</a>: Restringir la interfaz de administración y las API externas (solo administración)</li>
            <li><a href="user-management-settings.md">Usuarios</a>: Gestionar cuentas de usuario (solo administración)</li>
            <li><a href="audit-logs-viewer.md">Registro de auditoría</a>: Ver los registros de auditoría del sistema</li>
            <li><a href="audit-logs-retention.md">Retención del registro de auditoría</a>: Configurar la retención del registro de auditoría (solo administración)</li>
            <li><a href="application-logs-settings.md">Registros de la aplicación</a>: Ver y exportar los registros de la aplicación (solo administración)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Vista de no administrador {/* #non-administrator-view */}

Los usuarios normales ven un conjunto limitado de ajustes. Los nombres de los servidores y los datos de copia de seguridad en esas páginas siguen la concesión de servidor desde [Usuarios](user-management-settings.md#server-visibility).

<table>
  <tr>
    <td>
      ![Barra lateral de configuración - Vista sin Administración](../../assets/screen-settings-left-panel-non-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Notificaciones</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Notificaciones de copia de seguridad</a>: Ver la configuración de notificaciones por copia de seguridad (solo lectura)</li>
            <li><a href="backup-monitoring-settings.md">Supervisión de copia de seguridad</a>: Ver la configuración de copia de seguridad atrasada (solo lectura)</li>
            <li><a href="daily-summary-settings.md">Resumen diario</a>: Ver la configuración del resumen diario (solo lectura)</li>
            <li><a href="notification-templates.md">Plantillas</a>: Ver las plantillas de notificación (solo lectura)</li>
          </ul>
        </li><br/>
        <li>
          <strong>Integraciones</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: Ver la configuración de NTFY (solo lectura)</li>
            <li><a href="email-settings.md">Correo electrónico</a>: Ver la configuración de correo electrónico (solo lectura)</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">Sistema</strong>
          <ul>
            <li><a href="server-settings.md">Servidores</a>: Ver las configuraciones del servidor (solo lectura)</li>
            <li><a href="display-settings.md">Pantalla</a>: Configurar el tema, el intervalo de tiempo del gráfico, el estilo de gráfico, el formato regional, el intervalo de actualización automática, el orden de clasificación de tarjetas y el inicio de semana</li>
            <li><a href="duplicati-versions.md">Versiones de duplicati</a>: Ver las versiones de lanzamiento de duplicati almacenadas en caché (los cambios de programación son solo para Administración)</li>
            <li><a href="audit-logs-viewer.md">Registro de auditoría</a>: Ver los registros de auditoría del sistema (solo lectura)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Iconos de estado {/* #status-icons */}

La barra lateral muestra iconos de estado junto a la configuración de las integraciones de **NTFY** y **Correo electrónico**:
- <IIcon2 icon="lucide:message-square" color="green"/> <IIcon2 icon="lucide:mail" color="green"/> **Icono verde**: Su configuración es válida y está configurada correctamente
- <IIcon2 icon="lucide:message-square" color="yellow"/> <IIcon2 icon="lucide:mail" color="yellow"/> **Icono amarillo**: Su configuración no es válida o está no configurado

Cuando la configuración no es válida, las casillas de verificación correspondientes en la pestaña [Notificaciones de copia de seguridad](backup-notifications-settings.md) aparecerán en gris y estarán Deshabilitado. Para obtener más Detalles, consulte las páginas de [Configuración de NTFY](ntfy-settings.md) y [Configuración de correo electrónico](email-settings.md).

<br/>

:::important
Un icono verde no significa necesariamente que las notificaciones funcionen correctamente. Utilice siempre las funciones de Probar disponibles para confirmar que sus notificaciones funcionan antes de depender de ellas. 
:::

<br/>
