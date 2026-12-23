

# Authentication & Security {/* #authentication--security */}

Application APIs use session-based authentication and protect authenticated writes with CSRF tokens. External APIs used by Duplicati and Homepage do not use sessions or CSRF tokens. They can require a scoped API key, an IP allowlist, or both. Neither is required by default. `/api/upload` also has a configurable body-size cap and rate limit.

## Session-Based Authentication {/* #session-based-authentication */}

Protected GET requests require an authenticated session cookie, but no CSRF token. Protected writes also require a CSRF token. An authenticated session expires 90 days after login. Activity and CSRF refreshes do not extend the server-side expiry. Production startup and database restore clear existing sessions. The **Remember me** checkbox only stores the username in the browser.

### Session Management {/* #session-management */}
1. **Start a session**: GET `/api/csrf` to obtain a token and a pre-login session cookie.
2. **Log in**: POST credentials to `/api/auth/login` with the cookie and `X-CSRF-Token` header. Keep the new `sessionId` cookie returned by login.
3. **Use protected APIs**: Send the new cookie. For writes, fetch a token from `/api/csrf` after login and include it in `X-CSRF-Token`.
4. **Check or end the session**: GET `/api/auth/me` for the authenticated user, or POST to `/api/auth/logout` with the cookie and token to log out.

### CSRF Protection {/* #csrf-protection */}
For protected writes, pass the token for the current session in the `X-CSRF-Token` header. Request a new token after login because login replaces the pre-login session.

### Protected Endpoints {/* #protected-endpoints */}
Examples of authenticated application API routes:

