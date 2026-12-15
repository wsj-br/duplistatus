# Authentifizierung & Sicherheit {/* #authentication--security */}

Die API verwendet eine Kombination aus sitzungsbasierter Authentifizierung und CSRF-Schutz für alle Schreibvorgänge in der Datenbank, um unbefugten Zugriff und potenzielle Denial-of-Service-Angriffe zu verhindern. Externe APIs, die von duplicati und Homepage verwendet werden, bleiben von CSRF ausgenommen. Sie können optional einen API-Schlüssel mit Bereichsbeschränkung und/oder eine IP-Zulassungsliste erfordern (beide standardmäßig Aus). `/api/upload` verfügt zudem über eine konfigurierbare Begrenzung der Body-Größe und eine Ratenbegrenzung.

## Sitzungsbasierte Authentifizierung {/* #session-based-authentication */}

Geschützte Endpunkte erfordern ein gültiges Sitzungscookie und ein CSRF-Token. Das Sitzungssystem bietet eine sichere Authentifizierung für alle geschützten Vorgänge.

### Sitzungsverwaltung {/* #session-management */}
1. **Sitzung erstellen**: POST an `/api/session`, um eine neue Sitzung zu erstellen
2. **CSRF-Token abrufen**: GET `/api/csrf`, um ein CSRF-Token für die Sitzung zu erhalten
3. **In Anfragen einfügen**: Senden Sie das Sitzungscookie und das CSRF-Token mit geschützten Anfragen
4. **Sitzung validieren**: GET `/api/session`, um zu prüfen, ob die Sitzung noch gültig ist
5. **Sitzung löschen**: DELETE `/api/session`, um sich abzumelden und die Sitzung zu löschen

### CSRF-Schutz {/* #csrf-protection */}
Alle zustandsändernden Vorgänge erfordern ein gültiges CSRF-Token, das mit der aktuellen Sitzung übereinstimmt. Das CSRF-Token muss für geschützte Endpunkte im `X-CSRF-Token`-Header enthalten sein.

### Geschützte Endpunkte {/* #protected-endpoints */}
Alle Endpunkte, die Datenbankdaten ändern, erfordern eine Sitzungsauthentifizierung und ein CSRF-Token:

- **Server-Verwaltung**: `/api/servers/:id` (PATCH, DELETE), `/api/servers/:id/server-url` (PATCH), `/api/servers/:id/password` (PATCH, GET)
- **Konfigurationsverwaltung**: `/api/configuration/email` (GET, POST, DELETE), `/api/configuration/unified` (GET), `/api/configuration/ntfy` (GET), `/api/configuration/notifications` (GET, POST), `/api/configuration/backup-settings` (POST), `/api/configuration/templates` (POST), `/api/configuration/overdue-tolerance` (GET, POST), `/api/configuration/daily-summary` (GET, POST), `/api/configuration/daily-summary/send` (POST), `/api/configuration/daily-summary/retry` (POST), `/api/configuration/daily-summary/preview` (POST)
- **Benachrichtigungssystem**: `/api/notifications/test` (POST), `/api/notifications/preview` (POST), `/api/notification-channel-alerts` (GET, POST) - Administrator erforderlich; POST erfordert zudem ein CSRF-Token
- **Cron-Konfiguration**: `/api/cron-config` (GET, POST)
- **Cron-Proxy**: `/api/cron/*` (GET, POST) - leitet Anfragen an den Cron-Dienst weiter. POST erfordert einen Admin. Der Cron-Prozess bindet standardmäßig an `127.0.0.1`; das Ändern von Cron-Dienst-Routen erfordert `X-Cron-Service-Secret`, wenn `CRON_SERVICE_SECRET` gesetzt ist.
- **Sitzungsverwaltung**: `/api/session` (POST, GET, DELETE), `/api/csrf` (GET)
- **Diagrammdaten**: `/api/chart-data/*` (GET)
- **Dashboard**: `/api/dashboard` (GET)
- **Server-Details**: `/api/servers` (GET), `/api/servers/:id` (GET), `/api/detail/:serverId` (GET)
- **Überwachungsprotokoll**: `/api/audit-log` (GET), `/api/audit-log/download` (GET), `/api/audit-log/filters` (GET), `/api/audit-log/retention` (PATCH), `/api/audit-log/cleanup` (POST) - Admin für Schreibvorgänge erforderlich
- **Benutzerverwaltung**: `/api/users` (GET, POST, PATCH, DELETE) - Admin erforderlich
- **Datenbankverwaltung**: `/api/database/backup` (GET), `/api/database/restore` (POST) - Admin erforderlich
- **Anwendungsprotokolle**: `/api/application-logs` (GET), `/api/application-logs/export` (GET) - Admin erforderlich
- **Sicherungssammlung**: `/api/backups/collect` (POST) - erfordert Sitzung und CSRF-Token
- **Synchronisierung des Sicherungsplans**: `/api/backups/sync-schedule` (POST) - erfordert Sitzung und CSRF-Token
- **Überfällig-Prüfung**: `/api/notifications/check-overdue` (POST) - erfordert Sitzung und CSRF-Token
- **Überfällige Zeitstempel löschen**: `/api/notifications/clear-overdue-timestamps` (POST) - erfordert Sitzung und CSRF-Token

