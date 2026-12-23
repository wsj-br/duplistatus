# NTFY {/* #ntfy */}

[NTFY](https://github.com/binwiederhier/ntfy) es un servicio de notificaciones sencillo que puede enviar notificaciones push a su teléfono o escritorio. Esta sección le permite configurar la conexión y la autenticación de su servidor de notificaciones.

![Configuración de NTFY](../../assets/screen-settings-ntfy.png)

| Configuración               | Descripción                                                                                                                                   |
|:----------------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| **URL de NTFY**          | La URL de su servidor NTFY (por defecto es el `https://ntfy.sh/` público).                                                                      |
| **Tema de NTFY**        | Un identificador único para sus notificaciones. El sistema generará automáticamente un tema aleatorio si se deja vacío, o puede especificar el suyo propio. El enlace "ver este tema" abre dicho tema en la URL de NTFY anterior. |
| **Token de acceso de NTFY** | Un token de acceso opcional para servidores NTFY autenticados. Deje este campo en blanco si su servidor no requiere autenticación.               |

<br/>

Un icono <IIcon2 icon="lucide:message-square" color="green"/> verde junto a **NTFY** en la barra lateral significa que su configuración es válida. Si el icono es <IIcon2 icon="lucide:message-square" color="yellow"/> amarillo, su configuración no es válida.
Cuándo la configuración no es válida, las casillas de verificación de NTFY en la pestaña [**Notificaciones de copia de seguridad**](backup-notifications-settings.md) también aparecerán atenuadas.

## Acciones disponibles {/* #available-actions */}

| Botón                                                                | Descripción                                                                                                  |
|:----------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------|
| <IconButton label="Guardar configuración" />                                  | Guardar cualquier cambio realizado en la configuración de NTFY.                                                                  |
| <IconButton icon="lucide:send-horizontal" label="Enviar mensaje de prueba"/> | Enviar un mensaje de prueba a su servidor NTFY para comprobar su configuración.                                         |
| <IconButton icon="lucide:qr-code" label="Configurar su dispositivo"/>          | Mostrar un código QR que le permite configurar rápidamente su dispositivo móvil o escritorio para las notificaciones de NTFY. |

Si una entrega de NTFY falla posteriormente, los administradores verán una sirena roja en la barra de herramientas. Consulte [Errores de entrega](../delivery-failures.md).

## Configurar su dispositivo {/* #device-configuration */}

Debe instalar la aplicación NTFY en su dispositivo antes de configurarlo ([consulte aquí](https://ntfy.sh/)). Al hacer clic en el botón <IconButton icon="lucide:qr-code" label="Configurar su dispositivo"/>, o al hacer clic con el botón derecho en el icono <SvgButton svgFilename="ntfy.svg" /> de la barra de herramientas de la aplicación, se mostrará un código QR. Escanear este código QR configurará automáticamente su dispositivo con el tema de NTFY correcto para las notificaciones.

<br/>

<br/>

:::caution
Si utiliza el servidor público **ntfy.sh** sin un token de acceso, cualquier persona que conozca el nombre de su tema podrá ver sus
notificaciones. 
 
Para proporcionar un grado de privacidad, se genera un tema aleatorio de 12 caracteres, que ofrece más de
3 sextillones (3.000.000.000.000.000.000.000) de combinaciones posibles, lo que dificulta adivinarlo.

Para mejorar la seguridad, considere utilizar [autenticación mediante token de acceso](https://docs.ntfy.sh/config/#access-tokens) y [listas de control de acceso](https://docs.ntfy.sh/config/#access-control-list-acl) para proteger sus temas, o [alojar su propio NTFY](https://docs.ntfy.sh/install/#docker) para un control total.

⚠️ **Usted es responsable de proteger sus temas de NTFY. Por favor, utilice este servicio bajo su propia discreción.**
:::

<br/>
<br/>

:::note
 Todos los nombres de productos, logotipos y marcas comerciales son propiedad de sus respectivos dueños. Los iconos y nombres se utilizan solo con fines de identificación y no implican respaldo.
:::
