# Benachrichtigungssystem {/* #notification-system */}

## Test-Benachrichtigung - `/api/notifications/test` {/* #test-notification---apinotificationstest */}
- **Endpoint**: `/api/notifications/test`
- **Method**: POST
- **Description**: Sendet Test-Benachrichtigungen (einfach, vorlagenbasiert oder E-Mail), um die Benachrichtigungskonfiguration zu prüfen.
- **Authentication**: Erfordert eine Administrator-Sitzung und ein CSRF-Token
- **Request Body**:
  Für einfachen Test:

    ```json
    {
      "type": "simple",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      }
    }
    ```

Für Vorlagentest:

    ```json
    {
      "type": "template",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      },
      "template": {
        "title": "Test Title",
        "message": "Test message with {variable}",
        "priority": "default",
        "tags": "test"
      }
    }
    ```

Für E-Mail-Test:

    ```json
    {
      "type": "email"
    }
    ```

- **Response**:
  Für einfachen Test:

  ```json
  {
    "message": "Test notification sent successfully"
  }
  ```

Für Vorlagentest:

  ```json
  {
    "success": true,
    "message": "Test notifications sent successfully via NTFY and Email",
    "channels": ["NTFY", "Email"]
  }
  ```

Für E-Mail-Test:

  ```json
  {
    "message": "Test email sent successfully"
  }
  ```

Der Inhalt der Test-E-Mail zeigt:
  - SMTP-Server-Hostname und Port
  - Verbindungstyp (Einfaches SMTP, STARTTLS oder Direktes SSL/TLS)
  - Status der SMTP-Authentifizierungsanforderung
  - Benutzername (wird nur angezeigt, wenn eine Authentifizierung erforderlich ist)
  - Empfänger-E-Mail
  - Absenderadresse und Name des Absenders, der für die E-Mail verwendet wird
  - Zeitstempel des Tests
- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder ungültiges CSRF-Token
  - `400`: NTFY-Konfiguration ist erforderlich, Konfiguration ist ungültig oder E-Mail ist nicht konfiguriert
  - `500`: Test-Benachrichtigung konnte nicht gesendet werden mit Fehlerdetails
- **Notes**:
  - Unterstützt einfache Testmeldungen, vorlagenbasierte Benachrichtigungen und E-Mail-Tests
  - Vorlagentests verwenden Beispieldaten, um Vorlagenvariablen zu ersetzen
  - Enthält einen Zeitstempel in der Testmeldung
  - NTFY-Tests verwenden die gespeicherte NTFY-Konfiguration; eine vom Client bereitgestellte NTFY-URL wird nicht verwendet
  - Verwendet das Feld `accessToken` für die Authentifizierung, wenn gespeichert
  - Bei Vorlagentests werden Benachrichtigungen sowohl an NTFY als auch per E-Mail gesendet (falls konfiguriert)
  - E-Mail-Tests erfordern eine eingerichtete SMTP-Konfiguration
  - Der Test-E-Mail-Endpunkt leert den Anforderungscache, bevor die SMTP-Konfiguration gelesen wird, wodurch sichergestellt wird, dass externe Skripte die Konfiguration aktualisieren können und diese sofort in Test-E-Mails übernommen wird
  - Vorlagentests und das sofortige Senden der Täglichen Zusammenfassung umgehen die Unterdrückung pro Backup

## Benachrichtigungsvorlage in der Vorschau anzeigen - `/api/notifications/preview` {/* #preview-notification-template---apinotificationspreview */}
- **Endpoint**: `/api/notifications/preview`
- **Method**: POST
- **Description**: Rendert eine Benachrichtigungsvorlage mit dem produktiven Markdown-Renderer, ohne sie zu senden. Der Body enthält `kind` (`success`, `warning`, `overdueBackup` oder `dailySummaryEmail`) und die Vorlage, die bearbeitet wird. Vorschauen der Täglichen Zusammenfassung verwenden den aktuellen echten Snapshot; andere Arten verwenden deterministische Beispielwerte. E-Mail-HTML ist für ein isoliertes Iframe vorgesehen. Erfolg, Warnung/Fehler und Überfällig geben auch das NTFY-Payload zurück (`ntfyMessage`); jeder GFM-Tabellen-Header wird weggelassen und Body-Zeilen sind Nur-Text.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token