### Externe Endpunkte {/* #external-endpoints */}
Diese Routen verwenden keine Sitzungscookies oder CSRF. Die Authentifizierung ist optional und wird in den Einstellungen konfiguriert:

- `/api/upload` - Hochladen von Sicherungsdaten von duplicati (Schlüssel mit Hochladen-Bereich, Größen- und Ratenbegrenzungen)
- `/api/lastbackup/:serverId` - Status der letzten Sicherung (Schlüssel mit Lesen-Bereich)
- `/api/lastbackups/:serverId` - Status der letzten Sicherungen (Schlüssel mit Lesen-Bereich)
- `/api/summary` - Zusammenfassende Daten (Schlüssel mit Lesen-Bereich)
- `/api/health` - Endpunkt zur Statusprüfung (kein Schlüssel erforderlich; einfache SQLite-Abfrage; Ratenbegrenzung pro IP)
- `/api/ping` - Konnektivitätsprüfung (kein Schlüssel erforderlich; Ratenbegrenzung pro IP)

Wenn **API-Schlüssel erforderlich** auf Aus steht, akzeptieren die ersten vier Routen Anfragen mit oder ohne Schlüssel: Ein gültiger Schlüssel mit passendem Bereich wird protokolliert; ein ungültiger Schlüssel wird ignoriert. Wenn der Schalter auf Ein steht, geben sie `401` ohne gültigen Schlüssel zurück und `403`, wenn der Schlüsselbereich nicht übereinstimmt. `/api/health` und `/api/ping` verwenden niemals Schlüssel. Siehe [API-Schlüssel](../user-guide/settings/api-keys-settings.md) und [IP-Zulassungsliste](../user-guide/settings/ip-allowlist-settings.md).

### Verwendungsbeispiel (Sitzung + CSRF) {/* #usage-example-session--csrf */}

```typescript
// 1. Create session
const sessionResponse = await fetch('/api/session', { method: 'POST' });
const { sessionId } = await sessionResponse.json();

// 2. Get CSRF token
const csrfResponse = await fetch('/api/csrf', {
  headers: { 'Cookie': `session=${sessionId}` }
});
const { csrfToken } = await csrfResponse.json();

// 3. Make protected request
const response = await fetch('/api/servers/server-id', {
  method: 'PATCH',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': csrfToken,
    'Cookie': `session=${sessionId}`
  },
  body: JSON.stringify({
    alias: 'Updated Server Name',
    note: 'Updated notes'
  })
});
```

## Authentifizierungs-Endpunkte {/* #authentication-endpoints */}

