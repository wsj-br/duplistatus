# Kernoperationen {/* #core-operations */}

## Dashboard-Daten abrufen (konsolidiert) - `/api/dashboard` {/* #get-dashboard-data-consolidated---apidashboard */}
- **Endpoint**: `/api/dashboard`
- **Method**: GET
- **Description**: Gibt die Serverzusammenfassungen und Gesamtzahlen zurück, die für den angemeldeten Benutzer sichtbar sind, sowie den aktiven Gruppen-Bereich. Diagrammdaten werden separat abgerufen.
- **Authentication**: Erfordert eine authentifizierte Sitzung. Für diesen GET-Aufruf ist kein CSRF-Token erforderlich.
- **Query Parameters**:
  - `group` (optional): Eine Servergruppe-ID, `ungrouped` oder `all`. Lassen Sie diesen Parameter weg oder verwenden Sie `all`, um alle Server einzubeziehen, die für den angemeldeten Benutzer sichtbar sind. Die Auswahl einer Gruppe erweitert niemals den Serverzugriff des Benutzers.
- **Response**:

  ```json
  {
    "serversSummary": [
      {
        "id": "server-id",
        "name": "Server Name",
        "server_url": "https://duplicati.example.com",
        "alias": "",
        "note": "",
        "groupId": "group-id",
        "groupName": "Office",
        "hasPassword": false,
        "backupInfo": [
          {
            "name": "Backup Name",
            "lastBackupDate": "2024-03-20T10:00:00Z",
            "lastBackupId": "backup-id",
            "lastBackupStatus": "Success",
            "lastBackupDuration": "00:38:31",
            "lastBackupListCount": 1,
            "backupCount": 15,
            "statusHistory": ["Warning", "Success"],
            "fileCount": 1500,
            "fileSize": 126089687807,
            "storageSize": 43346796938,
            "uploadedSize": 2397229507,
            "warnings": 0,
            "errors": 0,
            "isBackupOverdue": false,
            "notificationEvent": "warnings",
            "expectedBackupDate": "2024-03-21T10:00:00Z",
            "expectedBackupElapsed": "22 hours",
            "lastNotificationSent": "N/A",
            "availableBackups": ["2024-03-20T10:00:00Z"],
            "duplicatiVersion": {
              "raw": "2.4.0.0",
              "versionNumber": "2.4.0.0",
              "channel": null,
              "latestVersionNumber": null,
              "comparison": "unavailable"
            }
          }
        ],
        "totalBackupCount": 15,
        "totalStorageSize": 43346796938,
        "totalFileCount": 1500,
        "totalFileSize": 126089687807,
        "totalUploadedSize": 2397229507,
        "haveOverdueBackups": false,
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastBackupStatus": "Success",
        "lastBackupDuration": "00:38:31",
        "lastBackupListCount": 1,
        "lastBackupName": "Backup Name",
        "lastBackupId": "backup-id",
        "lastOverdueCheck": "2024-03-20T12:00:00Z",
        "backupNames": ["Backup Name"],
        "backendVersion": "2.4.0.0",
        "duplicatiVersion": {
          "raw": "2.4.0.0",
          "versionNumber": "2.4.0.0",
          "channel": null,
          "latestVersionNumber": null,
          "comparison": "unavailable"
        }
      }
    ],
    "overallSummary": {
      "totalServers": 1,
      "totalBackups": 1,
      "totalBackupsRuns": 15,
      "totalUploadedSize": 2397229507,
      "totalStorageUsed": 43346796938,
      "totalBackupSize": 126089687807,
      "overdueBackupsCount": 0,
      "secondsSinceLastBackup": 7200
    },
    "groupScope": {
      "status": "group",
      "groupId": "group-id",
      "groupName": "Office"
    }
  }
  ```

- **Error Responses**:
  - `401`: Fehlende oder ungültige authentifizierte Sitzung
  - `500`: Serverfehler beim Abrufen der Dashboard-Daten
