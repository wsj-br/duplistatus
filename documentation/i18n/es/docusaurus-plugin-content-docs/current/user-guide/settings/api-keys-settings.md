# Claves API {/* #api-keys */}

Los administradores pueden crear claves API con ámbito para las API HTTP externas que utilizan duplicati y Homepage. Las claves son opcionales de forma predeterminada, por lo que las tareas de duplicati existentes siguen funcionando.

![Claves API](../../assets/screen-settings-api-keys.png)

## Ámbito {/* #scopes */}

| Ámbito | Endpoints |
|-------|-----------|
| Subir | `POST /api/upload` |
| Lectura | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

Una clave de subida no puede llamar a las API de lectura, y una clave de lectura no puede subir informes.

Una nueva clave de lectura o subida puede cubrir **Todos los servidores** o un grupo de servidores. Esa elección es fija cuando se crea la clave. Las claves existentes permanecen en **Todos los servidores**. Una clave de lectura con ámbito de grupo solo ve los servidores de ese grupo: los totales de resumen cuentan esos servidores, y un servidor fuera del grupo se ve igual que un servidor que falta. Una clave de subida con ámbito de grupo solo puede informar sobre los servidores de ese grupo. El primer informe para un nuevo servidor lo crea en el grupo de la clave. Eliminar el grupo deshabilita sus claves. No se amplían a todos los servidores.

## Crear una clave {/* #creating-a-key */}

1. Abra **Configuración → Claves API**.
2. Haga clic en **Crear clave API** en la parte inferior de la tarjeta de Claves API.
3. Introduzca un nombre, elija un ámbito y, opcionalmente, establezca una fecha de caducidad (`YYYY-MM-DD`). Elija **Acceso al servidor**. El valor predeterminado es **Todos los servidores** y no se puede cambiar más tarde. La opción está oculta hasta que un grupo contiene un servidor.
4. Genere la clave y copie el secreto inmediatamente. Solo se muestra una vez en el cuadro de diálogo.
5. La lista posterior muestra una huella digital como `Qk7v…3xTa` (los primeros y últimos cuatro caracteres), la fecha de caducidad y el estado. La misma huella digital aparece en el Registro de auditoría.

### Deshabilitar o eliminar {/* #disable-or-delete */}

Utilice la casilla de verificación en la columna **Acciones** para deshabilitar una clave sin eliminarla. Las claves deshabilitadas no pueden autenticarse. Marque la casilla de verificación de nuevo para volver a habilitar la clave. Las claves caducadas no se pueden habilitar; cree una clave nueva en su lugar. Eliminar elimina la clave permanentemente.

### Caducidad {/* #expiry */}

Una fecha de caducidad opcional es el último día natural en que la clave sigue siendo válida. Caduca a las **23:59:59 de ese día en la zona horaria local del navegador**, no a medianoche al comienzo del día.

Elegir `2026-12-01` crea `2026-12-01T23:59:59` localmente, luego almacena ese instante como UTC. Para un navegador en UTC+1, eso es `2026-12-01T22:59:59.000Z`. La clave sigue siendo válida hasta el 1 de diciembre y se trata como caducada a partir de las 23:59:59 hora local (`expires_at <= now`). La tabla de Claves API muestra la fecha de caducidad (o **Nunca** si no se estableció ninguna). Después de ese instante, el distintivo de Estado cambia a **Caducado** (gris); las claves caducadas no pueden autenticarse aunque se hayan dejado habilitadas.

## Usar una clave {/* #using-a-key */}

duplicati no puede establecer encabezados personalizados. Ponga la clave en la URL del informe:

```bash
--send-http-json-urls=https://your-host/api/upload?api_key=YOUR_KEY
```

Los widgets de Homepage pueden usar el mismo parámetro de consulta:

```yaml
url: http://your-host/api/summary?api_key=YOUR_READ_KEY
```

Los clientes que pueden enviar encabezados pueden usar `X-Api-Key` o `Authorization: Bearer` en su lugar. Las claves en la cadena de consulta aparecen en los registros de acceso del proxy inverso.

## Requerir claves {/* #require-keys */}

El interruptor **Requerir claves API para API externas** está desactivado de forma predeterminada. Mientras esté desactivado, se permiten las solicitudes sin clave y pueden leer todos los servidores. Si un cliente sigue enviando una clave, se acepta y registra una clave válida con el ámbito correspondiente. Una clave de lectura o subida válida que esté limitada a un grupo permanece limitada a ese grupo incluso mientras las claves sean opcionales. Una clave no válida, deshabilitada, caducada o con un ámbito incorrecto se ignora y la solicitud sigue estando permitida. Cuando activa el interruptor, las cuatro API de datos externas devuelven `401` sin una clave válida (y rechazan las claves incorrectas). Actívelo si las lecturas anónimas no deben ver todos los servidores. Habilite al menos una clave de subida y una clave de lectura primero, o las subidas de duplicati y los widgets de Homepage se detendrán. Los cambios se guardan automáticamente.

## Protección de API externa {/* #external-api-protection */}

La misma Página puede requerir Claves API para las API públicas de Subir y Lectura, y configura un tamaño máximo de cuerpo (Predeterminada 5 MB) y límites de tasa por Dirección IP para `/api/upload`. Los límites de tamaño y tasa se aplican incluso cuando las claves son opcionales y son la defensa principal contra el desbordamiento. Los interruptores y los campos de límite se guardan automáticamente; no hay un botón de Guardar independiente.

Consulte también [IP Allowlist](ip-allowlist-settings.md). La Lista blanca de IP y las Claves API son funciones independientes; puede usar una, otra o ambas a la vez. Activado ambas aumenta la seguridad al restringir el acceso según la Dirección IP y requerir una clave API.
