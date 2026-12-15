# Konfigurationsverwaltung {/* #configuration-management */}

## E-Mail-Konfiguration abrufen - `/api/configuration/email` {/* #get-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Method**: GET
- **Description**: Ruft die Aktuell E-Mail-Benachrichtigungen-Konfiguration ab und gibt an, ob E-Mail-Benachrichtigungen Aktiviert oder nicht konfiguriert sind.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Response** (konfiguriert):

  ```json
  {
    "configured": true,
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "message": "Email is configured and ready to use."
  }
  ```

- **Response** (nicht konfiguriert):

  ```json
  {
    "configured": false,
    "config": null,
    "message": "Email is not configured. Please configure SMTP settings."
  }
  ```

- **Error Responses**:
  - `400`: Hauptschlüssel ist ungültig - Alle verschlüsselten Passwörter und Einstellungen müssen neu konfiguriert werden
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Fehler beim Abrufen der E-Mail-Konfiguration
- **Notes**:
  - Gibt die Konfiguration aus Sicherheitsgründen ohne Passwort zurück
  - Enthält das Feld `hasPassword`, um anzuzeigen, ob ein Passwort festgelegt ist
  - Enthält die Felder `connectionType` (plain|starttls|ssl), `senderName`, `fromAddress` und `requireAuth`
  - Zeigt an, ob E-Mail-Benachrichtigungen für Test- und Produktionszwecke verfügbar sind
  - Behandelt Fehler bei der Validierung des Hauptschlüssels ordnungsgemäß

