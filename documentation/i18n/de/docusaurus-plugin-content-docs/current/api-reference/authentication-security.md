# Authentifizierung & Sicherheit {/* #authentication--security */}

Anwendung-APIs verwenden sitzungsbasierte Authentifizierung und schützen authentifizierte Schreibvorgänge mit CSRF-Tokens. Externe APIs, die von duplicati und Homepage verwendet werden, nutzen keine Sitzungen oder CSRF-Tokens. Sie können einen bereichsbezogenen API-Schlüssel, eine IP-Zulassungsliste oder beides erfordern. Standardmäßig ist keines von beidem erforderlich. `/api/upload` verfügt zudem über eine konfigurierbare Obergrenze für die Body-Größe und eine Ratenbegrenzung.

## Sitzungsbasierte Authentifizierung {/* #session-based-authentication */}

Geschützte GET-Anfragen erfordern ein authentifiziertes Sitzungscookie, aber kein CSRF-Token. Geschützte Schreibvorgänge erfordern ebenfalls ein CSRF-Token. Eine authentifizierte Sitzung läuft 90 Tage nach der Anmeldung ab. Aktivitäts- und CSRF-Aktualisierungen verlängern die serverseitige Ablaufzeit nicht. Produktionsstart und Datenbankwiederherstellung löschen vorhandene Sitzungen. Das Kontrollkästchen **Angemeldet bleiben** speichert nur den Benutzernamen im Browser.

### Session Management {/* #session-management */}
1. **Start a session**: GET `/api/csrf`, um ein Token und ein Pre-Login-Sitzungs-Cookie zu erhalten.
2. **Log in**: POST-Anmeldedaten an `/api/auth/login` mit dem Cookie und dem `X-CSRF-Token`-Header senden. Behalten Sie das neue `sessionId`-Cookie, das nach der Anmeldung zurückgegeben wird.
3. **Use protected APIs**: Senden Sie das neue Cookie. Für Schreibvorgänge rufen Sie nach der Anmeldung ein Token von `/api/csrf` ab und fügen es in `X-CSRF-Token` ein.
4. **Check or end the session**: GET `/api/auth/me` für den authentifizierten Benutzer oder POST an `/api/auth/logout` mit dem Cookie und dem Token, um sich abzumelden.

### CSRF Protection {/* #csrf-protection */}
Für geschützte Schreibvorgänge übergeben Sie das Token für die aktuelle Sitzung im `X-CSRF-Token`-Header. Fordern Sie nach der Anmeldung ein neues Token an, da die Anmeldung die Pre-Login-Sitzung ersetzt.

### Protected Endpoints {/* #protected-endpoints */}
Beispiele für authentifizierte Anwendungs-API-Routen:

