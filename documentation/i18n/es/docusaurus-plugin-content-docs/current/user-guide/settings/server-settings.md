# Servidor {/* #server */}

Utilice esta página para asignar un alias a cada servidor, añadir una nota que lo describa y configurar la dirección web de su interfaz de Duplicati.

Los administradores también pueden hacer clic en [**Configurar nuevo servidor**](#set-up-new-server), junto a **Gestionar grupos de servidores**, para conectarse a un servidor duplicati, aplicar la configuración de informes HTTP y, opcionalmente, recopilar sus registros de copia de seguridad existentes.

![configuración del servidor](../../assets/screen-settings-server.png)

| Configuración | Descripción |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Nombre del servidor** | El nombre del servidor configurado en duplicati. Un icono <IIcon2 icon="lucide:key-round" color="#42A5F5"/> aparece cuando se establece una contraseña para el servidor. El nombre proviene del `--machine-name` notificado en los registros de copia de seguridad y se actualiza siempre que cambia en duplicati; [recopilar registros de copia de seguridad](../collect-backup-logs.md#how-the-collection-process-works) no cambia el nombre de un servidor existente. Si dos servidores notifican el mismo nombre, el último se almacena con un sufijo numérico (por ejemplo, `oc-micro (2)`). Para cambiar cómo se muestra un servidor, establezca un **Alias**. |
| **Alias**                       | Un nombre descriptivo y fácil de leer para el servidor. Al pasar el cursor sobre un alias, se muestra el nombre del servidor. Cuando ayuda a evitar confusiones, ambos se muestran como **Alias (Nombre del servidor)**.                     |
| **Descripción** | Texto libre que describe el servidor, como su propósito o ubicación. Cuando se establece, se muestra junto al nombre del servidor o alias. |
| **Versión**                     | La versión de duplicati del registro de la última Copia de seguridad, con el mismo color y información sobre herramientas que en el [panel](../dashboard.md#duplicati-server-version). El texto atenuado significa que la versión es Actual o Desconocido; el amarillo significa que está desactualizada. |
| **Dirección de la interfaz web (URL)** | La URL del servidor duplicati de la interfaz web. Se admiten tanto URLs `HTTP` como `HTTPS`. |
| **Estado** | El resultado de la última prueba de conexión o recopilación de registros de copia de seguridad. |
| **Acciones**                     | Probar la conexión, abrir la interfaz de duplicati, recopilar registros de copia de seguridad o establecer una contraseña. Consulte [Available Actions for each server](#available-actions-for-each-server).                       |

<br/>

:::note
Si la Dirección de la interfaz web (URL) no está establecida, el botón <SvgIcon svgFilename="duplicati_logo.svg" /> está Deshabilitado en cada Página, y el servidor no aparece en [Configuración de duplicati](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/>.
:::

<br/>

## Configurar nuevo servidor {/* #set-up-new-server */}

Los administradores pueden conectar **duplistatus** a un servidor Duplicati directamente desde esta página. Haga clic en **Configurar nuevo servidor** junto a **Gestionar grupos de servidores**. El botón también se muestra cuando aún no hay servidores registrados, y el panel vacío enlaza aquí. Puede usar el mismo cuadro de diálogo para actualizar la configuración de informes de un servidor que ya está registrado.

![Configurar nuevo servidor](../../assets/screen-setup-server-modal.png)

1. En **Seleccionar servidor**, mantenga **+ Nuevo servidor** o elija un servidor registrado para actualizar su configuración de informes.
2. Introduzca el **Nombre de host** (nombre o Dirección IP) y el **Puerto** de duplicati (Predeterminada `8200`).
3. Introduzca la **Contraseña** de duplicati. Para un servidor registrado que ya tenga una contraseña almacenada, deje este campo vacío a menos que la contraseña haya cambiado.
4. Comprobar la **URL de duplistatus**. De forma Predeterminada, apunta a la dirección `/api/upload` de este servidor **duplistatus**, y duplicati debe poder acceder a ella. Si se requieren [API keys](api-keys-settings.md), añada `?api_key=` seguido de una clave con Ámbito de Subir.
5. Opcionalmente, cambie el **Máximo de líneas de registro** (Predeterminada `500`). Introduzca `0` para no establecer ningún límite.
6. Mantenga **Recopilar registros de copia de seguridad ahora** Activado para importar el Historial de copias de seguridad existente de inmediato.
7. Haga clic en **Configurar servidor**.

**duplistatus** se conecta entonces a duplicati, escribe las opciones de informes HTTP que coinciden con su versión de duplicati y registra el servidor. Establece `--send-http-log-level=Information` y `--allow-paths-in-log-messages=True`, y configura los informes JSON con `--send-http-json-urls` o `--send-http-url`. Si prefiere aplicar estas opciones usted mismo, consulte [Duplicati Server Configuration](../../installation/duplicati-server-configuration.md).

En duplicati 2.4 y versiones posteriores, es posible que una instalación nueva aún no tenga un `machine-id`. En ese caso, **Configurar nuevo servidor** registra el servidor con el nombre de equipo notificado y reemplaza este ID temporal cuando llega el primer informe de Copia de seguridad. Consulte [Recopilar registros de copia de seguridad](../collect-backup-logs.md#troubleshooting-collection-issues).

## Grupos de servidores {/* #server-groups */}

Una vez que al menos un grupo contenga un servidor, la lista se muestra en los mismos grupos desplegables que en la Supervisión de copia de seguridad. Hasta entonces, es una lista sencilla. **Gestionar grupos de servidores**, junto a **Recopilar todo**, abre [Grupos de servidores](server-groups-settings.md).

Los nuevos servidores comienzan sin agrupar, a menos que su primer informe llegue a través de una [clave de subida con ámbito de grupo](api-keys-settings.md); en ese caso, se añaden directamente a dicho grupo. Si un servidor se registra primero mediante **Recopilar registros de copia de seguridad**, asígnelo al grupo antes de utilizar la clave de subida de ese grupo. También puede [filtrar el panel de control por grupo](../dashboard.md#server-filtering).

## Acciones disponibles para cada servidor {/* #available-actions-for-each-server */}

| Botón                                                                                                      | Descripción                                                                                         |
|:------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="Probar"/>                                                               | Probar la conexión al servidor duplicati.                                                        |
| <SvgButton svgFilename="duplicati_logo.svg" />                                                              | Abrir la interfaz web del servidor duplicati en una nueva pestaña del navegador.         |
| <IconButton icon="lucide:download" />                                                                       | Recopilar registros de copia de seguridad del servidor duplicati.                          |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; o <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Establecer o cambiar la contraseña utilizada para recopilar registros de copia de seguridad. El icono de llave se muestra cuando se establece una contraseña. |

<br/>

:::info[IMPORTANTE]

Por seguridad, solo puede:
- Establecer una Nueva contraseña para el servidor
- Eliminar (borrar) la contraseña existente

La contraseña se almacena cifrada en la base de datos y nunca se muestra en la interfaz de usuario.
:::

<br/>

## Acciones disponibles para Todos los servidores {/* #available-actions-for-all-servers */}

| Botón                                                     | Descripción                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Guardar cambios" />                        | Guardar los cambios en la configuración del servidor.       |
| <IconButton icon="lucide:fast-forward" label="Probar todos"/>  | Probar la conexión a todos los servidores duplicati.   |
| <IconButton icon="lucide:import" label="Recopilar todo (#)"/> | Recopilar registros de copia de seguridad de todos los servidores duplicati. El Número muestra cuántos servidores se recopilarán. |
| <IconButton icon="lucide:server-plus" label="Configurar nuevo servidor"/> | Conectarse a un servidor duplicati, aplicar la configuración de informes HTTP y, opcionalmente, recopilar registros de copia de seguridad. Disponible solo para administradores. Consulte [Set up new server](#set-up-new-server). |
| <IconButton icon="lucide:folder-tree" label="Gestionar grupos de servidores"/> | Abrir [Server Groups](server-groups-settings.md). Disponible solo para administradores. |

<br/>