## E-Mail-Konfiguration aktualisieren - `/api/configuration/email` {/* #update-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Method**: POST
- **Description**: Aktualisiert die SMTP-E-Mail-Benachrichtigungen-Konfiguration.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "host": "smtp.example.com",
    "port": 465,
    "secure": true,
    "username": "user@example.com",
    "password": "password",
    "mailto": "admin@example.com"
  }
  ```

- **Antwort**:

  ```json
  {
    "success": true,
    "message": "SMTP configuration saved successfully"
  }
  ```

- **Error Responses**:
  - `400`: Fehlende erforderliche Felder oder ungültige Port-Nummer
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Fehler beim Speichern der SMTP-Konfiguration
- **Notes**:
  - Alle Felder (Host, Port, Benutzername, Passwort, Mailto) sind erforderlich
  - Port muss eine gültige Zahl zwischen 1 und 65535 sein
  - Das Feld „Secure“ ist ein boolescher Wert (true für SSL/TLS)
  - Das Passwort wird separat über den Passwort-Endpoint verwaltet

## E-Mail-Konfiguration löschen - `/api/configuration/email` {/* #delete-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Method**: DELETE
- **Description**: Löscht die SMTP-E-Mail-Benachrichtigungen-Konfiguration.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Response**:

  ```json
  {
    "success": true,
    "message": "SMTP configuration deleted successfully"
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `404`: Keine SMTP-Konfiguration zum Löschen gefunden
  - `500`: Fehler beim Löschen der SMTP-Konfiguration
- **Notes**:
  - Dieser Vorgang entfernt die SMTP-Konfiguration dauerhaft
  - Gibt 404 zurück, wenn keine Konfiguration zum Löschen vorhanden ist
  - Gibt 400 zurück, während der Modus Tägliche Zusammenfassung aktiviert ist, da dieser Modus SMTP erfordert

## E-Mail-Passwort aktualisieren - `/api/configuration/email/password` {/* #update-email-password---apiconfigurationemailpassword */}
- **Endpoint**: `/api/configuration/email/password`
- **Method**: PATCH
- **Description**: Aktualisiert das E-Mail-Passwort für die SMTP-Authentifizierung.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "password": "new-password",
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "secure": true,
      "username": "user@example.com",
      "mailto": "admin@example.com"
    }
  }
  ```

- **Antwort**:

  ```json
  {
    "message": "Email password updated successfully"
  }
  ```

- **Error Responses**:
  - `400`: Passwort muss ein String sein oder erforderliche Konfigurationsfelder fehlen
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Fehler beim Aktualisieren des E-Mail-Passworts
- **Notes**:
  - Das Passwort kann ein leerer String sein, um das Passwort zu Löschen
  - Wenn keine SMTP-Konfiguration vorhanden ist, wird eine minimale Konfiguration aus den bereitgestellten Daten erstellt
  - Der Konfigurationsparameter ist erforderlich, wenn keine bestehende SMTP-Konfiguration vorhanden ist
  - Das Passwort wird sicher verschlüsselt gespeichert

## E-Mail-Passwort-CSRF-Token abrufen - `/api/configuration/email/password` {/* #get-email-password-csrf-token---apiconfigurationemailpassword */}
- **Endpoint**: `/api/configuration/email/password`
- **Method**: GET
- **Description**: Ruft einen CSRF-Token für E-Mail-Passwort-Vorgänge ab.
- **Authentication**: Erfordert eine gültige Sitzung
- **Response**:

  ```json
  {
    "csrfToken": "csrf-token-string"
  }
  ```

- **Fehler**:
  - `401`: Ungültige oder abgelaufene Sitzung
  - `500`: CSRF-Token konnte nicht generiert werden
- **Hinweise**:
  - Gibt ein CSRF-Token zur Verwendung bei Passwortaktualisierungsvorgängen zurück
  - Die Sitzung muss gültig sein, um ein Token zu generieren

## Vereinheitlichte Konfiguration abrufen - `/api/configuration/unified` {/* #get-unified-configuration---apiconfigurationunified */}
- **Endpoint**: `/api/configuration/unified`
- **Method**: GET
- **Description**: Ruft ein vereinheitlichtes Konfigurationsobjekt ab, das alle Konfigurationsdaten enthält, einschließlich Cron-Einstellungen, Benachrichtigungshäufigkeit und Server mit Backups.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Response**:

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": ""
    },
    "templates": {
      "language": "en-GB",
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      },
      "warning": {
        "title": "⚠️ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date}.",
        "priority": "high",
        "tags": "duplicati, duplistatus, warning, error"
      },
      "overdueBackup": {
        "title": "🕑 Overdue - {backup_name} @ {server_name}",
        "message": "The backup {backup_name} is overdue on {server_name}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, overdue"
      },
      "dailySummary": {
        "email": {
          "title": "Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal",
          "message": "## Daily backup summary"
        }
      }
    },
    "email": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "overdue_tolerance": "2h",
    "backup_settings": {
      "server1:backup1": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours",
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    },
    "serverAddresses": [
      {
        "id": "server1",
        "name": "Server 1",
        "server_url": "http://localhost:8200"
      }
    ],
    "cronConfig": {
      "cronExpression": "*/20 * * * *",
      "enabled": true
    },
    "notificationFrequency": "every_day",
    "serversWithBackups": [
      {
        "id": "server1",
        "name": "Server 1",
        "backupName": "backup1",
        "server_url": "http://localhost:8200",
        "alias": "My Server",
        "note": "Primary backup server",
        "hasPassword": true,
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    ]
  }
  ```

- **Error Responses**:
  - `500`: Serverfehler beim Abrufen der vereinheitlichten Konfiguration
- **Notes**:
  - Gibt alle Konfigurationsdaten in einer einzigen Antwort zurück
  - Enthält Cron-Einstellungen, Benachrichtigungshäufigkeit und Server mit Backups
  - Die E-Mail-Konfiguration enthält das Feld `hasPassword`, jedoch nicht das tatsächliche Passwort
  - Ruft alle Daten parallel ab, um die Leistung zu verbessern

## NTFY-Konfiguration abrufen - `/api/configuration/ntfy` {/* #get-ntfy-configuration---apiconfigurationntfy */}
- **Endpoint**: `/api/configuration/ntfy`
- **Method**: GET
- **Description**: Ruft die Aktuell NTFY-Konfigurationseinstellungen ab.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Response**:

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Fehler beim Abrufen der NTFY-Konfiguration
- **Notes**:
  - Gibt die Aktuell NTFY-Konfigurationseinstellungen zurück
  - Wird für die Verwaltung des Benachrichtigungssystems verwendet
  - Erfordert eine Authentifizierung für den Zugriff auf Konfigurationsdaten

