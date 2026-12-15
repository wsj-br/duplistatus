# Supervisión y estado {/* #monitoring--health */}

## Comprobar estado - `/api/health` {/* #health-check---apihealth */}
- **Endpoint**: `/api/health`
- **Método**: GET
- **Descripción**: Comprobación de disponibilidad básica para la aplicación y la conexión a SQLite. El `HEALTHCHECK` de Docker y el bucle de espera del punto de entrada utilizan esta URL en localhost.
- **Respuesta** (saludable):

  ```json
  {
    "status": "healthy",
    "database": "connected",
    "basicConnection": true,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": true,
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Respuesta** (degradada):

  ```json
  {
    "status": "degraded",
    "database": "unavailable",
    "basicConnection": false,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": false,
    "connectionHealthError": "Database connection test failed",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Respuesta de Error** (503):

  ```json
  {
    "status": "unhealthy",
    "error": "Database connection failed",
    "message": "Connection timeout",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Notas**:
  - Devuelve 200 cuando se completa la inicialización y `SELECT 1` se realiza correctamente
  - Devuelve 503 cuando la inicialización o la comprobación de conexión fallan
  - No enumera nombres de tablas ni ejecuta consultas del panel
  - Nunca requiere una clave de API
  - Cuándo se habilita cualquier Lista blanca de IP, la IP del cliente debe ser de bucle invertido o estar incluida en la lista de Administración o en la lista CIDR externa (`403` `IP_NOT_ALLOWED` en caso contrario)
  - Los clientes que no son de bucle invertido tienen límite de velocidad (`429` `PROBE_RATE_LIMITED`, 30/minuto y 120/hora). El bucle invertido (`127.0.0.1`, `::1`) nunca se limita

## Sonda de conectividad - `/api/ping` {/* #connectivity-probe---apiping */}
- **Endpoint**: `/api/ping`
- **Método**: GET
- **Descripción**: Pequeña respuesta `{ "ok": true }` utilizada por la comprobación de conectividad del panel (cada 30 segundos).
- **Respuesta**:

  ```json
  {
    "ok": true
  }
  ```

- **Notas**:
  - Nunca requiere una clave de API ni una cookie de sesión
  - Mismas reglas de unión de lista blanca y bucle invertido que `/api/health`
  - Los clientes que no son de bucle invertido tienen límite de velocidad (`429` `PROBE_RATE_LIMITED`, 60/minuto y 600/hora)