## Überfällige Backups prüfen - `/api/notifications/check-overdue` {/* #check-overdue-backups---apinotificationscheck-overdue */}
- **Endpoint**: `/api/notifications/check-overdue`
- **Method**: POST
- **Description**: Löst manuell die Prüfung auf überfällige Backups aus und sendet Benachrichtigungen.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Response**:

  ```json
  {
    "message": "Overdue backup check completed",
    "statistics": {
      "totalBackupConfigs": 5,
      "checkedBackups": 5,
      "overdueBackupsFound": 2,
      "notificationsSent": 2
    }
  }
  ```

- **Error Responses**:
  - `500`: Prüfung auf überfällige Backups fehlgeschlagen
- **Notes**:
  - Löst manuell die Prüfung auf überfällige Backups aus
  - Gibt Statistiken über den Prüfungsprozess zurück
  - Sendet Benachrichtigungen für gefundene überfällige Backups

## Benachrichtigungskanal-Warnungen - `/api/notification-channel-alerts` {/* #notification-channel-alerts---apinotification-channel-alerts */}

- **Endpoint**: `/api/notification-channel-alerts`
- **Method**: GET, POST
- **Description**: Listet offene E-Mail- und NTFY-Zustellungsfehler für den angemeldeten Administrator auf oder löscht die aufgelisteten Kanäle, bis ein neuerer Fehler protokolliert wird.
- **Authentication**: Erfordert eine Administrator-Sitzung. POST erfordert zusätzlich ein CSRF-Token im `X-CSRF-Token`-Header.
- **Request Body** (POST):

  ```json
  {
    "channels": ["email", "ntfy"]
  }
  ```

`channels` muss eines oder beides von `email` und `ntfy` enthalten.
- **Antwort**:

  ```json
  {
    "alerts": [
      {
        "channel": "email",
        "error": "SMTP authentication failed",
        "latestTimestamp": "2026-09-23 22:10:00",
        "failureCount": 3,
        "settingsTab": "email",
        "host": "smtp.gmail.com"
      }
    ]
  }
  ```

Jede Warnung enthält `channel`, `error` (maximal 500 Zeichen), `latestTimestamp`, `failureCount` und `settingsTab` (`email` oder `ntfy`). E-Mail-Benachrichtigungen können `host` enthalten. NTFY-Benachrichtigungen können `topic` enthalten.
- **Fehlerantworten**:
  - `400` `INVALID_CONFIGURATION`: POST-Body fehlt oder `channels` ist leer oder enthält einen unbekannten Wert
  - `500` `INTERNAL_ERROR`: Fehler beim Lesen oder Löschen der Warnungen
- **Hinweise**:
  - GET gibt die Kanäle zurück, die für diesen Administrator weiterhin fehlschlagen
  - POST protokolliert ein administratorbezogenes Löschen für jeden aufgeführten Kanal, der derzeit offen ist, und gibt dann die verbleibenden Warnungen zurück
  - Ein späterer Fehler zeigt den Kanal erneut an, selbst wenn der Fehlertext unverändert ist
  - Eine spätere erfolgreiche Zustellung für diesen Kanal hält ihn verborgen
  - Die Löschmarkierung wird in der Konfiguration gespeichert und enthält keine Geheimnisse

## Überfälliges Backup Zeitstempel löschen - `/api/notifications/clear-overdue-timestamps` {/* #clear-overdue-timestamps---apinotificationsclear-overdue-timestamps */}
- **Endpunkt**: `/api/notifications/clear-overdue-timestamps`
- **Methode**: POST
- **Beschreibung**: Löscht alle Zeitstempel für Benachrichtigungen über ein Überfälliges Backup, wodurch Benachrichtigungen erneut gesendet werden können.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Response**:

  ```json
  {
    "message": "Overdue backup notification timestamps cleared successfully"
  }
  ```

- **Fehlerantworten**:
  - `500`: Fehler beim Löschen der Zeitstempel für ein Überfälliges Backup
- **Hinweise**:
  - Löscht alle Zeitstempel für Benachrichtigungen über ein Überfälliges Backup
  - Ermöglicht das erneute Senden von Benachrichtigungen
  - Nützlich zum Testen des Benachrichtigungssystem