- **Notes**:
  - `groupScope.status` ist `all`, `group`, `ungrouped` oder `unavailable`. Eine fehlende oder nicht zugängliche angeforderte Gruppe gibt `unavailable` mit einer leeren Serverliste und Null-Summen zurück.
  - `secondsSinceLastBackup` wird innerhalb des aktuellen Bereichs gemessen und ist `null`, wenn kein Backup vorhanden ist.
  - Verwenden Sie [aggregated chart data](chart-data-apis.md#get-aggregated-chart-data---apichart-dataaggregated) für Diagramme und [external summary](external-apis.md) für Integrationen.

## Alle Server abrufen - `/api/servers` {/* #get-all-servers---apiservers */}
- **Endpoint**: `/api/servers`
- **Method**: GET
- **Description**: Listet die Server auf, die für den angemeldeten Benutzer sichtbar sind. Enthält optional Backup-Informationen.
- **Authentication**: Erfordert eine authentifizierte Sitzung. Für diesen GET-Aufruf ist kein CSRF-Token erforderlich.
- **Query Parameters**:
  - `includeBackups` (optional): Auf `true` setzen, um Backup-Informationen für jeden Server einzubeziehen
- **Response** (ohne Parameter):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "groupId": "group-id",
      "groupName": "Office"
    }
  ]
  ```

- **Response** (mit `includeBackups=true`):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "backupName": "Backup Name",
      "server_url": "http://localhost:8200",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "groupId": "group-id",
      "groupName": "Office",
      "hasPassword": true
    }
  ]
  ```

- **Error Responses**:
  - `401`: Fehlende oder ungültige authentifizierte Sitzung
  - `500`: Serverfehler beim Abrufen der Server
- **Notes**:
  - `groupId` und `groupName` sind `null` für nicht gruppierte Server.
  - Wann `includeBackups=true`, werden Server-Backup-Kombinationen mit URLs und Passwort-Status zurückgegeben
  - Konsolidiert den vorherigen `/api/servers-with-backups`-Endpoint (der entfernt wurde)
  - Wird für die Serverauswahl, Anzeige und Konfiguration verwendet
  - Enthält das Feld `hasPassword`, um anzuzeigen, ob der Server ein gespeichertes Passwort hat

## Server-Details abrufen - `/api/servers/:id` {/* #get-server-details---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Method**: GET
- **Description**: Ruft Informationen zu einem bestimmten Server ab. Kann grundlegende Serverinformationen oder detaillierte Informationen einschließlich Backups und Diagrammdaten zurückgeben.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Parameters**:
  - `id`: die Server-Kennung
- **Query Parameters**:
  - `includeBackups` (optional): Auf `true` setzen, um Backup-Daten einzubeziehen
  - `includeChartData` (optional): Auf `true` setzen, um Diagrammdaten einzubeziehen
