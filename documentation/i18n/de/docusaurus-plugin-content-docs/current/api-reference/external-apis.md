# Externe APIs {/* #external-apis */}

Diese Endpunkte sind für die Verwendung durch andere Anwendungen und Integrationen konzipiert, zum Beispiel [Homepage](../user-guide/homepage-integration.md). Sie sind von CSRF ausgenommen und verwenden keine Sitzungs-Cookies.

Die Authentifizierung ist optional und standardmäßig Aus. Während Schlüssel optional sind, können Clients den Schlüssel weglassen oder einen senden: Ein gültiger Schlüssel mit passendem Bereich wird akzeptiert und protokolliert; ein ungültiger Schlüssel wird ignoriert und die Anfrage wird dennoch fortgesetzt. Ein gültiger Read-Schlüssel, der auf eine Servergruppe beschränkt ist, bleibt auf diese Gruppe beschränkt, auch wenn Schlüssel optional sind. Anfragen ohne Schlüssel können weiterhin jeden Server lesen, bis **Require API keys** aktiviert ist. Wenn dies unter [API-Schlüssel](../user-guide/settings/api-keys-settings.md) aktiviert ist, senden Sie den Schlüssel als `?api_key=`, `X-Api-Key` oder `Authorization: Bearer`. Upload-Schlüssel funktionieren nur unter `POST /api/upload`. Read-Schlüssel funktionieren nur unter `/api/summary` und `/api/lastbackup*`. Ein neuer Upload- oder Read-Schlüssel kann auf eine Gruppe beschränkt werden, und diese Beschränkung bleibt bestehen, auch wenn Schlüssel optional sind. Ein gruppenspezifischer Read-Schlüssel zählt und gibt nur die Server dieser Gruppe zurück. Ein gruppenspezifischer Upload-Schlüssel akzeptiert nur Server dieser Gruppe, und ein Server, den er zum ersten Mal meldet, wird in dieser Gruppe erstellt. Ein Server außerhalb der Gruppe verwendet dieselbe Antwort für „nicht gefunden“ wie ein fehlender Server. Schlüssel in Abfragezeichenfolgen erscheinen in den Zugriffsprotokollen des Reverse-Proxys.

Eine [IP-Zulassungsliste](../user-guide/settings/ip-allowlist-settings.md) kann diese Routen ebenfalls einschränken. `/api/health` und `/api/ping` bleiben öffentlich, solange beide Listen Aus sind; wenn eine der beiden Listen aktiviert ist, akzeptieren sie Loopback-Adressen und CIDRs aus der Admin- oder externen Liste, und Nicht-Loopback-Clients werden ratenbegrenzt.

## Gesamtzusammenfassung abrufen - `/api/summary` {/* #get-overall-summary---apisummary */}
- **Endpoint**: `/api/summary`
- **Method**: GET
- **Description**: Ruft eine Zusammenfassung der Backup-Vorgänge ab. Ein uneingeschränkter Read-Schlüssel oder eine Anfrage ohne Schlüssel, während Schlüssel optional sind, umfasst jeden Server. Ein gruppenspezifischer Read-Schlüssel umfasst nur die Server dieser Gruppe. Summen werden nach diesem Filter berechnet.
- **Antwort**:

  ```json
  {
    "totalServers": 3,
    "totalBackupsRuns": 9,
    "totalBackups": 9,
    "totalUploadedSize": 2397229507,
    "totalStorageUsed": 43346796938,
    "totalBackupSize": 126089687807,
    "overdueBackupsCount": 2,
    "secondsSinceLastBackup": 7200
  }
  ```

- **Error Responses**:
  - `401`: Fehlender oder ungültiger API-Schlüssel, wenn Schlüssel erforderlich sind
  - `403`: Schlüsselbereich ist nicht `read` oder die Client-IP steht nicht auf der externen Zulassungsliste
  - `429`: Ratenbegrenzung für Read-API überschritten
  - `500`: Interner Serverfehler beim Abrufen der Zusammenfassungsdaten
