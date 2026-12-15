# Errores de entrega {/* #delivery-failures */}

Un botón <IconButton icon="lucide:siren" tone="alert" /> con un tono rojo suave aparece en la [Application Toolbar](overview.md#application-toolbar) para los administradores cuando la entrega por correo electrónico o NTFY presenta errores. Permanece oculto cuando ambos canales funcionan correctamente y no se muestra en la página de inicio de sesión. Los usuarios normales no lo ven.

![Errores de entrega](../assets/screen-delivery-failures.png)

Abra el botón para ver una tarjeta por cada canal con errores (Correo electrónico, NTFY), no una fila por cada entrada de auditoría. Cada tarjeta muestra:

- El error y el **Error original** en monoespaciado cuando se registró la respuesta SMTP
- El Host SMTP o el Tema de NTFY
- La Hora del últ. error
- Cuántas entregas han fallado desde el últ. éxito o desde la última vez que borró ese canal

**Abrir configuración de correo electrónico** dirige a [Settings → Email](settings/email-settings.md). **Abrir configuración de NTFY** dirige a [Settings → NTFY](settings/ntfy-settings.md).

**Cerrar** solo descarta el panel. **Borrar** oculta los canales listados hasta que se registre un error más reciente, incluso cuando el texto del error sea el mismo. Una entrega correcta posterior mantiene el botón oculto. Esto incluye `email_sent`, `notification_sent` y un envío correcto de [Resumen diario](settings/daily-summary-settings.md) para ese canal.
