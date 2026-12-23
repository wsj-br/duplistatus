

# Session Management {/* #session-management */}

## Create Session - `/api/session` {/* #create-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: POST
- **Description**: Creates an unauthenticated session. Use [the login flow](authentication-security.md#session-management) to authenticate a user.
- **Response**:
  ```json
  {
    "sessionId": "session-id-string",
    "message": "Session created successfully"
  }
  ```
- **Error Responses**:
  - `500`: Failed to create session
- **Notes**:
  - Sets the legacy HTTP-only `session` cookie with a 90-day maximum age
  - Does not grant access to endpoints that require a signed-in user

## Validate Session - `/api/session` {/* #validate-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: GET
- **Description**: Validates an existing session. It does not check whether a user is signed in; use `GET /api/auth/me` for that.
- **Response** (valid):
  ```json
  {
    "valid": true,
    "sessionId": "session-id-string"
  }
  ```
- **Response** (invalid):
  ```json
  {
    "valid": false,
    "error": "No session cookie"
  }
  ```
- **Error Responses**:
  - `401`: No session cookie or session ID
  - `500`: Failed to validate session
- **Notes**:
  - Checks if the session cookie exists and is valid
  - Returns session ID if valid

## Delete Session - `/api/session` {/* #delete-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: DELETE
- **Description**: Invalidates the current session. For normal account logout, use [`POST /api/auth/logout`](authentication-security.md#logout---apiauthlogout).
- **Response**:
  ```json
  {
    "message": "Session deleted successfully"
  }
  ```
- **Error Responses**:
  - `500`: Failed to delete session
- **Notes**:
  - Clears the session from server and client
  - Clears the legacy `session` cookie

## Get CSRF Token - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint**: `/api/csrf`
- **Method**: GET
- **Description**: Gets a CSRF token for the current session. If no session cookie is present, this endpoint creates a pre-login session.
- **Response**:
  ```json
  {
    "token": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```
- **Error Responses**:
  - `500`: Failed to generate CSRF token
- **Notes**:
  - Does not require a signed-in user
  - The token is tied to the current session. Request another after login creates a new session.
  - The response sets `sessionId`; refreshing the cookie does not extend an existing session's server-side expiry.
