# Gestión de sesiones {/* #session-management */}

## Crear sesión - `/api/session` {/* #create-session---apisession */}
- **Endpoint**: `/api/session`
- **Método**: POST
- **Descripción**: Crea una sesión no autenticada. Utilice [el flujo de inicio de sesión](authentication-security.md#session-management) para autenticar a un usuario.
- **Respuesta**:

  ```json
  {
    "sessionId": "session-id-string",
    "message": "Session created successfully"
  }
  ```

- **Respuestas de Error**:
  - `500`: Error al crear la sesión
- **Notas**:
  - Establece la cookie `session` heredada de tipo HTTP-only con una antigüedad máxima de 90 días
  - No otorga acceso a puntos de conexión que requieran un usuario que haya iniciado sesión

## Validar sesión - `/api/session` {/* #validate-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: GET
- **Description**: Valida una sesión existente. No comprueba si un usuario ha iniciado sesión; utilice `GET /api/auth/me` para ello.
- **Respuesta** (válida):

  ```json
  {
    "valid": true,
    "sessionId": "session-id-string"
  }
  ```

- **Respuesta** (no válida):

  ```json
  {
    "valid": false,
    "error": "No session cookie"
  }
  ```

- **Respuestas de Error**:
  - `401`: No hay cookie de sesión o ID de sesión
  - `500`: Error al validar la sesión
- **Notas**:
  - Comprueba si la cookie de sesión existe y es válida
  - Devuelve el ID de sesión si es válida

## Eliminar sesión - `/api/session` {/* #delete-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: DELETE
- **Description**: Invalida la sesión actual. Para cerrar sesión en una cuenta normal, utilice [`POST /api/auth/logout`](authentication-security.md#logout---apiauthlogout).
- **Respuesta**:

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **Respuestas de Error**:
  - `500`: Error al eliminar la sesión
- **Notas**:
  - Borra la sesión del servidor y del cliente
  - Borra la cookie `session` heredada

## Obtener token CSRF - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint**: `/api/csrf`
- **Method**: GET
- **Descripción**: Obtiene un token CSRF para la sesión actual. Si no hay ninguna cookie de sesión presente, este endpoint crea una sesión previa al inicio de sesión.
- **Respuesta**:

  ```json
  {
    "token": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **Respuestas de error**:
  - `500`: Error al generar el token CSRF
- **Notas**:
  - No requiere un usuario con sesión iniciada
  - El token está vinculado a la sesión actual. Solicitar otro después de iniciar sesión crea una nueva sesión.
  - La respuesta establece `sessionId`; actualizar la cookie no extiende la caducidad del lado del servidor de una sesión existente.
