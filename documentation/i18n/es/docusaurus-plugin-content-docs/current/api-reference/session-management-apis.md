# Gestión de sesiones {/* #session-management */}

## Crear sesión - `/api/session` {/* #create-session---apisession */}
- **Endpoint**: `/api/session`
- **Método**: POST
- **Descripción**: Crea una nueva sesión para el Usuario.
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
  - Crea una nueva sesión con una caducidad de 24 horas
  - Establece una cookie de sesión HTTP-only
  - Requerido para acceder a endpoints protegidos

## Validar sesión - `/api/session` {/* #validate-session---apisession */}
- **Endpoint**: `/api/session`
- **Método**: GET
- **Descripción**: Valida una sesión existente.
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
- **Método**: DELETE
- **Descripción**: Elimina la sesión Actual (Cerrar sesión).
- **Respuesta**:

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **Respuestas de Error**:
  - `500`: Error al eliminar la sesión
- **Notas**:
  - Borra la sesión del Servidor y del cliente
  - Elimina la cookie de sesión

## Obtener token CSRF - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint**: `/api/csrf`
- **Método**: GET
- **Descripción**: Genera un token CSRF para la sesión Actual.
- **Respuesta**:

  ```json
  {
    "csrfToken": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **Respuestas de Error**:
  - `401`: No se encontró sesión o la sesión no es válida/está Caducado
  - `500`: Error al generar el token CSRF
- **Notas**:
  - Requiere una sesión válida
  - El token CSRF es necesario para Todos las operaciones que cambian de estado
  - El token está vinculado a la sesión Actual
