# Usuarios {/* #users */}

Gestione las cuentas de usuario, los permisos y el control de acceso para **duplistatus**. Esta sección permite a los administradores crear, modificar y eliminar cuentas de usuario.

![Gestión de usuarios](../../assets/screen-settings-users.png)

>[!TIP] 
>La cuenta `admin` predeterminada se puede eliminar. Para ello, primero cree un nuevo usuario administrador, inicie sesión con esa cuenta 
> y, a continuación, elimine la cuenta `admin`.
>
> La contraseña predeterminada para la cuenta `admin` es `Duplistatus09`. Se le solicitará que la cambie en el primer inicio de sesión.

## Acceso a la Gestión de usuarios {/* #accessing-user-management */}

Puede acceder a la sección de Gestión de usuarios de dos formas:

1. **Desde el menú de usuario**: Haga clic en <IconButton icon="lucide:user" label="nombre de usuario" /> en la [barra de herramientas de la aplicación](../overview.md#application-toolbar) y seleccione "Admin Users".

2. **Desde Configuración**: Haga clic en <IconButton icon="lucide:settings"/> y en **Usuarios** en la barra lateral de configuración

## Creación de un nuevo usuario {/* #creating-a-new-user */}

1. Haga clic en el botón <IconButton icon="lucide:plus" label="Añadir usuario"/>
2. Introduzca los detalles del usuario:
   - **Nombre de usuario**: Debe tener entre 3 y 50 caracteres, ser único y no distinguir entre mayúsculas y minúsculas
   - **Administración**: Marque para conceder privilegios de administrador
   - **Requerir cambio de contraseña**: Marque para forzar el cambio de contraseña en el primer inicio de sesión
   - **Contraseña**: 
     - Opción 1: Marque "Auto-generate password" para crear una contraseña temporal segura
     - Opción 2: Desmarque e introduzca una contraseña personalizada
3. Haga clic en <IconButton icon="lucide:user-plus" label="Crear usuario" />.

## Edición de un usuario {/* #editing-a-user */}

1. Haga clic en el icono de edición <IconButton icon="lucide:edit" /> junto al usuario
2. Modifique cualquiera de los siguientes elementos:
   - **Nombre de usuario**: Cambie el nombre de usuario (debe ser único)
   - **Administración**: Active o desactive los privilegios de administrador. Al activarlos, se obtiene acceso a todos los servidores y se borra una lista de servidores personalizada. Al desactivarlos, se vuelve a empezar con todos los servidores
   - **Requerir cambio de contraseña**: Active o desactive el requisito de cambio de contraseña
3. Haga clic en <IconButton icon="lucide:check" label="Guardar cambios" />.

## Restablecimiento de la contraseña de un usuario {/* #resetting-a-user-password */}

1. Haga clic en el icono de llave <IconButton icon="lucide:key-round" /> junto al usuario
2. Ya aparece una contraseña sugerida. Si la edita, la contraseña se ocultará; utilice el icono de visualización para mostrarla de nuevo y, a continuación, cópiela
3. **Requerir cambio de contraseña en el próximo inicio de sesión** está marcado de forma predeterminada. Desmárquelo si el usuario debe conservar esta contraseña
4. Haga clic en **Restablecer contraseña**. La contraseña no se volverá a mostrar

## Eliminación de un usuario {/* #deleting-a-user */}

1. Haga clic en el icono de eliminar <IconButton icon="lucide:trash-2" /> junto al usuario
2. Confirme la eliminación en el cuadro de diálogo. **La eliminación de un usuario es permanente y no se puede deshacer.**

## Visibilidad del servidor {/* #server-visibility */}

Los administradores siempre ven todos los servidores y no pueden ser limitados. Para el resto de cuentas, el **Acceso al servidor** es una de estas tres opciones:

- **Todos los servidores** incluye todos los servidores actuales y futuros.
- **Servidores seleccionados** expande una lista de verificación. La casilla de verificación del encabezado selecciona o borra las filas visibles. Al guardar, se muestra cada servidor seleccionado como alias (nombre), con un icono de edición para cambiar la lista. Un servidor nuevo permanece oculto hasta que se marca. Si no se marca ninguno, significa que el usuario no ve ningún servidor.
- **Un grupo** limita la cuenta a los servidores que se encuentran actualmente en ese [grupo](server-settings.md#server-groups). La fila muestra el nombre del grupo, cuántos servidores contiene actualmente y el alias y nombre de cada servidor. La opción está oculta hasta que un grupo contiene un servidor. Los servidores añadidos al grupo posteriormente se vuelven visibles en la siguiente solicitud, y los servidores eliminados desaparecen. La asignación del grupo no envía correo electrónico. Si se elimina el grupo, la cuenta mantiene una concesión restringida y no ve ningún servidor hasta que vuelva a elegir el acceso.

El panel, los detalles del servidor, el historial de copias de seguridad, los gráficos y las listas de configuración incluyen entonces solo esos servidores. Un enlace directo o una solicitud de API para otro servidor se trata como no encontrado. Las claves API externas no están limitadas por esta concesión.

## Bloqueo de cuenta {/* #account-lockout */}

Las cuentas se bloquean automáticamente tras varios intentos de inicio de sesión con Error:
- **Umbral de bloqueo**: 5 intentos con Error
- **Duración del bloqueo**: 15 minutos
- Las cuentas en estado Bloqueado no pueden Iniciar sesión hasta que caduque el periodo de bloqueo

## Recuperación del acceso de Administración {/* #recovering-admin-access */}

Si ha perdido su Contraseña de Administración o se ha bloqueado su cuenta, puede recuperar el acceso mediante el script de recuperación de administración. Consulte la guía [Admin Account Recovery](../admin-recovery.md) para obtener instrucciones detalladas sobre cómo recuperar el acceso de administrador en entornos Docker.

Si el navegador muestra **Access denied** (HTTP 403) antes del formulario de inicio de sesión, recupere el acceso con [Locked Out by IP Allowlist](../troubleshooting.md#locked-out-by-ip-allowlist) en su lugar.
