# Configuración de duplicati Server (obligatorio) {/* #duplicati-server-configuration-required */}

Para que esta aplicación funcione correctamente, cada uno de sus servidores duplicati debe configurarse para enviar informes HTTP de cada ejecución de copia de seguridad al servidor **duplistatus**.

Los administradores pueden aplicar esta configuración desde **duplistatus**: abra **Configuración → Servidores**, haga clic en [Configurar nuevo servidor](../user-guide/settings/server-settings.md#set-up-new-server), introduzca el Nombre de host, Puerto y Contraseña de duplicati, confirme la URL de **duplistatus** y deje **Recopilar registros de copia de seguridad ahora** en Activado si desea que el historial existente se importe inmediatamente. **duplistatus** se conecta a duplicati, escribe las opciones de informes para esa Versión de duplicati y registra el servidor. También puede seleccionar un servidor ya registrado para actualizar su configuración de informes.

Para configurar duplicati usted mismo, aplique esta configuración a cada uno de sus Servidores de duplicati:

1. **Configurar informes de resultados de la Copia de seguridad:** En la Página de Configuración de duplicati, seleccione **Configuración** y, en la sección **Opciones Predeterminada**, incluya las siguientes opciones.

![Configuración de duplicati](/img/duplicati-options.png)

Reemplace `my.local.server` con el Nombre de host o Dirección IP que el servidor duplicati utiliza para llegar a **duplistatus**. Consulte [Duplicati and duplistatus on the same host](#duplicati-and-duplistatus-on-the-same-host) si ambos se ejecutan en la misma máquina.

Consulte la documentación de [HTTP notifications](https://docs.duplicati.com/monitoring-and-notifications/sending-reports-via-email/sending-http-notifications) de duplicati para obtener la referencia de las opciones.

### Opciones recomendadas (duplicati 2.0.9.106 y versiones posteriores) {/* #recommended-options-duplicati-209106-and-later */}

`--send-http-json-urls` ya envía JSON, por lo que `--send-http-result-output-format=Json` no es necesario (y se ignora para estas URL).

| Opción avanzada              | Valor                                    |
    | ---------------------------- | ---------------------------------------- |
    | `send-http-json-urls`        | `http://my.local.server:9666/api/upload` (Añadir `?api_key=` cuando se requieran Claves API) |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |
    | `allow-paths-in-log-messages` | `true`                                  |

Alternativamente, puede hacer clic en **Editar** como texto y Copiar las líneas siguientes, reemplazando `my.local.server` con su Dirección del servidor real.

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

Cuando se requieren [Claves API](../user-guide/settings/api-keys-settings.md), añada la clave de Ámbito de Subir a la URL:

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
```

duplicati no puede establecer encabezados HTTP personalizados. El parámetro de consulta es la forma admitida de enviar la clave. Los registros de acceso del proxy inverso contendrán el secreto, por lo que debe restringir quién puede realizar la Lectura de esos registros.

`--send-http-max-log-lines=500` mantiene el informe JSON muy por debajo del límite de tamaño de Subir Predeterminada de 5 MB. `--send-http-max-log-lines=0` (ilimitado) puede exceder ese límite y devolver un error HTTP 413. Aumente el límite en Configuración → Claves API si necesita informes más grandes.

### Versiones de duplicati anteriores {/* #older-duplicati-versions */}

Si su servidor duplicati es anterior a la versión 2.0.9.106, utilice la opción de URL heredada y establezca el formato de resultado en JSON:

| Opción avanzada                  | Valor                                    |
    | -------------------------------- | ---------------------------------------- |
    | `send-http-url`                  | `http://my.local.server:9666/api/upload` |
    | `send-http-result-output-format` | `Json`                                   |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |

```bash
--send-http-url=http://my.local.server:9666/api/upload
--send-http-result-output-format=Json
--send-http-log-level=Information
--send-http-max-log-lines=500
```

### Líneas de registro y Versiones disponibles {/* #log-lines-and-available-versions */}

**Notas importantes sobre los Mensajes enviados por Duplicati:**

- Si omite `--send-http-log-level=Information`, no se enviarán mensajes de registro a **duplistatus**, solo estadísticas. Esto evitará que la **lista** de Versiones disponibles funcione.
- La opción Predeterminada de Duplicati es `--send-http-max-log-lines=100`. El valor recomendado es `500`. Duplicati conserva las **primeras** N líneas de registro. Las líneas utilizadas para la lista de Versiones disponibles (`Backups to consider`) suelen estar en esos primeros cientos de líneas; `100` suele ser insuficiente.
- `--send-http-max-log-lines=0` significa ilimitado. Úselo solo si la lista de versiones sigue faltando y **no** está enviando informes a [Duplicati Monitoring](https://www.duplicati-monitoring.com/). Los registros ilimitados pueden hacer que ese servicio devuelva un error HTTP 500 en tareas grandes.
- El **recuento** de Versiones disponibles sigue proviniendo de las estadísticas JSON (`BackupListCount`) incluso cuando falta la lista detallada de marcas de tiempo. Si el icono de la lista aparece en gris, aumente el límite (o use `0` cuando informe solo a **duplistatus**).
- En Duplicati 2.4.1.0 y versiones posteriores, configure `--allow-paths-in-log-messages=true`. Sin esto, Duplicati reemplaza las fechas de retención en `Backups to consider` con `-redacted-`, y la **lista** de Versiones disponibles permanece vacía. La opción también incluye rutas de archivos locales de Advertencias y Errores en el informe HTTP. Deje `--reduced-reporting` sin configurar, porque esa opción elimina el texto del mensaje. `--http-report-status-allow-paths-in-log-messages` se aplica solo al informador de estado en vivo y deja el JSON de resultado sin cambios. Consulte [Version list empty after Duplicati 2.4.1.0](../user-guide/troubleshooting.md#version-list-empty-after-duplicati-2410).

:::tip
Después de configurar el servidor **duplistatus**, utilice [Recopilar registros de copia de seguridad](../user-guide/collect-backup-logs.md) para recopilar los registros de copia de seguridad de todos sus servidores Duplicati.
:::

### Informar a duplistatus y Duplicati Monitoring {/* #reporting-to-duplistatus-and-duplicati-monitoring */}

Puede enviar informes desde el **mismo** servidor Duplicati a **duplistatus** y a [Duplicati Monitoring](https://www.duplicati-monitoring.com/) al mismo tiempo. **duplistatus** debe recibir JSON. Duplicati Monitoring espera informes codificados en formulario. No apunte `--send-http-form-urls` a `/api/upload`.

En ese servidor Duplicati, establezca las Opciones predeterminadas en:

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-form-urls=https://www.duplicati-monitoring.com/log/<your-endpoint>
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

Reemplace `<your-endpoint>` con la URL de su cuenta de Duplicati Monitoring.

- Prefiera estas opciones dedicadas. No mantenga también `--send-http-url` apuntando a los mismos destinos a menos que todavía necesite la opción heredada.
- `--send-http-log-level` y `--send-http-max-log-lines` se aplican a **cada** Destino HTTP. No puede enviar un registro completo a **duplistatus** y un informe corto a Duplicati Monitoring.
- Use `500`, no `0`. Si Duplicati Monitoring sigue devolviendo HTTP 500 en tareas grandes, reduzca aún más el límite (u omita `Information`) sabiendo que la **lista** de versiones podría faltar. Si la lista falta pero Monitoring funciona bien, aumente el límite. Alternativamente, informe solo a **duplistatus** para esas tareas.

:::caution
Si un Destino HTTP falla (interrupción o HTTP 500), es posible que Duplicati no envíe los informes restantes. Las URL de formulario se envían primero, luego las URL JSON. Por lo tanto, una interrupción o un error 500 de Duplicati Monitoring puede bloquear el informe JSON a **duplistatus**.
:::

[Recopilar registros de copia de seguridad](../user-guide/collect-backup-logs.md) no depende de los informes HTTP. Úselo para rellenar una ejecución que no se recibió.

### Duplicati y duplistatus en el mismo host {/* #duplicati-and-duplistatus-on-the-same-host */}

La URL de Subir debe ser accesible **desde el proceso de Duplicati**, no desde su navegador.

- **Duplicati en el host, duplistatus en Docker con el Puerto `9666` Publicado:** `http://127.0.0.1:9666/api/upload` (o la IP de LAN del host).
- **Ambos en Docker en una red compartida:** `http://duplistatus:9666/api/upload` (el servicio de Compose o el nombre del contenedor). `localhost` dentro del contenedor de Duplicati es ese contenedor, no **duplistatus**.
- **Proxy inverso HTTPS en el mismo host:** utilice la URL HTTPS pública como en [Security Configuration](security-configuration.md).

Recopilar registros de copia de seguridad es la dirección inversa: desde el contenedor **duplistatus**, `localhost:8200` no es Duplicati en el host. Utilice la IP del host, `host.docker.internal` (Docker Desktop o un host adicional que haya configurado) o el nombre del contenedor de Duplicati.

2. **Opcional - Permitir acceso remoto a la IU:** Si desea acceder a la interfaz web de duplicati directamente desde los enlaces del panel de **duplistatus**, Iniciar sesión en [Duplicati's UI](https://docs.duplicati.com/getting-started/set-up-a-backup-in-the-ui), seleccione **Configuración** y permita el acceso remoto, incluyendo una lista de nombres de host (o utilice `*`). Si omite esto, **duplistatus** seguirá recibiendo informes de Copia de seguridad, pero los enlaces directos a la IU de duplicati no funcionarán.

:::info
Si no habilita el acceso remoto en duplicati, los enlaces en **Duplistatus** para acceder a la __Duplicati UI__ no funcionarán.
:::

![Configuración de duplicati](/img/duplicati-settings.png)

:::caution
Solo habilite el acceso remoto si su Servidor de duplicati está protegido por una red segura
(por ejemplo, VPN, LAN privada o reglas de firewall). Exponer la interfaz de duplicati a la Internet pública
sin las medidas de seguridad adecuadas podría dar lugar a un acceso no autorizado.

Se recomienda utilizar Tailscale, Headscale, NetBird, ZeroTier, Nebula, Twingate, Pritunl, Cloudflare Access, Wireguard o soluciones similares para acceder de forma segura a sus Servidores desde fuera de su red local.
:::
