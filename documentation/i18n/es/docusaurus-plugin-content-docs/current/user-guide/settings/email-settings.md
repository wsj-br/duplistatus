# Correo electrónico {/* #email */}

**duplistatus** admite el envío de notificaciones por correo electrónico a través de SMTP como alternativa o complemento a las notificaciones NTFY. La configuración de correo electrónico ahora se gestiona a través de la interfaz web con almacenamiento cifrado en la base de datos para una mayor seguridad.

![Configuración de correo electrónico](../../assets/screen-settings-email.png)

| Configuración                 | Descripción                                                      |
|:------------------------|:-----------------------------------------------------------------|
| **Nombre de host del servidor SMTP**    | El servidor SMTP de su proveedor de correo electrónico (p. ej., `smtp.gmail.com`).      |
| **Puerto del servidor SMTP** | Número de puerto (normalmente `25` para SMTP simple, `587` para STARTTLS o `465` para SSL/TLS directo). El campo conserva los dígitos que escribe y comienza vacío hasta que se guarda un valor. |
| **Tipo de conexión**     | Seleccione entre SMTP simple, STARTTLS o SSL/TLS directo. El valor predeterminado es SSL/TLS directo para configuraciones nuevas. |
| **Autenticación SMTP** | Alternar para habilitar o deshabilitar la autenticación SMTP. Cuando está deshabilitado, los campos de nombre de usuario y contraseña no son necesarios. |
| **Nombre de usuario SMTP**       | Su dirección de correo electrónico o nombre de usuario (obligatorio cuando la autenticación está habilitada). |
| **Contraseña SMTP**       | Su contraseña de correo electrónico o contraseña específica de la aplicación (obligatorio cuando la autenticación está habilitada). |
| **Nombre del remitente**         | Nombre para mostrar que aparece como remitente en las notificaciones por correo electrónico (opcional, el valor predeterminado es "duplistatus"). |
| **Dirección del remitente**        | Dirección de correo electrónico que se muestra como remitente. Obligatorio para conexiones SMTP simple o cuando la autenticación está deshabilitada. Se establece por defecto en el nombre de usuario SMTP cuando la autenticación está habilitada. Nota: algunos proveedores de correo electrónico sobrescribirán la **Dirección del remitente** con el **Nombre de usuario del servidor SMTP**. |
| **Correo electrónico del destinatario**     | La dirección de correo electrónico para recibir notificaciones. Debe tener un formato de dirección de correo electrónico válido. |

Un icono verde <IIcon2 icon="lucide:mail" color="green"/> junto a **Correo electrónico** en la barra lateral significa que su configuración es válida. Si el icono es amarillo <IIcon2 icon="lucide:mail" color="yellow"/>, su configuración no es válida o no está configurada.

El icono se muestra en verde cuando todos los campos obligatorios están establecidos: Nombre de host del servidor SMTP, Puerto del servidor SMTP, Correo electrónico del destinatario y, o bien (Nombre de usuario SMTP + Contraseña cuando se requiere autenticación) o (Dirección del remitente cuando no se requiere autenticación).

Cuando la configuración no está completa, se muestra un cuadro de alerta amarillo informándole de que no se enviarán correos electrónicos hasta que la configuración de correo electrónico se complete correctamente. Las casillas de verificación de correo electrónico en la pestaña [Notificaciones de copia de seguridad](backup-notifications-settings.md) también aparecerán atenuadas y mostrarán etiquetas "(deshabilitado)".

<br/>

## Acciones disponibles {/* #available-actions */}

| Botón                                                           | Descripción                                              |
|:-----------------------------------------------------------------|:---------------------------------------------------------|
| <IconButton label="Guardar configuración" />                             | Guardar los cambios realizados en la configuración de NTFY.              |
| <IconButton icon="lucide:mail" label="Enviar correo electrónico de prueba"/>         | Envía un mensaje de correo electrónico de prueba utilizando la configuración SMTP. El correo electrónico de prueba muestra el nombre de host del servidor SMTP, el puerto, el tipo de conexión, el estado de la autenticación, el nombre de usuario (si corresponde), el correo electrónico del destinatario, la dirección del remitente, el nombre del remitente y la marca de tiempo de la prueba. |
| <IconButton icon="lucide:trash-2" label="Eliminar configuración SMTP"/> | Eliminar / Borrar la configuración SMTP. Deshabilitado mientras [Resumen diario](daily-summary-settings.md) esté habilitado, porque ese modo requiere correo electrónico. |

<br/>

:::info[IMPORTANTE]
  Debe utilizar el botón <IconButton icon="lucide:mail" label="Enviar correo electrónico de prueba"/> para asegurarse de que su configuración de correo electrónico funciona antes de confiar en ella para las notificaciones.

 Incluso si ve un icono verde <IIcon2 icon="lucide:mail" color="green"/> y todo parece configurado, es posible que no se envíen correos electrónicos.
 
 **duplistatus** solo comprueba si sus ajustes SMTP están rellenados, no si los correos electrónicos pueden entregarse realmente.

 Si la entrega falla más tarde, los administradores verán una sirena roja en la barra de herramientas. Consulte [Errores de entrega](../delivery-failures.md).
:::

<br/>

## Proveedores SMTP comunes {/* #common-smtp-providers */}

**Gmail:**

- Host: `smtp.gmail.com`
- Puerto: `587` (STARTTLS) o `465` (SSL/TLS directo)
- Tipo de conexión: STARTTLS para el puerto 587, SSL/TLS directo para el puerto 465
- Nombre de usuario: Su dirección de Gmail
- Contraseña: Utilice una contraseña de aplicación (no su contraseña habitual). Genere una en https://myaccount.google.com/apppasswords
- Autenticación: Requerida

**Outlook/Hotmail:**

- Host: `smtp-mail.outlook.com`
- Puerto: `587`
- Tipo de conexión: STARTTLS
- Nombre de usuario: Su dirección de correo electrónico de Outlook
- Contraseña: La contraseña de su cuenta
- Autenticación: Requerida

**Yahoo Mail:**

- Host: `smtp.mail.yahoo.com`
- Puerto: `587`
- Tipo de conexión: STARTTLS
- Nombre de usuario: Su dirección de correo electrónico de Yahoo
- Contraseña: Utilice una contraseña de aplicación
- Autenticación: Requerida

### Security Best Practices {/* #security-best-practices */}

- Considere utilizar una cuenta de correo electrónico dedicada para las Notificaciones
 - Probar su configuración utilizando el botón "Enviar correo electrónico de prueba"
 - La Configuración se cifra y se almacena de forma segura en la base de datos
 - **Use encrypted connections** - Se recomiendan STARTTLS y SSL/TLS directo para su uso en producción
 - Las conexiones SMTP simple (puerto 25) están disponibles para redes locales de confianza, pero no se recomiendan para su uso en producción a través de redes no seguras