- **Notes**:
  - In Version 0.5.x wurde das Feld `totalBackupedSize` durch `totalBackupSize` ersetzt
  - In Version 0.7.x wurde das Feld `totalMachines` durch `totalServers` ersetzt
  - Das Feld `overdueBackupsCount` zeigt die Anzahl der aktuell überfälligen Backups
  - Das Feld `secondsSinceLastBackup` zeigt die Zeit in Sekunden seit dem letzten Backup über alle Server hinweg
  - Gibt bei fehlgeschlagenem Datenabruf eine Fallback-Antwort mit Nullen zurück
  - **Note**: Für die interne Dashboard-Nutzung sollten Sie `/api/dashboard` in Betracht ziehen, das diese Daten sowie zusätzliche Informationen enthält

## Letztes Backup abrufen - `/api/lastbackup/:serverId` {/* #get-latest-backup---apilastbackupserverid */}
- **Endpoint**: `/api/lastbackup/:serverId`
- **Method**: GET
- **Description**: Ruft die Backup-Informationen für das letzte Backup eines bestimmten Servers ab. Ein gruppenspezifischer Read-Schlüssel erhält für einen Server außerhalb seiner Gruppe dieselbe Antwort für „nicht gefunden“ wie für einen Server, der nicht existiert.
- **Parameters**:
  - `serverId`: die Server-Kennung (ID oder Name)

:::note
Die Server-Kennung muss URL-kodiert sein.
:::

- **Antwort**:

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Backup Name",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backup": {
      "id": "backup-id",
      "server_id": "unique-server-id",
      "name": "Backup Name",
      "date": "2024-03-20T10:00:00Z",
      "status": "Success",
      "warnings": 0,
      "errors": 0,
      "messages": 150,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "uploadedSize": 331318892,
      "duration": "00:38:31",
      "duration_seconds": 2311.6018052,
      "durationInMinutes": 38.52669675333333,
      "knownFileSize": 27203688543,
      "backup_list_count": 10,
      "messages_array": ["message1", "message2"],
      "warnings_array": ["warning1"],
      "errors_array": [],
      "available_backups": ["v1", "v2", "v3"]
    },
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: Fehlender oder ungültiger API-Schlüssel, wenn Schlüssel erforderlich sind
  - `403`: Schlüsselbereich ist nicht `read` oder die Client-IP steht nicht auf der externen Zulassungsliste
  - `404`: Server nicht gefunden
  - `429`: Ratenbegrenzung für Read-API überschritten
  - `500`: Interner Serverfehler
- **Notes**:
  - In Version 0.7.x änderte sich der Schlüssel des Antwortobjekts von `machine` zu `server`
  - Die Server-Kennung kann entweder eine ID oder ein Name sein
  - Gibt null für latest_backup zurück, wenn keine Backups existieren
  - Enthält Cache-Control-Header, um Caching zu verhindern

## Letzte Backups abrufen - `/api/lastbackups/:serverId` {/* #get-latest-backups---apilastbackupsserverid */}
- **Endpoint**: `/api/lastbackups/:serverId`
- **Method**: GET
- **Description**: Ruft die Backup-Informationen für die letzten Backups aller konfigurierten Backups (z. B. 'Files', 'Databases') auf einem bestimmten Server ab. Ein gruppenspezifischer Read-Schlüssel erhält für einen Server außerhalb seiner Gruppe dieselbe Antwort für „nicht gefunden“ wie für einen Server, der nicht existiert.
- **Parameters**:
  - `serverId`: die Server-Kennung (ID oder Name)

:::note
Die Server-Kennung muss URL-kodiert sein.
:::

