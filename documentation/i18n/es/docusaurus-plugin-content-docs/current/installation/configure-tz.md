# Zona horaria {/* #timezone */}

La fecha y hora de la interfaz de usuario de la aplicación se mostrarán según la configuración del navegador. El registro sigue utilizando la variable de entorno `TZ`. Las notificaciones de Resumen diario utilizan la zona horaria IANA guardada en [Configuración → Resumen diario](../user-guide/settings/daily-summary-settings.md), no `TZ`. Otras marcas de tiempo de notificaciones que no sean del Resumen diario siguen utilizando `TZ`.

El valor Predeterminada es `TZ=Europe/London` si esta variable de entorno no está establecida.

:::note
La configuración de Idioma y configuración regional (formatos de Número y Fecha) para las notificaciones se puede configurar en [Configuración → Plantillas](../user-guide/settings/notification-templates.md).
:::

## Configuración de la zona horaria {/* #configuring-the-timezone */}

La fecha y hora de la interfaz de usuario de la aplicación se mostrarán según la configuración del navegador. El registro sigue utilizando la variable de entorno `TZ`. Las notificaciones de Resumen diario utilizan la zona horaria IANA guardada en [Configuración → Resumen diario](../user-guide/settings/daily-summary-settings.md), no `TZ`. Otras marcas de tiempo de notificaciones que no sean del Resumen diario siguen utilizando `TZ`.

El valor Predeterminada es `TZ=Europe/London` si esta variable de entorno no está establecida.

Por ejemplo, para cambiar la zona horaria a São Paulo, Añadir estas líneas al `compose.yml` en el directorio `duplistatus`:

```yaml
environment:
  - TZ=America/Sao_Paulo
```

o pase la variable de entorno en la línea de comandos (Docker o Podman):

```bash
  --env TZ=America/Sao_Paulo
```

### Uso de su configuración de Linux {/* #using-your-linux-configuration */}

Para obtener la configuración de su host Linux, puede ejecutar:

```bash
echo TZ=\"$(</etc/timezone)\"
```

### Lista de zonas horarias {/* #list-of-timezones */}

Puede encontrar una lista de zonas horarias aquí: [Wikipedia: List of tz database time zones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List)