- **Server Management**: `/api/servers/:id` (PATCH, DELETE), `/api/servers/:id/server-url` (PATCH), `/api/servers/:id/password` (PATCH, GET)
- **Server Groups**: `/api/server-groups` (GET, POST), plus [group administration routes](administration-apis.md#server-groups---apiserver-groups)
- **Configuration Management**: `/api/configuration/email` (GET, POST, DELETE), `/api/configuration/unified` (GET), `/api/configuration/ntfy` (GET), `/api/configuration/notifications` (GET, POST), `/api/configuration/backup-settings` (POST), `/api/configuration/templates` (POST), `/api/configuration/overdue-tolerance` (GET, POST), `/api/configuration/daily-summary` (GET, POST), `/api/configuration/daily-summary/send` (POST), `/api/configuration/daily-summary/retry` (POST), `/api/configuration/daily-summary/preview` (POST)
- **Notification System**: `/api/notifications/test` (POST), `/api/notifications/preview` (POST), `/api/notification-channel-alerts` (GET, POST) - administrator required; POST also requires a CSRF token
- **Cron Configuration**: `/api/cron-config` (GET, POST)
- **Cron Proxy**: `/api/cron/*` (GET, POST) - proxies requests to the cron service. POST requires an administrator. The cron process binds to `127.0.0.1` by default; mutating cron-service routes require `X-Cron-Service-Secret` when `CRON_SERVICE_SECRET` is set.
- **Group Daily Summaries**: `/api/configuration/daily-summary/group-reports` (GET, POST), plus [group report administration routes](configuration-apis.md#group-summaries---apiconfigurationdaily-summarygroup-reports)
- **Chart Data**: `/api/chart-data/*` (GET)
- **Dashboard**: `/api/dashboard` (GET)
- **Server Details**: `/api/servers` (GET), `/api/servers/:id` (GET), `/api/detail/:serverId` (GET)
- **Audit Log**: `/api/audit-log` (GET), `/api/audit-log/download` (GET), `/api/audit-log/filters` (GET), `/api/audit-log/retention` (PATCH), `/api/audit-log/cleanup` (POST) - admin required for write operations
- **User Management**: `/api/users` (GET, POST, PATCH, DELETE) - admin required
- **Database Management**: `/api/database/backup` (GET), `/api/database/restore` (POST) - admin required
- **Application Logs**: `/api/application-logs` (GET), `/api/application-logs/export` (GET) - admin required
- **Backup Collection**: `/api/backups/collect` (POST) - requires session and CSRF token
- **Server setup**: `/api/servers/setup` (POST) - requires administrator session and CSRF token
- **Backup Schedule Sync**: `/api/backups/sync-schedule` (POST) - requires session and CSRF token
- **Overdue Check**: `/api/notifications/check-overdue` (POST) - requires session and CSRF token
- **Clear Overdue Timestamps**: `/api/notifications/clear-overdue-timestamps` (POST) - requires session and CSRF token

### External Endpoints {/* #external-endpoints */}
These routes do not use session cookies or CSRF. Authentication is optional and configured in Settings:

- `/api/upload` - Backup data uploads from Duplicati (upload-scope key, size and rate limits)
- `/api/lastbackup/:serverId` - Latest backup status (read-scope key)
- `/api/lastbackups/:serverId` - Latest backups status (read-scope key)
- `/api/summary` - Overall summary data (read-scope key)
- `/api/health` - Health check endpoint (never keyed; cheap SQLite probe; per-IP rate limit)
- `/api/ping` - Connectivity probe (never keyed; per-IP rate limit)

When **Require API keys** is off, the first four routes accept requests with or without a key: a valid matching-scope key is recorded; a bad key is ignored. When the switch is on, they return `401` without a valid key and `403` when the key scope does not match. `/api/health` and `/api/ping` never use keys. See [API Keys](../user-guide/settings/api-keys-settings.md) and [IP Allowlist](../user-guide/settings/ip-allowlist-settings.md).

### Usage Example (Session + CSRF) {/* #usage-example-session--csrf */}
For a same-origin request after login, the browser sends the session cookie automatically:

```typescript
const csrfResponse = await fetch('/api/csrf');
if (!csrfResponse.ok) throw new Error('Could not get a CSRF token');
const { token } = await csrfResponse.json();

const response = await fetch('/api/server-groups', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': token
  },
  body: JSON.stringify({ name: 'Office' })
});
if (!response.ok) throw new Error('Could not create the group');
```

## Authentication Endpoints {/* #authentication-endpoints */}

### Login - `/api/auth/login` {/* #login---apiauthlogin */}
- **Endpoint**: `/api/auth/login`
- **Method**: POST
- **Description**: Authenticates a user and creates a session. Supports account locking after failed attempts and password change requirements.
- **Authentication**: Send the pre-login session cookie and CSRF token from `/api/csrf`. No logged-in user is required.
- **Request Body**:
  ```json
  {
    "username": "admin",
    "password": "password123"
  }
  ```
- **Response** (success):
  ```json
  {
    "success": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "keyChanged": false
  }
  ```
- **Error Responses**: All error responses include `error` (English message) and `errorCode` (stable code for client-side translation).
  - `400`: Missing username or password — `errorCode: "REQUIRED_CREDENTIALS"`
  - `401`: Invalid username or password — `errorCode: "INVALID_CREDENTIALS"`
  - `403`: Account locked due to too many failed login attempts — `errorCode: "ACCOUNT_LOCKED"` (includes `lockedUntil`, `minutesRemaining`)
  - `500`: Internal server error — `errorCode: "INTERNAL_ERROR"`
  - `503`: Database not ready — `errorCode: "DATABASE_NOT_READY"`
- **Notes**:
  - Account is locked after 5 failed login attempts for 15 minutes
  - Failed login attempts are tracked and logged
  - Login replaces the pre-login session and sets a new `sessionId` cookie with a 90-day maximum age
  - If user has `mustChangePassword` flag set, they should be redirected to change password page
  - All login attempts (successful and failed) are logged to audit log

### Logout - `/api/auth/logout` {/* #logout---apiauthlogout */}
- **Endpoint**: `/api/auth/logout`
- **Method**: POST
- **Description**: Logs out the current user and destroys their session.
- **Authentication**: Requires valid session and CSRF token
- **Response** (success):
  ```json
  {
    "success": true,
    "message": "Logged out successfully",
    "successCode": "LOGGED_OUT"
  }
  ```
- **Error Responses**: Include `error` and `errorCode` for client-side translation.
  - `400`: No active session — `errorCode: "NO_ACTIVE_SESSION"`
  - `500`: Internal server error — `errorCode: "INTERNAL_ERROR"`
- **Notes**:
  - Session cookie is cleared in the response
  - Logout is logged to audit log
  - Session is immediately invalidated

### Get Current User - `/api/auth/me` {/* #get-current-user---apiauthme */}
- **Endpoint**: `/api/auth/me`
- **Method**: GET
- **Description**: Returns the current authenticated user information, or indicates if no user is logged in.
- **Authentication**: Requires valid session (but no logged-in user required)
- **Response** (authenticated):
  ```json
  {
    "authenticated": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "preferences": {
      "uiLocale": "en-GB",
      "theme": "system"
    }
  }
  ```
- **Response** (not authenticated):
  ```json
  {
    "authenticated": false,
    "user": null
  }
  ```
- **Error Responses**: Include `error` and `errorCode` for client-side translation.
  - `500`: Internal server error — `errorCode: "INTERNAL_ERROR"`
- **Notes**:
  - Can be called without a logged-in user (returns `authenticated: false`)
  - Useful for checking authentication status on page load
  - When signed in, `preferences` is the stored display and language object, or `null` if that user has not saved preferences yet

### Update User Preferences - `/api/user/preferences` {/* #update-user-preferences---apiuserpreferences */}
- **Endpoint**: `/api/user/preferences`
- **Method**: PATCH
- **Description**: Updates display and language preferences for the signed-in user. Unknown fields are ignored. Invalid known fields are rejected.
- **Authentication**: Requires a signed-in session and CSRF token
- **Request Body** (partial):
  ```json
  {
    "uiLocale": "de",
    "theme": "dark",
    "formatLocale": "en-GB"
  }
  ```
- **Response** (success):
  ```json
  {
    "preferences": {
      "uiLocale": "de",
      "theme": "dark",
      "formatLocale": "en-GB"
    }
  }
  ```
- **Error Responses**: Include `error` and `errorCode` for client-side translation.
  - `400`: Invalid preferences — `errorCode: "PREFERENCES_INVALID"`
  - `401`: Authentication required
  - `500`: Internal server error — `errorCode: "INTERNAL_ERROR"`
- **Notes**:
  - Reads and writes only the current user's `user.<userId>` configuration row
  - A missing row is created from defaults plus the supplied fields

### Change Password - `/api/auth/change-password` {/* #change-password---apiauthchange-password */}
- **Endpoint**: `/api/auth/change-password`
- **Method**: POST
- **Description**: Changes the password for the current authenticated user. If `mustChangePassword` is set, current password verification is skipped.
- **Authentication**: Requires valid session and CSRF token (logged-in user required)
- **Request Body**:
  ```json
  {
    "currentPassword": "old-password",
    "newPassword": "new-secure-password"
  }
  ```
  - `currentPassword`: Optional if `mustChangePassword` is true, required otherwise
  - `newPassword`: Required, must meet password policy requirements
- **Response** (success):
  ```json
  {
    "success": true,
    "message": "Password changed successfully",
    "successCode": "PASSWORD_CHANGED"
  }
  ```
- **Error Responses**: Include `error` and `errorCode` for client-side translation. Policy violation may include `validationErrors` (array of strings).
  - `400`: Missing new password — `errorCode: "NEW_PASSWORD_REQUIRED"`
  - `400`: Password policy violation — `errorCode: "POLICY_NOT_MET"` (may include `validationErrors`)
  - `400`: New password same as current — `errorCode: "NEW_PASSWORD_SAME_AS_CURRENT"`
  - `401`: Current password is incorrect — `errorCode: "CURRENT_PASSWORD_INCORRECT"`
  - `404`: User not found — `errorCode: "USER_NOT_FOUND"`
  - `500`: Internal server error — `errorCode: "INTERNAL_ERROR"`
- **Notes**:
  - New password must meet password policy requirements (length, complexity, etc.)
  - If `mustChangePassword` flag is set, current password verification is skipped
  - After successful password change, `mustChangePassword` flag is cleared
  - Password changes are logged to audit log
  - New password must be different from current password

### Check Admin Must Change Password - `/api/auth/admin-must-change-password` {/* #check-admin-must-change-password---apiauthadmin-must-change-password */}
- **Endpoint**: `/api/auth/admin-must-change-password`
- **Method**: GET
- **Description**: Checks if the admin user must change their password. This endpoint is public (no authentication required) as it only returns a boolean flag.
- **Response**:
  ```json
  {
    "mustChangePassword": false
  }
  ```
- **Error Responses**:
  - `500`: Internal server error (returns `mustChangePassword: false` on error to avoid showing tip if there's a database issue)
- **Notes**:
  - Public endpoint, no authentication required
  - Returns `false` if admin user doesn't exist
  - Used to determine if password change tip should be shown
  - On error, returns `false` to avoid showing tip if there's a database issue

### Get Password Policy - `/api/auth/password-policy` {/* #get-password-policy---apiauthpassword-policy */}
- **Endpoint**: `/api/auth/password-policy`
- **Method**: GET
- **Description**: Returns the current password policy configuration. This endpoint is public (no authentication required) as it's needed for frontend validation.
- **Response**:
  ```json
  {
    "minLength": 8,
    "requireUppercase": true,
    "requireLowercase": true,
    "requireNumbers": true,
    "requireSpecialChars": false
  }
  ```
- **Error Responses**: Include `error` and `errorCode` for client-side translation.
  - `500`: Failed to retrieve password policy — `errorCode: "POLICY_RETRIEVE_FAILED"`
- **Notes**:
  - Public endpoint, no authentication required
  - Used by frontend components to display password requirements and validate passwords before submission
  - Policy is configured via environment variables (`PWD_ENFORCE`, `PWD_MIN_LEN`)
  - Default password check (preventing use of default admin password) is always enforced regardless of policy settings

### Auth API error and success codes (i18n) {/* #auth-api-error-and-success-codes-i18n */}

Auth endpoints return a stable `errorCode` (and, on success, `successCode`) in addition to the human-readable `error` or `message` field. The `error` and `message` values are in English. Clients should use the codes to look up localized strings so that the UI displays messages in the user's selected language.

| Endpoint | Success code | Error codes |
|----------|--------------|-------------|
| `/api/auth/login` | — | `REQUIRED_CREDENTIALS`, `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `DATABASE_NOT_READY`, `INTERNAL_ERROR` |
| `/api/auth/logout` | `LOGGED_OUT` | `NO_ACTIVE_SESSION`, `INTERNAL_ERROR` |
| `/api/auth/me` | — | `INTERNAL_ERROR` |
| `/api/user/preferences` | — | `PREFERENCES_INVALID`, `INTERNAL_ERROR` |
| `/api/auth/change-password` | `PASSWORD_CHANGED` | `NEW_PASSWORD_REQUIRED`, `POLICY_NOT_MET`, `USER_NOT_FOUND`, `CURRENT_PASSWORD_INCORRECT`, `NEW_PASSWORD_SAME_AS_CURRENT`, `INTERNAL_ERROR` |
| `/api/auth/password-policy` | — | `POLICY_RETRIEVE_FAILED` |

### Error Responses {/* #error-responses */}
- `401 Unauthorized`: Invalid or missing session, expired session, or CSRF token validation failed
- `403 Forbidden`: CSRF token validation failed or operation not allowed

:::caution
 Don't expose the **duplistatus** server to the public internet. Use it in a secure network 
(e.g., local LAN protected by a firewall).

Exposing the **duplistatus** interface to the public
 internet without proper security measures could lead to unauthorized access.
:::