### Login - `/api/auth/login` {/* #login---apiauthlogin */}
- **Endpoint**: `/api/auth/login`
- **Method**: POST
- **Beschreibung**: Authentifiziert einen Benutzer und erstellt eine Sitzung. Unterstützt Kontosperrung nach fehlgeschlagenen Versuchen und Anforderungen zur Passwortänderung.
- **Authentifizierung**: Erfordert eine gültige Sitzung und ein CSRF-Token (aber keinen angemeldeten Benutzer)
- **Request Body**:

  ```json
  {
    "username": "admin",
    "password": "password123"
  }
  ```

- **Antwort** (Erfolgreich):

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

- **Fehlerantworten**: Alle Fehlerantworten enthalten `error` (englische Nachricht) und `errorCode` (stabiler Code für clientseitige Übersetzung).
  - `400`: Fehlender Benutzername oder Passwort — `errorCode: "REQUIRED_CREDENTIALS"`
  - `401`: Ungültiger Benutzername oder Passwort — `errorCode: "INVALID_CREDENTIALS"`
  - `403`: Konto aufgrund zu vieler fehlgeschlagener Anmeldeversuche gesperrt — `errorCode: "ACCOUNT_LOCKED"` (enthält `lockedUntil`, `minutesRemaining`)
  - `500`: Interner Serverfehler — `errorCode: "INTERNAL_ERROR"`
  - `503`: Datenbank nicht bereit — `errorCode: "DATABASE_NOT_READY"`
- **Hinweise**:
  - Konto wird nach 5 fehlgeschlagenen Anmeldeversuchen für 15 Minuten gesperrt
  - Fehlgeschlagene Anmeldeversuche werden nachverfolgt und protokolliert
  - Sitzungs-Cookie wird automatisch in der Antwort gesetzt
  - Wenn für den Benutzer das Flag `mustChangePassword` gesetzt ist, sollte er zur Seite Passwort ändern weitergeleitet werden
  - Alle Anmeldeversuche (erfolgreich und fehlgeschlagen) werden im Überwachungsprotokoll protokolliert

### Abmelden - `/api/auth/logout` {/* #logout---apiauthlogout */}
- **Endpoint**: `/api/auth/logout`
- **Method**: POST
- **Beschreibung**: Meldet den aktuellen Benutzer ab und zerstört dessen Sitzung.
- **Authentifizierung**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Antwort** (Erfolgreich):

  ```json
  {
    "success": true,
    "message": "Logged out successfully",
    "successCode": "LOGGED_OUT"
  }
  ```

- **Fehlerantworten**: Enthalten `error` und `errorCode` für clientseitige Übersetzung.
  - `400`: Keine aktive Sitzung — `errorCode: "NO_ACTIVE_SESSION"`
  - `500`: Interner Serverfehler — `errorCode: "INTERNAL_ERROR"`
- **Hinweise**:
  - Sitzungs-Cookie wird in der Antwort gelöscht
  - Abmeldung wird im Überwachungsprotokoll protokolliert
  - Sitzung wird sofort ungültig gemacht

### Aktuellen Benutzer abrufen - `/api/auth/me` {/* #get-current-user---apiauthme */}
- **Endpoint**: `/api/auth/me`
- **Method**: GET
- **Beschreibung**: Gibt die Informationen des aktuell authentifizierten Benutzers zurück oder zeigt an, ob kein Benutzer angemeldet ist.
- **Authentifizierung**: Erfordert eine gültige Sitzung (aber kein angemeldeter Benutzer erforderlich)
- **Antwort** (authentifiziert):

  ```json
  {
    "authenticated": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    }
  }
  ```

- **Antwort** (nicht authentifiziert):

  ```json
  {
    "authenticated": false,
    "user": null
  }
  ```

- **Fehlerantworten**: Enthalten `error` und `errorCode` für clientseitige Übersetzung.
  - `500`: Interner Serverfehler — `errorCode: "INTERNAL_ERROR"`
