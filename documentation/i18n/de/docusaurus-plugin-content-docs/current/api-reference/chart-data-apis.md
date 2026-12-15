# Diagrammdaten {/* #chart-data */}

## Aggregierte Diagrammdaten abrufen - `/api/chart-data/aggregated` {/* #get-aggregated-chart-data---apichart-dataaggregated */}
- **Endpoint**: `/api/chart-data/aggregated`
- **Method**: GET
- **Description**: Ruft aggregierte Diagrammdaten mit optionaler Zeitbereichsfilterung ab.
- **Query Parameters**:
  - `startDate` (optional): Startdatum für die Filterung (ISO-Format)
  - `endDate` (optional): Enddatum für die Filterung (ISO-Format)
- **Response**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Error Responses**:
  - `400`: Ungültiges Datum bei Parametern
  - `500`: Server-Fehler beim Abrufen der Diagrammdaten
- **Notes**:
  - Unterstützt Zeitbereichsfilterung mit den Parametern startDate und endDate
  - Wenn startDate und endDate weggelassen werden, werden die letzten 3 Monate zurückgegeben (der größte Dashboard-Diagrammbereich)
  - Validiert das Datumsformat vor der Verarbeitung
  - Gibt aggregierte Daten über Alle Server hinweg zurück

## Server-Diagrammdaten abrufen - `/api/chart-data/server/:serverId` {/* #get-server-chart-data---apichart-dataserverserverid */}
- **Endpoint**: `/api/chart-data/server/:serverId`
- **Method**: GET
- **Description**: Ruft Diagrammdaten für einen bestimmten Server mit optionaler Zeitbereichsfilterung ab.
- **Parameters**:
  - `serverId`: die Server-Kennung
- **Query Parameters**:
  - `startDate` (optional): Startdatum für die Filterung (ISO-Format)
  - `endDate` (optional): Enddatum für die Filterung (ISO-Format)
- **Response**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Error Responses**:
  - `400`: Ungültiges Datum bei Parametern
  - `500`: Server-Fehler beim Abrufen der Diagrammdaten
- **Notes**:
  - Unterstützt Zeitbereichsfilterung mit den Parametern startDate und endDate
  - Validiert das Datumsformat vor der Verarbeitung
  - Gibt Diagrammdaten für einen bestimmten Server zurück

## Server-Sicherungsdiagrammdaten abrufen - `/api/chart-data/server/:serverId/backup/:backupName` {/* #get-server-backup-chart-data---apichart-dataserverserveridbackupbackupname */}
- **Endpoint**: `/api/chart-data/server/:serverId/backup/:backupName`
- **Method**: GET
- **Description**: Ruft Diagrammdaten für einen bestimmten Server und eine bestimmte Sicherung mit optionaler Zeitbereichsfilterung ab.
- **Parameters**:
  - `serverId`: die Server-Kennung
  - `backupName`: der Backup-Name (URL-kodiert)
- **Query Parameters**:
  - `startDate` (optional): Startdatum für die Filterung (ISO-Format)
  - `endDate` (optional): Enddatum für die Filterung (ISO-Format)
- **Response**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Error Responses**:
  - `400`: Ungültiges Datum bei Parametern
  - `500`: Server-Fehler beim Abrufen der Diagrammdaten
- **Notes**:
  - Unterstützt Zeitbereichsfilterung mit den Parametern startDate und endDate
  - Validiert das Datumsformat vor der Verarbeitung
  - Gibt Diagrammdaten für die Kombination aus einem bestimmten Server und einer Sicherung zurück
  - Backup-Name muss URL-kodiert sein
