# Grupos de servidores {/* #server-groups */}

Los administradores gestionan los grupos en **Configuración → Grupos de servidores**. Cada servidor pertenece a un grupo o permanece **Sin agrupar**. Utilice los grupos para filtrar el panel, limitar a un usuario o una [API key](api-keys-settings.md), y enviar correos de copia de seguridad o un [Resumen diario](daily-summary-settings.md#group-summaries) a las personas responsables de dicho grupo.

![Grupos de servidores](../../assets/screen-settings-server-groups.png)

## Ver y mover servidores {/* #view-and-move-servers */}

La página enumera cada grupo, incluidos los grupos vacíos y **Sin agrupar**. Amplíe un grupo para ver y seleccionar servidores individuales. Una casilla de verificación de grupo selecciona cada servidor de ese grupo, incluso cuando está contraído. **Seleccionar todo** selecciona cada servidor, incluidos los servidores sin agrupar y los servidores en grupos contraídos. **Nuevo grupo** y **Crear grupo** se encuentran en esa misma fila, con un espacio más amplio después de **Mover seleccionados a…**. Una casilla de verificación de grupo muestra una marca mixta cuando solo algunos de sus servidores están seleccionados.

Arrastre un servidor por su controlador hacia el encabezado de un grupo. Un grupo contraído sigue siendo un destino de soltado. Al arrastrar un servidor seleccionado, se mueve toda la selección. Al arrastrar un servidor que no está seleccionado, solo se mueve ese servidor. Soltar la selección donde esos servidores ya pertenecen no produce ningún efecto. **Mover seleccionados a…** es la lista de grupos. Al elegir uno, se abre la misma confirmación que en un arrastre. No se escribe nada hasta que confirme, por lo que un grupo incorrecto puede cancelarse allí.

La confirmación detalla quién gana o pierde el acceso, incluyendo el acceso al historial de copias de seguridad existente, qué Resúmenes diarios cambian y si las claves API de lectura ganan o pierden esos servidores. Los Destinatarios de correos de copia de seguridad del grupo de destino reemplazan a los destinatarios del grupo anterior. Los destinatarios configurados en el servidor o en el trabajo de copia de seguridad se mantienen. No se escribe nada hasta que confirmes. Si la membresía cambió después de la vista previa, el movimiento se rechaza y debes revisarlo nuevamente.

## Acciones de grupo {/* #group-actions */}

Cada grupo nombrado tiene iconos de cambio de nombre, correo electrónico de copia de seguridad y eliminar junto a su nombre. Eliminar un grupo desagrupa sus servidores y conserva su historial de copias de seguridad. Los usuarios que estaban limitados a ese grupo no ven servidores hasta que un administrador les asigna acceso nuevamente. Un resumen diario habilitado para ese grupo se detiene, y las entregas anteriores permanecen. Las claves API de lectura y subida creadas para ese grupo se deshabilitan y no se convierten en claves para cada servidor.

**Destinatarios de correos de copia de seguridad** es independiente de la lista de destinatarios del Resumen diario. Las direcciones indicadas aquí se añaden a los correos electrónicos elegibles de resultados de copia de seguridad y de alertas atrasadas. Si una dirección ya recibe la misma alerta a través de la configuración de notificaciones existente, el grupo no añade otra copia. Una lista vacía no cambia nada. NTFY permanece sin cambios.

## Página de servidores {/* #servers-page */}

**Configuración → Servidores** enumera los servidores bajo su grupo una vez que un grupo contiene un servidor. **Gestionar grupos de servidores**, junto a **Recopilar todo**, abre esta página.