## Benachrichtigungskonfiguration abrufen - `/api/configuration/notifications` {/* #get-notification-configuration---apiconfigurationnotifications */}
- **Endpoint**: `/api/configuration/notifications`
- **Method**: GET
- **Beschreibung**: Ruft die aktuelle Konfiguration der Benachrichtigungshäufigkeit ab.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Response**:

  ```json
  {
    "value": "every_day"
  }
  ```

- **Fehlerantworten**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Fehler beim Abrufen der Konfiguration
- **Hinweise**:
  - Ruft die aktuelle Konfiguration der Benachrichtigungshäufigkeit ab
  - Wird für die Verwaltung von Benachrichtigungen bei überfälligen Backups verwendet
  - Gibt einen der folgenden Werte zurück: `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`

## Benachrichtigungskonfiguration aktualisieren - `/api/configuration/notifications` {/* #update-notification-configuration---apiconfigurationnotifications */}
- **Endpoint**: `/api/configuration/notifications`
- **Method**: POST
- **Beschreibung**: Aktualisiert die Benachrichtigungskonfiguration (NTFY-Einstellungen oder Benachrichtigungshäufigkeit).
- **Authentifizierung**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Anfragetext**:
  Für NTFY-Konfiguration:

  ```json
  {
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

Für Benachrichtigungshäufigkeit:

  ```json
  {
    "value": "every_week"
  }
  ```

- **Antwort**:
  Für NTFY-Konfiguration:

  ```json
  {
    "message": "Notification config updated successfully",
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

Für Benachrichtigungshäufigkeit:

  ```json
  {
    "value": "every_week"
  }
  ```

- **Verfügbare Werte**: `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`
- **Fehlerantworten**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `400`: NTFY-Konfiguration ist erforderlich oder enthält einen ungültigen Wert
  - `500`: Serverfehler beim Aktualisieren der Benachrichtigungskonfiguration
- **Hinweise**:
  - Unterstützt sowohl die Aktualisierung der NTFY-Konfiguration als auch der Benachrichtigungshäufigkeit
  - Aktualisiert nur die NTFY-Konfiguration, wenn das Feld ntfy bereitgestellt wird
  - Aktualisiert die Benachrichtigungshäufigkeit, wenn das Feld value bereitgestellt wird
  - Generiert ein Standard-Topic, falls keines angegeben ist
  - Behält bestehende Konfigurationseinstellungen bei
  - Verwendet das Feld `accessToken` anstelle von separaten Benutzername/Passwort-Feldern
  - Validiert den Wert der Benachrichtigungshäufigkeit anhand der zulässigen Optionen
  - Beeinflusst, wie oft Benachrichtigungen über überfällige Backups gesendet werden

## Backup-Einstellungen aktualisieren - `/api/configuration/backup-settings` {/* #update-backup-settings---apiconfigurationbackup-settings */}
- **Endpoint**: `/api/configuration/backup-settings`
- **Method**: POST
- **Beschreibung**: Aktualisiert die Backup-Benachrichtigungseinstellungen für bestimmte Server/Backups.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "backupSettings": {
      "Server Name:Backup Name": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours"
      }
    }
  }
  ```

- **Antwort**:

  ```json
  {
    "message": "Backup settings updated successfully"
  }
  ```

- **Fehlerantworten**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `400`: backupSettings ist erforderlich
  - `500`: Serverfehler beim Aktualisieren der Backup-Einstellungen
- **Hinweise**:
  - Aktualisiert Backup-Benachrichtigungseinstellungen für bestimmte Server/Backups
  - Bereinigt Benachrichtigungen über überfällige Backups für deaktivierte Backups
  - Löscht Benachrichtigungen, wenn sich die Timeout-Einstellungen ändern

## Benachrichtigungsvorlagen aktualisieren - `/api/configuration/templates` {/* #update-notification-templates---apiconfigurationtemplates */}
- **Endpoint**: `/api/configuration/templates`
- **Method**: POST
- **Beschreibung**: Aktualisiert die Benachrichtigungsvorlagen.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "templates": {
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      }
    }
  }
  ```

- **Antwort**:

  ```json
  {
    "message": "Notification templates updated successfully"
  }
  ```

- **Fehlerantworten**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `400`: templates sind erforderlich
  - `500`: Serverfehler beim Aktualisieren der Benachrichtigungsvorlagen
