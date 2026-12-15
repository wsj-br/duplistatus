# Servidor {/* #server */}

Puede configurar un nombre alternativo (alias) para sus servidores, una nota para describir su función y las direcciones web de sus servidores duplicati aquí.

![configuración del servidor](../../assets/screen-settings-server.png)

| Configuración                         | Descripción                                                                                                                                                                                  |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Nombre del servidor**                 | Nombre del servidor configurado en el servidor duplicati. Aparecerá un <IIcon2 icon="lucide:key-round" color="#42A5F5"/> si se ha establecido una contraseña para el servidor. El nombre sigue al `--machine-name` informado en los registros de copia de seguridad y se actualiza cuando cambia en duplicati; [Recopilar registros de copia de seguridad](../collect-backup-logs.md#how-the-collection-process-works) no cambia el nombre de un servidor existente. Cuando dos servidores informan el mismo nombre, el posterior se almacena con un sufijo numérico (por ejemplo, `oc-micro (2)`). Use el **Alias** para cambiar cómo se muestra el servidor. |
| **Alias**                       | Un apodo o nombre legible por humanos de su servidor. Al pasar el cursor sobre un alias, se mostrará su nombre; en algunos casos, para mayor claridad, se mostrará el alias y el nombre entre paréntesis. |
| **Nota**                        | Texto libre para describir la funcionalidad del servidor, el lugar de instalación o cualquier otra información. Cuando se configura, se mostrará junto al nombre o alias del servidor.                 |
| **Versión**                     | La versión de duplicati del registro de copia de seguridad más reciente, con el mismo color y información sobre herramientas que el [panel](../dashboard.md#duplicati-server-version). El texto atenuado es actual o no disponible; el amarillo de advertencia indica que está desactualizado. |
| **Dirección de la interfaz web (URL)** | Configure la URL para acceder a la interfaz de usuario del servidor duplicati. Se admiten tanto URLs `HTTP` como `HTTPS`.                                                                                           |
| **Estado**                      | Muestra los resultados de la prueba o de la recopilación de registros de copia de seguridad                                                                                                               |
| **Acciones**                     | Puede probar, abrir la interfaz de duplicati, recopilar registros y establecer una contraseña; consulte a continuación para obtener más detalles.                                                                                         |

<br/>
:::note
Si la Dirección de la interfaz web (URL) no está configurada, el botón <SvgIcon svgFilename="duplicati_logo.svg" /> 
estará deshabilitado en todas las páginas y el servidor no se mostrará en la lista de <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/> de [Configuración de duplicati](../duplicati-configuration.md).
:::

<br/>

## Grupos de servidores {/* #server-groups */}

Cuando al menos un grupo contiene un servidor, la lista utiliza los mismos grupos plegables que la Supervisión de copia de seguridad. **Gestionar grupos de servidores** se encuentra junto a **Guardar cambios** y abre [Grupos de servidores](server-groups-settings.md). Hasta que un grupo contiene un servidor, la página permanece como una lista simple.

Los servidores recién descubiertos comienzan sin agrupar. El panel puede filtrar por estos grupos. Consulte [Filtrado de servidores](../dashboard.md#server-filtering).

## Acciones disponibles para cada servidor {/* #available-actions-for-each-server */}

| Botón                                                                                                      | Descripción                                                             |
|:------------------------------------------------------------------------------------------------------------|:------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="Probar"/>                                                               | Probar la conexión al servidor duplicati.                            |
| <SvgButton svgFilename="duplicati_logo.svg" />                                                              | Abrir la interfaz web del servidor duplicati en una nueva pestaña del navegador.         |
| <IconButton icon="lucide:download" />                                                                       | Recopilar registros de copia de seguridad del servidor duplicati.                          |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; o <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Cambiar o establecer una contraseña para que el servidor duplicati recopile copias de seguridad. |

<br/>

:::info[IMPORTANTE]

Para proteger su seguridad, solo puede realizar las siguientes Acciones:
- Establecer una Contraseña para el Servidor
- Eliminar (borrar) la Contraseña por completo
 
La Contraseña se almacena cifrada en la base de datos y nunca se muestra en la interfaz de usuario.
:::

<br/>

## Acciones disponibles para Todos los servidores {/* #available-actions-for-all-servers */}

| Botón                                                     | Descripción                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Guardar cambios" />                        | Guardar los cambios realizados en la Configuración del Servidor.   |
| <IconButton icon="lucide:fast-forward" label="Probar todos"/>  | Probar la conexión a todos los servidores duplicati.   |
| <IconButton icon="lucide:import" label="Recopilar todo (#)"/> | Recopilar registros de copia de seguridad de todos los servidores duplicati. |

<br/>
