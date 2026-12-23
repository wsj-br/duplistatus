# Bienvenido a duplistatus {/* #welcome-to-duplistatus */}

**duplistatus** - Supervise múltiples servidores de [Duplicati](https://github.com/duplicati/duplicati) desde un único panel de control

## Características {/* #features */}

- **Configuración rápida**: Despliegue sencillo en contenedores, con imágenes disponibles en Docker Hub y GitHub.
- **Panel de control unificado**: Visualice el estado de la copia de seguridad, el historial, la versión de Duplicati y los detalles de todos los servidores en un solo lugar.
- **Grupos de servidores**: Coloque cada servidor en un grupo con nombre o déjelo sin agrupar. Filtre el panel de control, otorgue acceso a un grupo a una cuenta de usuario o a una nueva clave de API, y configure destinatarios independientes para las alertas de copia de seguridad de grupo y los resúmenes diarios.
- **Supervisión de copia de seguridad**: Comprobación y alertas automatizadas para las copias de seguridad programadas que estén atrasadas.
- **Visualización de datos y registros**: Gráficos y registros de los informes entrantes de duplicati, con recopilación bajo demanda de registros históricos.
- **Notificaciones y alertas**: Compatibilidad integrada con NTFY y correo electrónico SMTP para alertas de copia de seguridad, incluidas las notificaciones de copia de seguridad atrasada.
- **Gestión de usuarios**: Inicio de sesión con roles de Administración y Usuario, políticas de contraseña configurables, bloqueo de cuentas y administración de usuarios.
- **Configuración de seguridad**: Protección adicional opcional, Claves API para subidas de duplicati y widgets de Homepage (con límites de tamaño y tasa de subida), listas de permitidos de IP independientes para la Interfaz de administración y las API externas, protección contra suplantación y guía para proxy inverso HTTPS.
- **Registro de auditoría**: Revise los eventos registrados, como los inicios de sesión, los cambios de configuración y las entregas de notificaciones, con filtrado, exportación y retención configurable.
- **Visor de registros de la aplicación**: Interfaz exclusiva para la Administración para ver, buscar y exportar los registros de la aplicación directamente desde la interfaz web con capacidades de monitoreo en tiempo real.
- **Soporte multilingüe**: Interfaz y documentación disponibles en inglés, francés, alemán, español, portugués brasileño, hindi y chino simplificado.

## Instalación {/* #installation */}

La aplicación puede desplegarse utilizando Docker, Portainer Stacks o Podman.
Consulte los detalles en la [Guía de instalación](installation/installation.md).

- Si está actualizando desde una versión anterior, su base de datos será 
  [migrada](migration/version_upgrade.md) automáticamente al nuevo esquema durante el proceso de actualización.

- Cuando utilice Podman (ya sea como un contenedor independiente o dentro de un pod), y si requiere configuraciones de DNS personalizadas 
(como para Tailscale MagicDNS, redes corporativas u otras configuraciones de DNS personalizadas), puede especificar manualmente 
los servidores DNS y los dominios de búsqueda. Consulte la guía de instalación para obtener más detalles.

## Configuración de servidores Duplicati (obligatorio) {/* #duplicati-servers-configuration-required */}

Una vez que su servidor **duplistatus** esté en funcionamiento, los administradores pueden conectar cada servidor duplicati desde [Configurar nuevo servidor](user-guide/settings/server-settings.md). También puede configurar duplicati usted mismo, tal como se describe en la sección [Configuración de duplicati](installation/duplicati-server-configuration.md) de la Guía de instalación. Sin esta configuración, el panel no recibirá datos de Copia de seguridad de sus servidores duplicati.

## Guía de usuario {/* #user-guide */}

Consulte la [Guía de usuario](user-guide/overview.md) para obtener instrucciones detalladas sobre cómo configurar y utilizar **duplistatus**, incluyendo la configuración inicial, la configuración de funciones y la resolución de problemas.

## Capturas de pantalla {/* #screenshots */}

### Panel de control {/* #dashboard */}

![panel de control](assets/screen-main-dashboard-card-mode.png)

### Historial de copias de seguridad {/* #backup-history */}

![detalle-del-servidor](assets/screen-server-backup-list.png)

### Detalles de la copia de seguridad {/* #backup-details */}

![detalle de la copia de seguridad](assets/screen-backup-detail.png)

### Copias de seguridad atrasadas {/* #overdue-backups */}

![copias de seguridad atrasadas](assets/screen-overdue-backup-hover-card.png)

### Notificaciones de atrasada en su teléfono {/* #overdue-notifications-on-your-phone */}

![mensaje de atrasada de NTFY](/img/screen-overdue-notification.png)

## Referencia de la API {/* #api-reference */}

Consulte la [Documentación de los endpoints de la API](api-reference/overview.md) para obtener Detalles sobre los endpoints disponibles, formatos de solicitud/respuesta y ejemplos.

## Desarrollo {/* #development */}

Para obtener instrucciones sobre cómo descargar, modificar o ejecutar el código, consulte la [Configuración de desarrollo](development/setup.md).

Este proyecto se creó principalmente con la ayuda de IA. Para saber cómo, consulte [Cómo construyo esta aplicación usando herramientas de IA](development/how-i-build-with-ai).

## Créditos {/* #credits */}

- En primer lugar, gracias a Kenneth Skovhede por crear duplicati, esta increíble herramienta de Copia de seguridad. Gracias también a todos los colaboradores.

💙 Si encuentra útil [duplicati](https://www.duplicati.com), considere apoyar al desarrollador. Hay más Detalles disponibles en su sitio web o en la Página de GitHub.

- Idea/implementación de Claves API y listas de permitidos de IP por `henmohr` en el issue [#79](https://github.com/wsj-br/duplistatus/issues/79)
- Icono SVG de duplicati de https://dashboardicons.com/icons/duplicati
- Icono SVG de NTFY de https://dashboardicons.com/icons/ntfy
- Icono SVG de GitHub de https://github.com/logos

:::note
 Todos los nombres de productos, logotipos y marcas comerciales son propiedad de sus respectivos dueños. Los iconos y nombres se utilizan solo con fines de identificación y no implican respaldo.
:::

## Licencia {/* #license */}

El proyecto está bajo la [Licencia Apache 2.0](LICENSE.md).

**Copyright © 2026 Waldemar Scudeller Jr.**

<small>

> **Nota sobre las traducciones de la interfaz de usuario y la documentación:** Todos los idiomas de la interfaz y la documentación, excepto el inglés (Reino Unido), se tradujeron con IA utilizando [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/); la redacción puede ser imprecisa o contener Errores.

</small>