- **Hinweise**:
  - Aktualisiert Benachrichtigungsvorlagen für verschiedene Backup-Status
  - Behält bestehende Konfigurationseinstellungen bei
  - Vorlagen unterstützen E-Mail-Inhalte in Markdown und `{placeholder}`-Ersetzung
  - Eine `dailySummary`-E-Mail-Vorlage (Betreff und Markdown-Inhalt) ist erforderlich

## Tägliche Zusammenfassung - `/api/configuration/daily-summary` {/* #daily-summary---apiconfigurationdaily-summary */}
- **Endpoint**: `/api/configuration/daily-summary`
- **Method**: GET, POST
- **Beschreibung**: Liest oder aktualisiert den Zusammenfassungsmodus. GET gibt bereinigte Einstellungen, den Status des Dispatchers, das nächste Ereignis und den Zustellungsstatus der E-Mail zurück. POST speichert `enabled`, `utcTime` (`HH:mm` UTC), `timeZone` (Browser-IANA-Zeitzone der letzten Speicherung), optional `publicUrl` und optional `smtpRecipient` (leer verwendet den SMTP-Empfänger der E-Mail-Einstellungen; eine durch Kommas getrennte Liste ersetzt diesen Empfänger, und jede Adresse erhält dieselbe Zusammenfassung). Die Aktivierung erfordert ein gültiges SMTP. Das Ändern von `utcTime` aktualisiert `daily-summary-dispatch` auf `minute hour * * *` UTC und lädt den Cron-Dienst neu. Das Ändern des Zeitplans legt das nächste **zukünftige** Ereignis fest.
- **Authentifizierung**: GET erfordert eine gültige Sitzung und ein CSRF-Token. POST erfordert eine Administrator-Sitzung und ein CSRF-Token.
- **Fehlerantworten**:
  - `400`: Ungültige Zeit/Zeitzone, ungültige öffentliche URL, ungültiger SMTP-Empfänger oder fehlendes SMTP
  - `401`: Nicht autorisiert
  - `500`: Fehler beim Lesen oder Aktualisieren der täglichen Zusammenfassung

## Tägliche Zusammenfassung senden - `/api/configuration/daily-summary/send` {/* #send-daily-summary---apiconfigurationdaily-summarysend */}
- **Endpoint**: `/api/configuration/daily-summary/send`
- **Method**: POST
- **Description**: Sendet sofort einen zusätzlichen Snapshot des aktuellen Status. Verbraucht nicht das nächste geplante Ereignis. Verwendet gespeicherte SMTP-Einstellungen. Sendet an `daily_summary.smtpRecipient`, sofern festgelegt (eine durch Kommas getrennte Liste ersetzt den Empfänger aus den E-Mail-Einstellungen; jede Adresse erhält dieselbe Zusammenfassung), andernfalls an den Empfänger aus den E-Mail-Einstellungen. Akzeptiert keine Empfängeradressen in der Anfrage. Zeichnet `daily_summary_sent` im Überwachungsprotokoll (System) auf.
- **Authentication**: Erfordert Admin-Sitzung und CSRF-Token

## Tägliche Zusammenfassung wiederholen - `/api/configuration/daily-summary/retry` {/* #retry-daily-summary---apiconfigurationdaily-summaryretry */}
- **Endpoint**: `/api/configuration/daily-summary/retry`
- **Method**: POST
- **Description**: Wiederholt fehlgeschlagene Kanäle aus der gespeicherten Nutzlast. Optionaler Body `{ "occurrenceKey": "..." }`; andernfalls wird die letzte fehlgeschlagene E-Mail-Zustellung wiederholt.
- **Authentication**: Erfordert Admin-Sitzung und CSRF-Token

