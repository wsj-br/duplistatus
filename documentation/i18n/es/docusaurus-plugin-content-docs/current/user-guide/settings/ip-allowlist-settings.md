# Lista blanca de IP {/* #ip-allowlist */}

Los administradores pueden restringir quién accede a la Interfaz de administración y a las API de datos externas. Las dos listas son independientes. Ambas están desactivadas de forma Predeterminada.

![Lista blanca de IP](../../assets/screen-settings-ip-allowlist.png)

La aplicación lee la dirección del par TCP desde una cabecera interna establecida por `scripts/peer-ip.cjs`. Un cliente no puede suplantar esa cabecera. **IP detectada** muestra la **IP del par** TCP y la **IP de la lista blanca** utilizada para las decisiones de acceso (coinciden a menos que se apliquen cabeceras de proxy de confianza).

Las solicitudes denegadas devuelven HTTP 403 (`IP_NOT_ALLOWED` en rutas de API). No se escriben en el Registro de auditoría. Se emite una línea de `console.warn` con límite de frecuencia a la salida estándar de la aplicación (por ejemplo, `docker logs`): como máximo un registro por IP de cliente y superficie (administración, externa o sondeo) por minuto, y diez por hora, para que los escáneres no puedan inundar los registros.

## Proxies de confianza {/* #trusted-proxies */}

Habilitar **Confiar en las cabeceras del proxy inverso** solo cuando duplistatus no sea accesible excepto a través de un proxy inverso que **sobrescriba** `X-Forwarded-For` / `X-Real-IP` (no añadir). Añada cada CIDR de proxy con **Añadir** (o pegue una lista separada por comas o saltos de línea). Las entradas aparecen como chips extraíbles. Cuando el par TCP no está en esa lista, las cabeceras reenviadas se ignoran.

## Interfaz de administración {/* #admin-interface */}

Cuando está Habilitado, las páginas, el inicio de sesión, CSRF y las API de sesión aceptan solo los CIDR enumerados. Añada entradas con **Añadir**; su **IP de la lista blanca** actual se etiqueta como **IP actual** cuando está en la lista. **127.0.0.1** y **::1** se incluyen de forma Predeterminada y no se pueden eliminar. **Añadir IP actual** y **IP de inicio de sesión de administración recientes** (del Registro de auditoría) ofrecen sugerencias rápidas. No puede habilitar esta lista a menos que su IP actual ya esté incluida (o se esté conectando desde loopback). Un bloqueo se puede recuperar con:

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

o añadiendo su CIDR a `ADMIN_IP_ALLOWLIST`. Los pasos completos de recuperación (recrear Docker, luego corregir Configuración y eliminar la anulación) están en [Locked Out by IP Allowlist](../troubleshooting.md#locked-out-by-ip-allowlist).

## API externas {/* #external-apis */}

Cuando está Habilitado, `/api/upload`, `/api/summary` y `/api/lastbackup*` aceptan solo los CIDR enumerados.

`/api/health` y `/api/ping` no están solo en la lista externa (el ping del panel proviene de la IP de la interfaz de administración). Cuando **cualquiera** de las listas blancas está habilitada, esos sondeos aceptan loopback (`127.0.0.1`, `::1`) y CIDR de la lista de **administración o externa**. Las IP no enumeradas reciben HTTP 403. Cuando ambas listas están desactivadas, los sondeos permanecen públicos.

Las solicitudes de sondeo que no son de loopback también tienen límite de frecuencia (HTTP 429, `PROBE_RATE_LIMITED`): `/api/ping` 60/minuto y 600/hora; `/api/health` 30/minuto y 120/hora. Las comprobaciones de Docker dentro del contenedor llegan a localhost y nunca se limitan. Los límites a nivel de aplicación no detienen una inundación de conexión volumétrica; coloque eso en el proxy inverso.

Esta lista es la protección a utilizar cuando no se requieren Claves API. Añada CIDR como chips al igual que la lista de administración. **127.0.0.1** y **::1** se incluyen de forma Predeterminada y no se pueden eliminar. Las **IP de origen de carga recientes** del Registro de auditoría se ofrecen como sugerencias de adición rápida.

Si se requieren tanto esta lista blanca como las Claves API, una solicitud debe pasar **ambas**.

## Anulaciones de entorno {/* #environment-overrides */}

| Variable | Propósito |
|----------|---------|
| `IP_TRUSTED_PROXIES` | CIDR de proxies de confianza separados por comas (también implica trust-proxy) |
| `ADMIN_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `ADMIN_IP_ALLOWLIST` | CIDR separados por comas |
| `EXTERNAL_API_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `EXTERNAL_API_IP_ALLOWLIST` | CIDR separados por comas |

Los valores del entorno tienen prioridad sobre la base de datos, por lo que es posible recuperar el acceso tras un bloqueo sin necesidad de utilizar la interfaz de usuario.
