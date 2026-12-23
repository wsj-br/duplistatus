# Cron-Dienstverwaltung {/* #cron-service-management */}

## Cron-Konfiguration abrufen - `/api/cron-config` {/* #get-cron-configuration---apicron-config */}
- **Endpoint**: `/api/cron-config`
- **Method**: GET
- **Beschreibung**: Ruft die aktuelle Cron-Dienstkonfiguration ab.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Response**:

  ```json
  {
    "cronExpression": "*/10 * * * *",
    "enabled": true
  }
  ```

- **Fehler**: 
  - `500`: Fehler beim Abrufen der Cron-Konfiguration
- **Hinweise**:
  - Gibt die aktuelle Cron-Dienstkonfiguration zurück
  - Enthält Cron-Ausdruck und Aktiviert-Status
  - Wird für die Cron-Dienstverwaltung verwendet

## Cron-Konfiguration aktualisieren - `/api/cron-config` {/* #update-cron-configuration---apicron-config */}
- **Endpoint**: `/api/cron-config`
- **Method**: POST
- **Beschreibung**: Aktualisiert die Cron-Dienstkonfiguration.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "interval": "10min"
  }
  ```

- **Antwort**:

  ```json
  {
    "success": true
  }
  ```

- **Verfügbare Intervalle**: `"disabled"`, `"1min"`, `"5min"`, `"10min"`, `"15min"`, `"20min"`, `"30min"`, `"1hour"`, `"2hours"`
- **Fehler**:
  - `400`: Intervall ist erforderlich
  - `500`: Fehler beim Aktualisieren der Cron-Konfiguration
- **Hinweise**:
  - Aktualisiert die Cron-Dienstkonfiguration
  - Validiert das Intervall anhand der zulässigen Optionen
  - Beeinflusst die Häufigkeit für Überfälliges Backup Prüfen

## Cron-Dienst-Proxy - `/api/cron/*` {/* #cron-service-proxy---apicron */}
- **Endpoint**: `/api/cron/*`
- **Method**: GET, POST
- **Beschreibung**: Leitet Anfragen an den Cron-Dienst weiter. Dieser Endpunkt leitet Alle Anfragen an den Cron-Dienst weiter, der auf einem separaten Port läuft.
- **Authentifizierung**: Erfordert eine gültige Sitzung und ein CSRF-Token. GET ist für authentifizierte Benutzer zulässig; POST (Start/Stopp/Auslösen/Neu laden) erfordert einen Administrator.
- **Parameter**:
  - `*`: Jeder Pfad, der an den Cron-Dienst weitergeleitet wird
- **Antwort**: Abhängig vom aufgerufenen Cron-Dienst-Endpunkt
- **Fehler** (503):

  ```json
  {
    "error": "Cron service is not running",
    "message": "The cron service is not available. Please start it with: npm run cron:start"
  }
  ```

- **Hinweise**:
  - Leitet Anfragen an den Cron-Dienst unter `127.0.0.1` weiter
  - Leitet `CRON_SERVICE_SECRET` als `X-Cron-Service-Secret` weiter, sofern festgelegt
  - Gibt 503 zurück, wenn der Cron-Dienst nicht verfügbar ist
  - Unterstützt sowohl GET- als auch POST-Methoden
  - Wird für die Verwaltung des Cron-Dienstes über die Weboberfläche verwendet
  - `POST /trigger/daily-summary-dispatch` wird vom Cron-Dienst abgelehnt; verwenden Sie stattdessen `/api/configuration/daily-summary/send`
  - `POST /trigger/database-compact` führt die wöchentliche Komprimierung sofort aus (verwaiste Backups/Server, Benachrichtigungs-Einstellungen und verbleibende Benutzer-Präferenzzeilen sowie SQLite `VACUUM`)