- **Response** (ohne Parameter):

  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200"
  }
  ```

- **Response** (mit Parametern):

  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200",
    "backups": [
      { ... }
    ],
    "chartData": [
      { ... }
    ]
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `404`: Server nicht gefunden
  - `500`: Server-Fehler beim Abrufen der Server-Details
- **Notes**:
  - Gibt grundlegende Serverinformationen zurück, wenn keine Query-Parameter angegeben sind
  - Das Setzen von `includeBackups` oder `includeChartData` auf `true` gibt vollständige Serverdaten zurück, einschließlich Backups und Diagrammdaten
  - Wird für Servereinstellungen und Detailansichten verwendet

## Server aktualisieren - `/api/servers/:id` {/* #update-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Method**: PATCH
- **Description**: Aktualisiert Server-Details einschließlich Alias, Notiz und Server-URL.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Parameters**:
  - `id`: die Server-Kennung
- **Request Body**:

  ```json
  {
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **Antwort**:

  ```json
  {
    "message": "Server updated successfully",
    "serverId": "server-id",
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `404`: Server nicht gefunden
  - `500`: Server-Fehler während der Aktualisierung
- **Notes**:
  - Aktualisiert Server-Alias, Notiz und Server-URL
  - Alle Felder sind optional
  - Leere Zeichenfolgen sind für alle Felder zulässig

## Server löschen - `/api/servers/:id` {/* #delete-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Method**: DELETE
- **Description**: Löscht einen Server und alle zugehörigen Backups.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Parameters**:
  - `id`: die Server-Kennung

- **Antwort**:

  ```json
  {
    "message": "Successfully deleted server and 15 backups",
    "status": 200,
    "changes": {
      "backupChanges": 15,
      "serverChanges": 1
    }
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `404`: Server nicht gefunden
  - `500`: Server-Fehler während des Löschvorgangs
- **Notes**: 
  - Dieser Vorgang ist unumkehrbar
  - Alle mit dem Server verknüpften Backup-Daten werden dauerhaft gelöscht
  - Der Server-Datensatz selbst wird ebenfalls entfernt
  - Gibt die Anzahl der gelöschten Backups und Server zurück

## Serverdaten mit Informationen zu überfälligen Backups abrufen - `/api/detail/:serverId` {/* #get-server-data-with-overdue-info---apidetailserverid */}
- **Endpoint**: `/api/detail/:serverId`
- **Method**: GET
- **Description**: Ruft detaillierte Serverinformationen ab, einschließlich des Status für überfällige Backups.
- **Parameter**:
  - `serverId`: die Server-Kennung

- **Antwort**:

  ```json
  {
    "server": {
      "id": "server-id",
      "name": "Server Name",
      "backups": [...]
    },
    "overdueBackups": [
      {
        "serverName": "Server Name",
        "backupName": "Backup Name",
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastNotificationSent": "2024-03-20T12:00:00Z",
        "notificationEvent": "all",
        "expectedBackupDate": "2024-03-21T10:00:00Z",
        "expectedBackupElapsed": "2 hours ago"
      }
    ],
    "lastOverdueCheck": "2024-03-20T12:00:00Z"
  }
  ```

- **Error Responses**:
  - `404`: Server nicht gefunden
  - `500`: Serverfehler beim Abrufen der Serverdetails
- **Notes**:
  - Gibt Serverdaten mit Informationen zu überfälligen Backups zurück
  - Enthält Details zu überfälligen Backups und Zeitstempel
  - Wird für die Verwaltung und Überwachung überfälliger Backups verwendet

## Doppelte Server abrufen - `/api/servers/duplicates` {/* #get-duplicate-servers---apiserversduplicates */}
- **Endpoint**: `/api/servers/duplicates`
- **Method**: GET
- **Description**: Ruft eine Liste doppelter Server basierend auf der Maschinen-ID ab. Doppelte Server sind Server, die dieselbe Maschinen-ID haben, aber als separate Datensätze in der Datenbank gespeichert sind.
- **Authentication**: Erfordert eine gültige Sitzung, ein CSRF-Token und Administratorzugriff
- **Response**:

  ```json
  [
    {
      "machineId": "machine-id-123",
      "servers": [
        {
          "id": "server-id-1",
          "name": "Server Name 1",
          "alias": "Server Alias 1",
          "server_url": "http://localhost:8200",
          "backupCount": 5
        },
        {
          "id": "server-id-2",
          "name": "Server Name 2",
          "alias": "Server Alias 2",
          "server_url": "http://localhost:8200",
          "backupCount": 3
        }
      ]
    }
  ]
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert – Ungültige Sitzung oder ungültiges CSRF-Token
  - `403`: Administratorzugriff erforderlich
  - `500`: Serverfehler beim Abrufen doppelter Server
- **Notes**:
  - Nur Administratoren können auf diesen Endpunkt zugreifen
  - Gibt Gruppen von Servern zurück, die dieselbe Maschinen-ID haben
  - Jede Gruppe enthält alle Server mit derselben Maschinen-ID
  - Wird zum Identifizieren und Zusammenführen doppelter Serverdatensätze verwendet
  - Enthält Serverdetails und Backup-Anzahlen für jedes Duplikat

## Server zusammenführen - `/api/servers/merge` {/* #merge-servers---apiserversmerge */}
- **Endpoint**: `/api/servers/merge`
- **Method**: POST
- **Description**: Führt mehrere Server in einem Zielserver zusammen. Alle Backups von den Quellservern werden auf den Zielserver übertragen und die Quellserver werden gelöscht.
- **Authentication**: Erfordert eine gültige Sitzung, ein CSRF-Token und Administratorzugriff
- **Request Body**:

  ```json
  {
    "oldServerIds": ["server-id-1", "server-id-2"],
    "targetServerId": "server-id-3"
  }
  ```

- **Antwort**:

  ```json
  {
    "success": true,
    "message": "Successfully merged 2 server(s) into target server",
    "backupIdsNormalized": 1
  }
  ```

- **Error Responses**:
  - `400`: Ungültiger Request Body, fehlende erforderliche Felder oder Zielserver befindet sich in der Liste der zusammenzuführenden Server
  - `401`: Nicht autorisiert – Ungültige Sitzung oder ungültiges CSRF-Token
  - `403`: Administratorzugriff erforderlich
  - `500`: Serverfehler während des Zusammenführungsvorgangs
- **Notes**:
  - Nur Administratoren können Zusammenführungsvorgänge durchführen
  - Der Zielserver darf nicht in der Liste der zusammenzuführenden Server enthalten sein
  - Alle Backups von Quellservern werden auf den Zielserver übertragen
  - Doppelte `backup_id`-Werte für denselben `backup_name` auf dem zusammengeführten Server werden auf die ID aus der aktuellsten Backup-Zeile normalisiert
  - Quellserver werden nach erfolgreicher Zusammenführung gelöscht
  - Dieser Vorgang ist nicht umkehrbar
  - Wird zur Konsolidierung doppelter Serverdatensätze verwendet
  - Überprüft, ob oldServerIds ein nicht leeres Array ist
  - Überprüft, ob targetServerId bereitgestellt wurde und eine Zeichenfolge ist