- **Hinweise**:
  - Kann ohne angemeldeten Benutzer aufgerufen werden (gibt `authenticated: false` zurück)
  - Nützlich zum Prüfen des Authentifizierungsstatus beim Laden der Seite

### Passwort ändern - `/api/auth/change-password` {/* #change-password---apiauthchange-password */}
- **Endpoint**: `/api/auth/change-password`
- **Method**: POST
- **Beschreibung**: Ändert das Passwort für den aktuell authentifizierten Benutzer. Wenn `mustChangePassword` gesetzt ist, wird die Überprüfung des aktuellen Passworts übersprungen.
- **Authentifizierung**: Erfordert eine gültige Sitzung und ein CSRF-Token (angemeldeter Benutzer erforderlich)
- **Request Body**:

  ```json
  {
    "currentPassword": "old-password",
    "newPassword": "new-secure-password"
  }
  ```

- `currentPassword`: Optional, wenn `mustChangePassword` wahr ist, andernfalls erforderlich
  - `newPassword`: Erforderlich, muss die Passwortrichtlinien erfüllen
- **Antwort** (Erfolgreich):

  ```json
  {
    "success": true,
    "message": "Password changed successfully",
    "successCode": "PASSWORD_CHANGED"
  }
  ```

- **Fehlerantworten**: Enthalten `error` und `errorCode` für clientseitige Übersetzung. Richtlinienverstoß kann `validationErrors` (Array von Strings) enthalten.
  - `400`: Fehlendes neues Passwort — `errorCode: "NEW_PASSWORD_REQUIRED"`
  - `400`: Verstoß gegen Passwortrichtlinie — `errorCode: "POLICY_NOT_MET"` (kann `validationErrors` enthalten)
  - `400`: Neues Passwort entspricht dem aktuellen — `errorCode: "NEW_PASSWORD_SAME_AS_CURRENT"`
  - `401`: Aktuelles Passwort ist falsch — `errorCode: "CURRENT_PASSWORD_INCORRECT"`
  - `404`: Benutzer nicht gefunden — `errorCode: "USER_NOT_FOUND"`
  - `500`: Interner Serverfehler — `errorCode: "INTERNAL_ERROR"`
- **Hinweise**:
  - Neues Passwort muss die Passwortrichtlinien erfüllen (Länge, Komplexität usw.)
  - Wenn das Flag `mustChangePassword` gesetzt ist, wird die Überprüfung des aktuellen Passworts übersprungen
  - Nach erfolgreicher Passwortänderung wird das Flag `mustChangePassword` gelöscht
  - Passwortänderungen werden im Überwachungsprotokoll protokolliert
  - Neues Passwort muss sich vom aktuellen Passwort unterscheiden

### Prüfen, ob Administrator Passwortänderung erforderlich - `/api/auth/admin-must-change-password` {/* #check-admin-must-change-password---apiauthadmin-must-change-password */}
- **Endpunkt**: `/api/auth/admin-must-change-password`
- **Methode**: GET
- **Beschreibung**: Prüft, ob der Administrator sein Passwort ändern muss. Dieser Endpunkt ist öffentlich (keine Authentifizierung erforderlich), da er nur ein boolesches Flag zurückgibt.
- **Antwort**:

  ```json
  {
    "mustChangePassword": false
  }
  ```

- **Fehlerantworten**:
  - `500`: Interner Serverfehler (gibt `mustChangePassword: false` bei Fehlern zurück, um die Anzeige von Hinweisen bei Datenbankproblemen zu vermeiden)
- **Hinweise**:
  - Öffentlicher Endpunkt, keine Authentifizierung erforderlich
  - Gibt `false` zurück, wenn der Administrator nicht existiert
  - Wird verwendet, um zu bestimmen, ob der Hinweis zur Passwortänderung angezeigt werden soll
  - Gibt bei Fehlern `false` zurück, um die Anzeige von Hinweisen bei Datenbankproblemen zu vermeiden

