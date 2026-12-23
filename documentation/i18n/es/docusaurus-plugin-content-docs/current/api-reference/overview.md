# Resumen de la API {/* #api-overview */}

Este documento describe todos los puntos de conexión de la API disponibles para la aplicación duplistatus. La API sigue los principios RESTful y proporciona capacidades integrales de Supervisión de copia de seguridad, gestión de notificaciones y administración del Sistema.

## Estructura de la API {/* #api-structure */}

Para una referencia rápida de Todos los puntos de conexión, consulte la [Lista de puntos de conexión de la API](api-endpoint-list).

La API está organizada en grupos lógicos:
- [**API externas**](external-apis): Datos de resumen, estado de la última Copia de seguridad y subidas de datos de copia de seguridad desde duplicati
- [**Operaciones principales**](core-operations): Datos del panel, gestión del Servidor e Información de la copia de seguridad detallada
- [**Datos de gráficos**](chart-data-apis): Datos de series temporales agregados y específicos del servidor para visualización y análisis
- [**Gestión de configuración**](configuration-apis): Correo electrónico, notificaciones, Configuración de copia de seguridad y configuración del sistema
- [**Sistema de notificaciones**](notification-apis): Pruebas de notificación, Comprobar Copia de seguridad atrasada y gestión de notificaciones
- [**Servicios Cron**](cron-service-apis): Gestión de servicios cron
- [**Supervisión y estado**](monitoring-apis): Comprobaciones de estado y supervisión del estado
- [**Administración**](administration-apis): Mantenimiento de base de datos, operaciones de limpieza y gestión del sistema
- [**Gestión de sesiones**](session-management-apis): Gestión de sesiones y creación de sesiones
- [**Autenticación y seguridad**](authentication-security): Autenticación y seguridad

Para una referencia rápida de Todos los puntos de conexión, consulte la [Lista de puntos de conexión de la API](api-endpoint-list).

## Formato de respuesta {/* #response-format */}

Todas las respuestas de la API se devuelven en formato JSON con patrones de gestión de errores coherentes. Las respuestas correctas suelen incluir un campo `status`, mientras que las respuestas de Error incluyen campos `error` y `message`.

---

## Gestión de errores {/* #error-handling */}

Todos los puntos de conexión siguen un patrón de gestión de errores coherente:

- **400 Bad Request**: Datos de solicitud no válidos o campos obligatorios faltantes
- **401 Unauthorized**: Sesión no válida o faltante, sesión Caducado o error en la validación del token CSRF
- **403 Forbidden**: Operación no permitida (p. ej., eliminación de copia de seguridad en producción) o error en la validación del token CSRF
- **404 Not Found**: Recurso no encontrado
- **409 Conflict**: Datos duplicados (para puntos de conexión de Subir)
- **413 Payload Too Large**: El cuerpo de `/api/upload` supera el límite de tamaño configurado
- **429 Too Many Requests**: Se ha superado el límite de tasa de Subir, API de Lectura o error de autenticación
- **500 Error interno del servidor**: Errores del lado del servidor con Mensaje de error detallados
- **503 Service Unavailable**: Errores en la comprobación de estado, problemas de conexión a la base de datos o servicio cron No disponible

Las respuestas de Error incluyen:
- `error`: Mensaje de error legible para humanos
- `message`: Detalles técnicos del error (en modo de desarrollo)
- `stack`: Seguimiento de la pila de errores (en modo de desarrollo)
- `timestamp`: Cuándo ocurrió el error

## Notas sobre tipos de datos {/* #data-type-notes */}

### Matrices de Mensajes {/* #message-arrays */}
Los campos `messages_array`, `warnings_array` y `errors_array` se almacenan como cadenas JSON en la base de datos y se devuelven como matrices en las respuestas de la API. Estos contienen los mensajes de registro, Advertencias y Errores reales de las operaciones de copia de seguridad de duplicati.

### Copias de seguridad disponibles {/* #available-backups */}
El campo `available_backups` contiene las marcas de Hora de la Versión de la Copia de seguridad (en formato ISO) extraídas del registro para esa ejecución. Refleja lo que duplicati informó en ese momento y no verifica que esas versiones aún se puedan restaurar. Si el informe no incluyó las líneas de registro pertinentes, la lista detallada está No disponible.

### Campos de Duración {/* #duration-fields */}
- `duration`: Formato legible por humanos (p. ej., "00:38:31")
- `duration_seconds`: Duración sin procesar en segundos
- `durationInMinutes`: Duración convertida a minutos para fines de representación gráfica

### Campos de Tam. de archivo {/* #file-size-fields */}
Todos los campos de tam. de archivo se devuelven en bytes como números, no como cadenas con formato. El frontend es responsable de convertirlos a formatos legibles por humanos (KB, MB, GB, etc.).

<br/>

:::caution
 No exponga el Servidor **duplistatus** a la red pública de Internet. Utilícelo en una red segura 
(por ejemplo, una LAN local protegida por un firewall).

Exponer la interfaz **duplistatus** a la red pública
 de Internet sin las medidas de seguridad adecuadas podría dar lugar a accesos no autorizados.
:::
