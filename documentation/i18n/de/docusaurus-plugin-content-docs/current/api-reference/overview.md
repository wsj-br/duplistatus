# API-Übersicht {/* #api-overview */}

Dieses Dokument beschreibt alle verfügbaren API-Endpunkte für die duplicati-Anwendung. Die API folgt RESTful-Prinzipien und bietet umfassende Funktionen für Backup-Überwachung, Benachrichtigungsverwaltung und Systemadministration.

## API-Struktur {/* #api-structure */}

Für eine schnelle Referenz aller Endpunkte siehe die [API-Endpunktliste](api-endpoint-list).

Die API ist in logische Gruppen unterteilt:
- [**Externe APIs**](external-apis): Zusammenfassende Daten, aktueller Backup-Status und Backup-Daten-Uploads von Duplicati
- [**Kernoperationen**](core-operations): Dashboard-Daten, Serververwaltung und detaillierte Backup-Informationen
- [**Diagrammdaten**](chart-data-apis): Aggregierte und serverspezifische Zeitreihendaten für Visualisierung und Analysen
- [**Konfigurationsverwaltung**](configuration-apis): E-Mail, Benachrichtigung, Backup-Einstellungen und Systemkonfiguration
- [**Benachrichtigungssystem**](notification-apis): Benachrichtigungstests, Prüfen auf überfällige Backups und Benachrichtigungsverwaltung
- [**Cron-Dienste**](cron-service-apis): Verwaltung von Cron-Diensten
- [**Überwachung & Integrität**](monitoring-apis): Integritätsprüfungen und Statusüberwachung
- [**Administration**](administration-apis): Datenbankwartung, Bereinigungsvorgänge und Systemverwaltung
- [**Sitzungsverwaltung**](session-management-apis): Sitzungsverwaltung und Sitzungserstellung
- [**Authentifizierung & Sicherheit**](authentication-security): Authentifizierung und Sicherheit

Für eine schnelle Referenz aller Endpunkte siehe die [API-Endpunktliste](api-endpoint-list).

## Antwortformat {/* #response-format */}

Alle API-Antworten werden im JSON-Format mit konsistenten Mustern zur Fehlerbehandlung zurückgegeben. Erfolgreiche Antworten enthalten in der Regel ein `status`-Feld, während Fehlerantworten `error`- und `message`-Felder enthalten.

---

## Fehlerbehandlung {/* #error-handling */}

Alle Endpunkte folgen einem konsistenten Muster zur Fehlerbehandlung:

- **400 Bad Request**: Ungültige Anfragedaten oder fehlende erforderliche Felder
- **401 Unauthorized**: Ungültige oder fehlende Sitzung, abgelaufene Sitzung oder CSRF-Token-Validierung fehlgeschlagen
- **403 Forbidden**: Vorgang nicht zulässig (z. B. Backup-Löschung in der Produktion) oder CSRF-Token-Validierung fehlgeschlagen
- **404 Not Found**: Ressource nicht gefunden
- **409 Conflict**: Doppelte Daten (für Upload-Endpunkte)
- **413 Payload Too Large**: `/api/upload`-Body überschreitet das konfigurierte Größenlimit
- **429 Too Many Requests**: Ratenlimit für Upload, Lese-API oder Authentifizierungsfehler überschritten
- **500 Interner Serverfehler**: Serverseitige Fehler mit detaillierten Fehlermeldungen
- **503 Service Unavailable**: Fehler bei der Integritätsprüfung, Probleme mit der Datenbankverbindung oder Cron-Dienst nicht verfügbar

Fehlerantworten enthalten:
- `error`: Menschlich lesbare Fehlermeldung
- `message`: Technische Fehlerdetails (im Entwicklungsmodus)
- `stack`: Fehler-Stack-Trace (im Entwicklungsmodus)
- `timestamp`: Wann der Fehler aufgetreten ist

## Hinweise zu Datentypen {/* #data-type-notes */}

### Meldungs-Arrays {/* #message-arrays */}
Die Felder `messages_array`, `warnings_array` und `errors_array` werden als JSON-Strings in der Datenbank gespeichert und in den API-Antworten als Arrays zurückgegeben. Diese enthalten die tatsächlichen Protokollmeldungen, Warnungen und Fehler aus den Duplicati-Backup-Vorgängen.

### Verfügbare Sicherungen {/* #available-backups */}
Das Feld `available_backups` enthält Zeitstempel der Sicherungs-Version (im ISO-Format), die aus dem Protokoll für diesen Durchlauf extrahiert wurden. Es spiegelt wider, was duplicati zum jeweiligen Zeitpunkt gemeldet hat, und überprüft nicht, ob diese Versionen noch wiederhergestellt werden können. Wenn der Bericht die relevanten Protokollzeilen nicht enthielt, ist die detaillierte Liste Nicht verfügbar.

### Dauer-Felder {/* #duration-fields */}
- `duration`: Für Menschen lesbares Format (z. B. „00:38:31“)
- `duration_seconds`: Rohwert der Dauer in Sekunden
- `durationInMinutes`: In Minuten umgerechnete Dauer für Diagrammzwecke

### Dateigröße-Felder {/* #file-size-fields */}
Alle Dateigröße-Felder werden als Zahlen in Bytes zurückgegeben, nicht als formatierte Zeichenfolgen. Das Frontend ist für die Konvertierung in für Menschen lesbare Formate (KB, MB, GB usw.) verantwortlich.

<br/>

:::caution
 Setzen Sie den **duplistatus** Server nicht dem öffentlichen Internet aus. Verwenden Sie ihn in einem sicheren Netzwerk 
(z. B. lokales LAN, das durch eine Firewall geschützt ist).

Das Aussetzen der **duplistatus** Schnittstelle gegenüber dem öffentlichen
 Internet ohne angemessene Sicherheitsmaßnahmen könnte zu unbefugtem Zugriff führen.
:::