- **Server Management**: `/api/servers/:id` (PATCH, DELETE), `/api/servers/:id/server-url` (PATCH), `/api/servers/:id/password` (PATCH, GET)
- **Servergruppen**: `/api/server-groups` (GET, POST) sowie [group administration routes](administration-apis.md#server-groups---apiserver-groups)
- **Configuration Management**: `/api/configuration/email` (GET, POST, DELETE), `/api/configuration/unified` (GET), `/api/configuration/ntfy` (GET), `/api/configuration/notifications` (GET, POST), `/api/configuration/backup-settings` (POST), `/api/configuration/templates` (POST), `/api/configuration/overdue-tolerance` (GET, POST), `/api/configuration/daily-summary` (GET, POST), `/api/configuration/daily-summary/send` (POST), `/api/configuration/daily-summary/retry` (POST), `/api/configuration/daily-summary/preview` (POST)
- **Notification System**: `/api/notifications/test` (POST), `/api/notifications/preview` (POST), `/api/notification-channel-alerts` (GET, POST) – Administrator erforderlich; POST erfordert zudem ein CSRF-Token
- **Cron Configuration**: `/api/cron-config` (GET, POST)
- **Cron Proxy**: `/api/cron/*` (GET, POST) – leitet Anfragen an den Cron-Dienst weiter. POST erfordert einen Administrator. Der Cron-Prozess bindet standardmäßig an `127.0.0.1`; das Ändern von Cron-Dienst-Routen erfordert `X-Cron-Service-Secret`, wenn `CRON_SERVICE_SECRET` festgelegt ist.
- **Group Daily Summaries**: `/api/configuration/daily-summary/group-reports` (GET, POST) sowie [group report administration routes](configuration-apis.md#group-summaries---apiconfigurationdaily-summarygroup-reports)
- **Chart Data**: `/api/chart-data/*` (GET)
- **Dashboard**: `/api/dashboard` (GET)
- **Server Details**: `/api/servers` (GET), `/api/servers/:id` (GET), `/api/detail/:serverId` (GET)
- **Überwachungsprotokoll**: `/api/audit-log` (GET), `/api/audit-log/download` (GET), `/api/audit-log/filters` (GET), `/api/audit-log/retention` (PATCH), `/api/audit-log/cleanup` (POST) – Admin für Schreibvorgänge erforderlich
- **Benutzerverwaltung**: `/api/users` (GET, POST, PATCH, DELETE) – Admin erforderlich
- **Datenbankverwaltung**: `/api/database/backup` (GET), `/api/database/restore` (POST) – Admin erforderlich
- **Anwendungsprotokolle**: `/api/application-logs` (GET), `/api/application-logs/export` (GET) – Admin erforderlich
- **Sicherungssammlung**: `/api/backups/collect` (POST) – erfordert Sitzungs- und CSRF-Token
- **Server-Einrichtung**: `/api/servers/setup` (POST) – erfordert Admin-Sitzung und CSRF-Token
- **Synchronisierung des Sicherungsplans**: `/api/backups/sync-schedule` (POST) – erfordert Sitzungs- und CSRF-Token
- **Überfällig-Prüfung**: `/api/notifications/check-overdue` (POST) – erfordert Sitzungs- und CSRF-Token
- **Überfällige Zeitstempel löschen**: `/api/notifications/clear-overdue-timestamps` (POST) – erfordert Sitzungs- und CSRF-Token

### Externe Endpunkte {/* #external-endpoints */}
Diese Routen verwenden keine Sitzungscookies oder CSRF. Die Authentifizierung ist optional und wird in den Einstellungen konfiguriert:

- `/api/upload` - Hochladen von Sicherungsdaten von duplicati (Schlüssel mit Hochladen-Bereich, Größen- und Ratenbegrenzungen)
- `/api/lastbackup/:serverId` - Status der letzten Sicherung (Schlüssel mit Lesen-Bereich)
- `/api/lastbackups/:serverId` - Status der letzten Sicherungen (Schlüssel mit Lesen-Bereich)
- `/api/summary` - Zusammenfassende Daten (Schlüssel mit Lesen-Bereich)
- `/api/health` - Endpunkt zur Statusprüfung (kein Schlüssel erforderlich; einfache SQLite-Abfrage; Ratenbegrenzung pro IP)
- `/api/ping` - Konnektivitätsprüfung (kein Schlüssel erforderlich; Ratenbegrenzung pro IP)

Wenn **API-Schlüssel erforderlich** auf Aus steht, akzeptieren die ersten vier Routen Anfragen mit oder ohne Schlüssel: Ein gültiger Schlüssel mit passendem Bereich wird protokolliert; ein ungültiger Schlüssel wird ignoriert. Wenn der Schalter auf Ein steht, geben sie `401` ohne gültigen Schlüssel zurück und `403`, wenn der Schlüsselbereich nicht übereinstimmt. `/api/health` und `/api/ping` verwenden niemals Schlüssel. Siehe [API-Schlüssel](../user-guide/settings/api-keys-settings.md) und [IP-Zulassungsliste](../user-guide/settings/ip-allowlist-settings.md).

### Usage Example (Session + CSRF) {/* #usage-example-session--csrf */}
Für eine Same-Origin-Anfrage nach der Anmeldung sendet der Browser das Sitzungs-Cookie automatisch:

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

## Authentifizierungs-Endpunkte {/* #authentication-endpoints */}

### Login - `/api/auth/login` {/* #login---apiauthlogin */}
- **Endpoint**: `/api/auth/login`
- **Method**: POST
- **Beschreibung**: Authentifiziert einen Benutzer und erstellt eine Sitzung. Unterstützt Kontosperrung nach fehlgeschlagenen Versuchen und Anforderungen zur Passwortänderung.
- **Authentication**: Senden Sie das Pre-Login-Sitzungs-Cookie und das CSRF-Token von `/api/csrf`. Es ist kein angemeldeter Benutzer erforderlich.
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

- **Fehlerantworten**: Alle Fehlerantworten enthalten `error` (englische Nachricht) und `errorCode` (Stabil-Code für clientseitige Übersetzung).
  - `400`: Fehlender Benutzername oder Passwort — `errorCode: "REQUIRED_CREDENTIALS"`
  - `401`: Ungültiger Benutzername oder Passwort — `errorCode: "INVALID_CREDENTIALS"`
  - `403`: Konto aufgrund zu vieler Fehlgeschlagen Anmeldeversuche gesperrt — `errorCode: "ACCOUNT_LOCKED"` (enthält `lockedUntil`, `minutesRemaining`)
  - `500`: Interner Serverfehler — `errorCode: "INTERNAL_ERROR"`
  - `503`: Datenbank nicht bereit — `errorCode: "DATABASE_NOT_READY"`
- **Hinweise**:
  - Das Konto wird nach 5 Fehlgeschlagen Anmeldeversuchen für 15 Minuten Gesperrt
  - Fehlgeschlagen Anmeldeversuche werden nachverfolgt und protokolliert
  - Die Anmeldung ersetzt die Sitzung vor der Anmeldung und setzt ein neues `sessionId`-Cookie mit einem maximalen Alter von 90 Tagen
  - Wenn für den Benutzer das Flag `mustChangePassword` gesetzt ist, sollte er auf die Seite Passwort ändern weitergeleitet werden
  - Alle Anmeldeversuche (erfolgreich und Fehlgeschlagen) werden im Überwachungsprotokoll protokolliert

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
    },
    "preferences": {
      "uiLocale": "en-GB",
      "theme": "system"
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

- **Fehler**: Enthalten `error` und `errorCode` für die clientseitige Übersetzung.
  - `500`: Interner Serverfehler — `errorCode: "INTERNAL_ERROR"`
- **Hinweise**:
  - Kann ohne angemeldeten Benutzer aufgerufen werden (gibt `authenticated: false` zurück)
  - Nützlich zum Überprüfen des Authentifizierungsstatus beim Laden der Seite
  - Wenn angemeldet, ist `preferences` das gespeicherte Anzeige- und Sprachobjekt oder `null`, falls dieser Benutzer noch keine Einstellungen gespeichert hat

### Benutzerpräferenzen aktualisieren - `/api/user/preferences` {/* #update-user-preferences---apiuserpreferences */}
- **Endpunkt**: `/api/user/preferences`
- **Methode**: PATCH
- **Beschreibung**: Aktualisiert die Anzeige- und Spracheinstellungen für den angemeldeten Benutzer. Unbekannte Felder werden ignoriert. Ungültige bekannte Felder werden abgelehnt.
- **Authentifizierung**: Erfordert eine angemeldete Sitzung und einen CSRF-Token
- **Anforderungstext** (teilweise):

  ```json
  {
    "uiLocale": "de",
    "theme": "dark",
    "formatLocale": "en-GB"
  }
  ```

- **Antwort** (Erfolgreich):

  ```json
  {
    "preferences": {
      "uiLocale": "de",
      "theme": "dark",
      "formatLocale": "en-GB"
    }
  }
  ```

- **Fehler**: Enthalten `error` und `errorCode` für die clientseitige Übersetzung.
  - `400`: Ungültige Präferenzen — `errorCode: "PREFERENCES_INVALID"`
  - `401`: Authentifizierung erforderlich
  - `500`: Interner Serverfehler — `errorCode: "INTERNAL_ERROR"`
- **Hinweise**:
  - Liest und schreibt nur die `user.<userId>`-Konfigurationszeile des aktuellen Benutzers
  - Eine fehlende Zeile wird aus den Standardwerten zuzüglich der bereitgestellten Felder erstellt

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
| `/api/user/preferences` | — | `PREFERENCES_INVALID`, `INTERNAL_ERROR` |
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