### Passwortrichtlinie abrufen - `/api/auth/password-policy` {/* #get-password-policy---apiauthpassword-policy */}
- **Endpunkt**: `/api/auth/password-policy`
- **Methode**: GET
- **Beschreibung**: Gibt die aktuelle Konfiguration der Passwortrichtlinie zurück. Dieser Endpunkt ist öffentlich (keine Authentifizierung erforderlich), da er für die Frontend-Validierung benötigt wird.
- **Antwort**:

  ```json
  {
    "minLength": 8,
    "requireUppercase": true,
    "requireLowercase": true,
    "requireNumbers": true,
    "requireSpecialChars": false
  }
  ```

- **Fehlerantworten**: Beinhaltet `error` und `errorCode` für die clientseitige Übersetzung.
  - `500`: Abrufen der Passwortrichtlinie Fehlgeschlagen — `errorCode: "POLICY_RETRIEVE_FAILED"`
- **Hinweise**:
  - Öffentlicher Endpunkt, keine Authentifizierung erforderlich
  - Wird von Frontend-Komponenten verwendet, um Passwortanforderungen anzuzeigen und Passwörter vor dem Absenden zu validieren
  - Die Richtlinie wird über Umgebungsvariablen konfiguriert (`PWD_ENFORCE`, `PWD_MIN_LEN`)
  - Die Standard-Passwortprüfung (Verhinderung der Verwendung des Standard-Passworts für den Admin) wird unabhängig von den Einstellungen der Richtlinie immer erzwungen

### Auth API Fehler- und Erfolgs-Codes (i18n) {/* #auth-api-error-and-success-codes-i18n */}

Auth-Endpunkte geben einen stabilen `errorCode` (und bei Erfolg `successCode`) zusätzlich zum menschenlesbaren Feld `error` oder `message` zurück. Die Werte `error` und `message` sind auf Englisch. Clients sollten die Codes verwenden, um lokalisierte Zeichenfolgen nachzuschlagen, damit die Benutzeroberfläche Meldungen in der vom Benutzer ausgewählten Sprache anzeigt.

| Endpunkt | Erfolgs-Code | Fehler-Codes |
|----------|--------------|-------------|
| `/api/auth/login` | — | `REQUIRED_CREDENTIALS`, `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `DATABASE_NOT_READY`, `INTERNAL_ERROR` |
| `/api/auth/logout` | `LOGGED_OUT` | `NO_ACTIVE_SESSION`, `INTERNAL_ERROR` |
| `/api/auth/me` | — | `INTERNAL_ERROR` |
| `/api/auth/change-password` | `PASSWORD_CHANGED` | `NEW_PASSWORD_REQUIRED`, `POLICY_NOT_MET`, `USER_NOT_FOUND`, `CURRENT_PASSWORD_INCORRECT`, `NEW_PASSWORD_SAME_AS_CURRENT`, `INTERNAL_ERROR` |
| `/api/auth/password-policy` | — | `POLICY_RETRIEVE_FAILED` |

### Fehlerantworten {/* #error-responses */}
- `401 Unauthorized`: Ungültige oder fehlende Sitzung, abgelaufene Sitzung oder CSRF-Token-Validierung Fehlgeschlagen
- `403 Forbidden`: CSRF-Token-Validierung Fehlgeschlagen oder Vorgang nicht zulässig

:::caution
 Setzen Sie den **duplistatus** Server nicht dem öffentlichen Internet aus. Verwenden Sie ihn in einem sicheren Netzwerk 
(z. B. lokales LAN, das durch eine Firewall geschützt ist).

Das Aussetzen der **duplistatus** Schnittstelle gegenüber dem öffentlichen
 Internet ohne angemessene Sicherheitsmaßnahmen könnte zu unbefugtem Zugriff führen.
:::