## Gruppenzusammenfassungen - `/api/configuration/daily-summary/group-reports` {/* #group-summaries---apiconfigurationdaily-summarygroup-reports */}
- **Endpoint**: `/api/configuration/daily-summary/group-reports`
- **Method**: GET, POST
- **Description**: Listet einen Bericht zur Täglichen Zusammenfassung pro Servergruppe auf oder erstellt einen solchen. Der POST-Body ist `{ "groupId", "enabled", "recipients" }`. `recipients` ist eine durch Kommas, Semikolons oder Zeilenumbrüche getrennte Liste von E-Mail-Adressen. Jede Adresse wird validiert. Der Bericht verwendet die UTC-Sendezeit der vollständigen Zusammenfassung, enthält nur die Aufträge dieser Gruppe und kann ausgeführt werden, während die vollständige Zusammenfassung deaktiviert ist. Die E-Mail-Zustellung pro Auftrag wird nicht pausiert.
- **Authentication**: Erfordert eine Admin-Sitzung und ein CSRF-Token
- **Related routes**:
  - `PATCH` und `DELETE` `/api/configuration/daily-summary/group-reports/:id` aktualisieren Empfänger und das Aktiviert-Flag oder deaktivieren den Bericht
  - `POST` `.../:id/preview` rendert den aktuellen Bereich ohne Senden
  - `POST` `.../:id/send` sendet eine Kopie an jeden gespeicherten Empfänger
  - `POST` `.../:id/retry` sendet die gespeicherte Nutzlast erneut an Empfänger, an die sie nicht gesendet wurde. Eine geänderte Gruppenzugehörigkeit, eine geänderte Empfängerliste oder ein deaktivierter oder gelöschter Bericht blockieren diese Wiederholung

## Tägliche Zusammenfassung in der Vorschau anzeigen - `/api/configuration/daily-summary/preview` {/* #preview-daily-summary---apiconfigurationdaily-summarypreview */}
- **Endpoint**: `/api/configuration/daily-summary/preview`
- **Method**: POST
- **Description**: Rendert den aktuellen Snapshot ohne Senden und ohne das Schreiben von Zeilen in das Zustellungsprotokoll.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token

## Überfälligkeitstoleranz abrufen - `/api/configuration/overdue-tolerance` {/* #get-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint**: `/api/configuration/overdue-tolerance`
- **Method**: GET
- **Description**: Ruft die aktuelle Einstellung für die Überfälligkeitstoleranz ab.
- **Antwort**:

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Error Responses**:
  - `500`: Fehler beim Abrufen der Überfälligkeitstoleranz
- **Notes**:
  - Gibt die aktuelle Einstellung für die Überfälligkeitstoleranz zurück
  - Wird zur Anzeige der aktuellen Konfiguration verwendet

## Überfälligkeitstoleranz aktualisieren - `/api/configuration/overdue-tolerance` {/* #update-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint**: `/api/configuration/overdue-tolerance`
- **Method**: POST
- **Description**: Aktualisiert die Einstellung für die Überfälligkeitstoleranz.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Antwort**:

  ```json
  {
    "message": "Overdue tolerance updated successfully"
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `400`: overdue_tolerance ist erforderlich
  - `500`: Serverfehler beim Aktualisieren der Überfälligkeitstoleranz
- **Notes**:
  - Aktualisiert die Einstellung für die Überfälligkeitstoleranz (akzeptiert String-Formate wie `"1h"`, `"2h"` usw.; Standard für Neuinstallationen ist `2h`)
  - Beeinflusst, wann Backups als überfällig gelten
  - Wird vom Überfälliges Backup-Prüfer verwendet

## Sicherheit für externe APIs - `/api/configuration/external-api-security` {/* #external-api-security---apiconfigurationexternal-api-security */}
- **Endpoint**: `/api/configuration/external-api-security`
- **Methods**: GET, PATCH
- **Description**: Liest oder aktualisiert, ob Externe APIs einen Schlüssel erfordern, sowie die Größe `/api/upload` und Ratenbegrenzungen.
- **Authentication**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
- **PATCH body**:

  ```json
  {
    "requireApiKey": false,
    "uploadLimits": {
      "enabled": true,
      "maxBytes": 5242880,
      "perMinute": 20,
      "perHour": 200
    }
  }
  ```

## IP-Zulassungsliste - `/api/configuration/ip-allowlist` {/* #ip-allowlist---apiconfigurationip-allowlist */}
- **Endpoint**: `/api/configuration/ip-allowlist`
- **Methods**: GET, PATCH
- **Description**: Liest oder aktualisiert Vertrauenswürdige Proxys sowie die CIDR-Zulassungslisten für Admin / Externe APIs. Das Aktivieren der Admin-Liste schlägt fehl, sofern die aktuelle Client-IP nicht bereits gelistet ist (Loopback ist ausgenommen).
- **Authentifizierung**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