- **Antwort**:

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Default Backup",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backups": [
      {
        "id": "backup1",
        "server_id": "unique-server-id",
        "name": "Files",
        "date": "2024-03-20T10:00:00Z",
        "status": "Success",
        "warnings": 0,
        "errors": 0,
        "messages": 150,
        "fileCount": 249426,
        "fileSize": 113395849938,
        "uploadedSize": 331318892,
        "duration": "00:38:31",
        "duration_seconds": 2311.6018052,
        "durationInMinutes": 38.52669675333333,
        "knownFileSize": 27203688543,
        "backup_list_count": 10,
        "messages_array": "[\"message1\", \"message2\"]",
        "warnings_array": "[\"warning1\"]",
        "errors_array": "[]",
        "available_backups": ["v1", "v2", "v3"]
      },
      {
        "id": "backup2",
        "server_id": "unique-server-id",
        "name": "Databases",
        "date": "2024-03-20T11:00:00Z",
        "status": "Success",
        "warnings": 1,
        "errors": 0,
        "messages": 75,
        "fileCount": 125000,
        "fileSize": 56789012345,
        "uploadedSize": 123456789,
        "duration": "00:25:15",
        "duration_seconds": 1515.1234567,
        "durationInMinutes": 25.25205761166667,
        "knownFileSize": 12345678901,
        "backup_list_count": 5,
        "messages_array": ["message1"],
        "warnings_array": ["warning1"],
        "errors_array": [],
        "available_backups": ["v1", "v2"]
      }
    ],
    "backup_jobs_count": 2,
    "backup_names": ["Files", "Databases"],
    "status": 200
  }
  ```

- **Fehler**: 
  - `401`: Fehlender oder ungültiger API-Schlüssel, wenn Schlüssel erforderlich sind
  - `403`: Der Bereich des Schlüssels ist nicht `read`, oder die Client-IP befindet sich nicht auf der externen Zulassungsliste
  - `404`: Server nicht gefunden
  - `429`: Ratenbegrenzung für Lesen-API überschritten
  - `500`: Interner Serverfehler
- **Hinweise**:
  - In Version 0.7.x wurde der Schlüssel des Antwortobjekts von `machine` in `server` geändert und das Feld `backup_types_count` wurde in `backup_jobs_count` umbenannt
  - Der Server-Identifikator kann entweder die ID oder der Name sein
  - Gibt die neueste Sicherung für jeden Sicherungsauftrag (backup_name) zurück, den der Server hat
  - Im Gegensatz zu `/api/lastbackup/:serverId`, das nur die einzelne aktuellste Sicherung des Servers zurückgibt (unabhängig vom Sicherungsauftrag)
  - Enthält Cache-Control-Header, um Caching zu verhindern

## Sicherungsdaten hochladen - `/api/upload` {/* #upload-backup-data---apiupload */}
- **Endpunkt**: `/api/upload`
- **Methode**: POST
- **Beschreibung**: Lädt Sicherungsvorgangsdaten für einen Server hoch. Unterstützt die Erkennung doppelter Sicherungsläufe und sendet Benachrichtigungen.
- **Anforderungstext**: JSON, das von duplicati mit den folgenden Optionen gesendet wird:

  ```bash
  --send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
  --send-http-log-level=Information
  --send-http-max-log-lines=500
  --allow-paths-in-log-messages=true
```

Verwenden Sie bei duplicati-Versionen vor 2.0.9.106 `--send-http-url` mit `--send-http-result-output-format=Json`. Siehe [Duplicati Server Configuration](../installation/duplicati-server-configuration.md).

- **Antwort**:

  ```json
  {
    "success": true
  }
  ```

- **Fehler**: 
  - `400`: Fehlende erforderliche Felder in den Abschnitten Extra oder Data oder ungültige MainOperation
  - `401`: Fehlender oder ungültiger API-Schlüssel, wenn Schlüssel erforderlich sind
  - `403`: Der Bereich des Schlüssels ist nicht `upload`, oder die Client-IP befindet sich nicht auf der externen Zulassungsliste
  - `404`: Der Hochladeschlüssel ist auf eine Gruppe beschränkt und dieser Server gehört zu einer anderen Gruppe
  - `409`: Doppelte Sicherungsdaten (ignoriert)
  - `413`: Anforderungstext überschreitet die konfigurierte Größenbeschränkung für das Hochladen (Standard 5 MB)
  - `429`: Ratenbegrenzung für Hochladen oder Authentifizierungsfehler überschritten (`Retry-After` ist festgelegt)
  - `500`: Serverfehler bei der Verarbeitung von Sicherungsdaten
- **Hinweise**:
  - Verarbeitet nur Sicherungsvorgänge (MainOperation muss "Backup" sein)
  - Überprüft erforderliche Felder im Abschnitt Extra: machine-id, machine-name, backup-name, backup-id
  - Überprüft erforderliche Felder im Abschnitt Data: ParsedResult, BeginTime, Dauer
  - Erkennt automatisch doppelte Sicherungsläufe und gibt den Status 409 zurück
  - Sendet Benachrichtigungen nach erfolgreichem Einfügen der Sicherung (falls konfiguriert)
  - Protokolliert Anforderungsdaten im Entwicklungsmodus zu Debugging-Zwecken in eine Datei im Verzeichnis `data` im Stammverzeichnis des Projekts
  - Verwendet Transaktionen für Datenkonsistenz
