# Kernoperationen {/* #core-operations */}

## Dashboard-Daten abrufen (konsolidiert) - `/api/dashboard` {/* #get-dashboard-data-consolidated---apidashboard */}
- **Endpoint**: `/api/dashboard`
- **Method**: GET
- **Description**: Ruft alle Dashboard-Daten in einer einzigen konsolidierten Antwort ab, einschließlich Server-Zusammenfassungen, Gesamtübersicht und Diagrammdaten.
- **Antwort**:

  ```json
  {
    "serversSummary": [
      {
        "id": "server-id",
        "name": "Server Name",
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastBackupStatus": "Success",
        "lastBackupDuration": "00:38:31",
        "lastBackupListCount": 10,
        "lastBackupName": "Backup Name",
        "lastBackupId": "backup-id",
        "backupCount": 15,
        "totalWarnings": 5,
        "totalErrors": 0,
        "availableBackups": ["v1", "v2", "v3"],
        "isBackupOverdue": false,
        "notificationEvent": "all",
        "expectedBackupDate": "2024-03-21T10:00:00Z",
        "expectedBackupElapsed": "2 hours ago",
        "lastOverdueCheck": "2024-03-20T12:00:00Z",
        "lastNotificationSent": "N/A"
      }
    ],
    "overallSummary": {
      "totalServers": 3,
      "totalBackups": 9,
      "totalUploadedSize": 2397229507,
      "totalStorageUsed": 43346796938,
      "totalBackupSize": 126089687807,
      "overdueBackupsCount": 2,
      "secondsSinceLastBackup": 7200
    },
    "chartData": [
      {
        "date": "20/03/2024",
        "isoDate": "2024-03-20T10:00:00Z",
        "uploadedSize": 1024000,
        "duration": 45,
        "fileCount": 1500,
        "fileSize": 2048000,
        "storageSize": 3072000,
        "backupVersions": 5
      }
    ]
  }
  ```

- **Error Responses**:
  - `500`: Server-Fehler beim Abrufen der Dashboard-Daten
- **Notes**:
  - Dieser Endpoint konsolidiert den vorherigen `/api/servers-summary` Endpoint (der entfernt wurde)
  - Das Feld `overallSummary` enthält dieselben Daten wie `/api/summary` (das für externe Anwendungen beibehalten wird)
  - Das Feld `chartData` enthält dieselben Daten wie `/api/chart-data/aggregated` (das weiterhin für den direkten Zugriff existiert)
  - Bietet eine bessere Performance durch Reduzierung mehrerer API-Aufrufe auf eine einzige Anfrage
  - Alle Daten werden parallel abgerufen, um eine optimale Performance zu erzielen
  - Das Feld `secondsSinceLastBackup` zeigt die Zeit in Sekunden seit dem letzten Backup über alle Server hinweg an

## Alle Server abrufen - `/api/servers` {/* #get-all-servers---apiservers */}
- **Endpoint**: `/api/servers`
- **Method**: GET
- **Description**: Ruft eine Liste aller Server mit ihren Basisinformationen ab. Beinhaltet optional Backup-Informationen.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Query Parameters**:
  - `includeBackups` (optional): Auf `true` setzen, um Backup-Informationen für jeden Server einzubeziehen
- **Response** (ohne Parameter):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "alias": "Server Alias",
      "note": "Additional notes about the server"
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
      "hasPassword": true
    }
  ]
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Server-Fehler beim Abrufen der Server
- **Notes**:
  - Gibt Serverinformationen zurück, einschließlich Alias- und Notizfeldern
  - Wenn `includeBackups=true`, werden Server-Backup-Kombinationen mit URLs und Passwort-Status zurückgegeben
  - Konsolidiert den vorherigen `/api/servers-with-backups` Endpoint (der entfernt wurde)
  - Wird für Serverauswahl, Anzeige und Konfigurationszwecke verwendet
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
