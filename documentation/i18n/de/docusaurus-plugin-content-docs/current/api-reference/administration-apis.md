# Administration {/* #administration */}

## Backups sammeln - `/api/backups/collect` {/* #collect-backups---apibackupscollect */}
- **Endpoint**: `/api/backups/collect`
- **Method**: POST
- **Description**: Sammelt Backup-Daten direkt von einem duplicati-Server über dessen API. Dieser Endpoint erkennt automatisch das beste Verbindungsprotokoll (HTTPS mit SSL-Validierung, HTTPS mit selbstsignierten Zertifikaten oder HTTP als Fallback) und stellt eine Verbindung zum duplicati-Server her, um Backup-Informationen abzurufen und diese in der lokalen Datenbank zu verarbeiten.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "downloadJson": false
  }
  ```

- **Antwort**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "serverAlias": "My Server",
    "stats": {
      "processed": 5,
      "skipped": 2,
      "errors": 0
    },
    "backupSettings": {
      "added": 2,
      "total": 7
    }
  }
  ```

- **Error Responses**:
  - `400`: Ungültige Anfrageparameter oder Verbindung fehlgeschlagen
  - `500`: Serverfehler während der Backup-Sammlung
- **Notes**: 
  - Der Endpoint erkennt automatisch das optimale Verbindungsprotokoll (HTTPS → HTTPS mit selbstsignierten Zertifikaten → HTTP)
  - Protokollerkennungsversuche werden in der Reihenfolge der Sicherheitspräferenz durchgeführt
  - Verbindungs-Timeouts sind über Umgebungsvariablen konfigurierbar
  - Protokolliert erfasste Daten im Entwicklungsmodus zur Fehlerbehebung
  - Stellt sicher, dass die Backup-Einstellungen für alle Server und Backups vollständig sind
  - Verwendet den Standard-Port 8200, falls nicht anders angegeben
  - Das erkannte Protokoll und die Server-URL werden automatisch in der Datenbank gespeichert
  - `serverAlias` wird aus der Datenbank abgerufen und kann leer sein, wenn kein Alias festgelegt ist
  - Das Frontend sollte `serverAlias || serverName` für Anzeigezwecke verwenden
  - Unterstützt sowohl JSON-Download als auch direkte API-Sammelmethoden

## Backups bereinigen - `/api/backups/cleanup` {/* #cleanup-backups---apibackupscleanup */}
- **Endpoint**: `/api/backups/cleanup`
- **Method**: POST
- **Description**: Löscht alte Backup-Daten basierend auf dem Aufbewahrungszeitraum. Dieser Endpoint hilft bei der Verwaltung der Datenbankgröße, indem veraltete Backup-Datensätze entfernt werden, während aktuelle und wichtige Daten erhalten bleiben.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "retentionPeriod": "6 months"
  }
  ```

- **Retention Periods**: `"6 months"`, `"1 year"`, `"2 years"`, `"Delete all data"`
- **Response**:

  ```json
  {
    "message": "Successfully deleted 15 old backups",
    "status": 200
  }
  ```

Für die Option "Alle Daten löschen":

  ```json
  {
    "message": "Successfully deleted all 15 backups and 3 servers, and cleared configuration settings",
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `400`: Ungültiger Aufbewahrungszeitraum angegeben
  - `500`: Serverfehler während des Bereinigungsvorgangs mit detaillierten Fehlerinformationen
- **Notes**: 
  - Der Bereinigungsvorgang ist unwiderruflich
  - Backup-Daten werden dauerhaft aus der Datenbank gelöscht
  - Maschinen-Datensätze bleiben erhalten, auch wenn alle Backups gelöscht werden
  - Wenn "Alle Daten löschen" ausgewählt ist, werden alle Maschinen und Backups entfernt und die Konfiguration wird gelöscht
  - Erweiterte Fehlerberichterstattung enthält Details und Stack-Trace im Entwicklungsmodus
  - Unterstützt sowohl zeitbasierte Aufbewahrung als auch vollständige Datenlöschung

## Backup-Job löschen - `/api/backups/delete-job` {/* #delete-backup-job---apibackupsdelete-job */}
- **Endpoint**: `/api/backups/delete-job`
- **Method**: DELETE
- **Description**: Löscht alle Backup-Datensätze für eine bestimmte Server-Backup-Kombination. Dieser Endpoint ist nur im Entwicklungsmodus verfügbar.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "serverId": "server-id",
    "backupName": "Backup Name"
  }
  ```

- **Antwort**:

  ```json
  {
    "message": "Successfully deleted 5 backup record(s) for \"Files\" from server \"My Server\"",
    "status": 200,
    "deletedCount": 5,
    "serverName": "My Server",
    "backupName": "Files"
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `403`: Das Löschen von Backup-Jobs ist nur im Entwicklungsmodus verfügbar
  - `400`: Server-ID und Backup-Name sind erforderlich
  - `404`: Keine Backups zum Löschen gefunden
  - `500`: Serverfehler während des Löschvorgangs mit detaillierten Fehlerinformationen
- **Notes**: 
  - Dieser Vorgang ist nur im Entwicklungsmodus verfügbar
  - Dieser Vorgang ist unwiderruflich
  - Alle Backup-Datensätze für die angegebene Server-Backup-Kombination werden dauerhaft gelöscht
  - Gibt die Anzahl der gelöschten Backups und Serverinformationen zurück
  - Verwendet den Server-Alias zur Anzeige, falls verfügbar, andernfalls wird auf den Servernamen zurückgegriffen

## Backup-Zeitpläne synchronisieren - `/api/backups/sync-schedule` {/* #sync-backup-schedules---apibackupssync-schedule */}
- **Endpoint**: `/api/backups/sync-schedule`
- **Method**: POST
- **Description**: Synchronisiert Informationen zu Backup-Zeitplänen von einem duplicati-Server. Dieser Endpoint stellt eine Verbindung zum Server her, ruft Zeitplaninformationen für alle Backups ab und aktualisiert die lokalen Backup-Einstellungen mit Zeitplandetails, einschließlich Wiederholungsintervallen, zulässigen Wochentagen und Zeitplanzeiten.
- **Authentication**: Erfordert eine gültige Sitzung und einen CSRF-Token
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "serverId": "optional-server-id"
  }
  ```

Oder nur mit serverId (verwendet gespeichertes Passwort):

  ```json
  {
    "serverId": "server-id"
  }
  ```

Oder mit serverId und aktualisierten Anmeldedaten:

  ```json
  {
    "serverId": "server-id",
    "hostname": "new-hostname.local",
    "port": 8200,
    "password": "new-password"
  }
  ```

- **Antwort**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 5,
      "errors": 0
    }
  }
  ```

Mit Fehlern:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 3,
      "errors": 2
    },
    "errors": [
      "Backup Name 1: Error message",
      "Backup Name 2: Error message"
    ]
  }
  ```

- **Fehler**: 
  - `400`: Ungültige Anfrageparameter, fehlender Hostname/Passwort, wenn serverId nicht angegeben ist, oder Verbindung fehlgeschlagen
  - `404`: Server nicht gefunden (wenn serverId angegeben) oder kein Passwort für den Server gespeichert
  - `500`: Serverfehler während der Zeitplansynchronisierung
- **Hinweise**: 
  - Der Endpunkt erkennt automatisch das optimale Verbindungsprotokoll (HTTPS → HTTPS mit selbstsigniertem Zertifikat → HTTP)
  - Kann nur mit serverId aufgerufen werden, um gespeicherte Serveranmeldedaten zu verwenden
  - Kann mit serverId und neuen Anmeldedaten aufgerufen werden, um Serververbindungsdetails zu aktualisieren
  - Kann mit Hostname/Port/Passwort ohne serverId für neue Server aufgerufen werden
  - Aktualisiert Sicherungseinstellungen mit Zeitplaninformationen, einschließlich:
    - `expectedInterval`: Das Wiederholungsintervall (z. B. "Täglich", "Wöchentlich", "Monatlich")
    - `allowedWeekDays`: Array der erlaubten Wochentage (0=Sonntag, 1=Montag usw.)
    - `time`: Die geplante Zeit für die Sicherung
  - Verarbeitet alle auf dem Server gefundenen Sicherungen
  - Gibt Statistiken zu verarbeiteten Sicherungen und aufgetretenen Fehlern zurück
  - Protokolliert Audit-Ereignisse für erfolgreiche und fehlgeschlagene Synchronisierungsvorgänge
  - Verwendet den Standard-Port 8200, falls nicht anders angegeben

## Server einrichten - `/api/servers/setup` {/* #set-up-server---apiserverssetup */}
- **Endpoint**: `/api/servers/setup`
- **Method**: POST
- **Beschreibung**: Stellt eine Verbindung zu einem duplicati Server her, wendet die für duplistatus erforderlichen HTTP-Berichtseinstellungen an und registriert oder aktualisiert den Server in der lokalen Datenbank.
- **Authentication**: Erfordert eine Administratorsitzung und ein CSRF-Token
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "duplistatusUrl": "http://duplistatus.local:9666/api/upload",
    "maxLogLines": 500
  }
  ```

Um einen vorhandenen Server zu aktualisieren, senden Sie `serverId` und lassen Sie `password` weg, um das gespeicherte duplicati-Passwort wiederzuverwenden.
- **Response**:

  ```json
  {
    "success": true,
    "serverId": "duplicati-machine-id",
    "serverName": "Server Name",
    "serverAlias": "",
    "serverUrl": "http://duplicati-server.local:8200",
    "requireApiKey": false,
    "appliedSettings": {
      "--send-http-json-urls": "http://duplistatus.local:9666/api/upload",
      "--send-http-log-level": "Information",
      "--send-http-max-log-lines": "500",
      "--allow-paths-in-log-messages": "true"
    }
  }
  ```

- **Fehlerantworten**:
  - `400`: Ungültige Anforderungsparameter oder Fehlendes Passwort
  - `401`: Authentifizierung erforderlich oder Anmeldung fehlgeschlagen bei duplicati
  - `403`: Administratorzugriff erforderlich
  - `404`: Server nicht gefunden
  - `500`: Verbindung, Aktualisierung der Einstellungen oder Überprüfung Fehlgeschlagen
- **Hinweise**:
  - duplicati 2.0.9.106 und höher erhalten `--send-http-json-urls`. Ältere Versionen erhalten `--send-http-url` und `--send-http-result-output-format=Json`.
  - `--send-http-log-level=Information` wird immer angewendet. `--allow-paths-in-log-messages=true` wird ab duplicati 2.4.1.0 angewendet.
  - API-Schlüssel in der Abfragezeichenfolge der duplistatus-URL werden in den Audit-Protokollen geschwärzt.
  - Die Benutzeroberfläche kann nach der Einrichtung mit Backup-Protokolle sammeln `/api/backups/collect`.

## Serververbindung testen - `/api/servers/test-connection` {/* #test-server-connection---apiserverstest-connection */}
- **Endpunkt**: `/api/servers/test-connection`
- **Methode**: POST
- **Beschreibung**: Testet die Verbindung zu einem duplicati-Server, um zu überprüfen, ob er erreichbar ist.
- **Anfragetext**:

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Antwort**:

  ```json
  {
    "success": true,
    "message": "Connection successful"
  }
  ```

- **Fehler**: 
  - `400`: Ungültiges URL-Format oder fehlende Server-URL
  - `500`: Serverfehler während des Verbindungstests
- **Hinweise**: 
  - Der Endpunkt validiert das URL-Format und testet die Konnektivität
  - Gibt Erfolg zurück, wenn der Server mit einem 401-Status antwortet (erwartet für Anmeldeendpunkt ohne Anmeldedaten)
  - Testet die Verbindung zum Anmeldeendpunkt des duplicati-Servers
  - Unterstützt sowohl HTTP- als auch HTTPS-Protokolle
  - Verwendet Timeout-Konfiguration für Verbindungstests

## Server-URL abrufen - `/api/servers/:serverId/server-url` {/* #get-server-url---apiserversserveridserver-url */}
- **Endpunkt**: `/api/servers/:serverId/server-url`
- **Methode**: GET
- **Beschreibung**: Ruft die Server-URL für einen bestimmten Server ab.
- **Parameter**:
  - `serverId`: die Server-Kennung

- **Antwort**:

  ```json
  {
    "serverId": "server-id",
    "server_url": "http://localhost:8200"
  }
  ```

- **Fehler**:
  - `404`: Server nicht gefunden
  - `500`: Serverfehler
- **Hinweise**:
  - Gibt die Server-URL für einen bestimmten Server zurück
  - Wird für die Verwaltung der Serververbindung verwendet
  - Gibt eine leere Zeichenfolge zurück, wenn keine Server-URL festgelegt ist

## Server-URL aktualisieren - `/api/servers/:serverId/server-url` {/* #update-server-url---apiserversserveridserver-url */}
- **Endpunkt**: `/api/servers/:serverId/server-url`
- **Methode**: PATCH
- **Beschreibung**: Aktualisiert die Server-URL für einen bestimmten Server.
- **Authentifizierung**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Parameter**:
  - `serverId`: die Server-Kennung
- **Anfragetext**:

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Antwort**:

  ```json
  {
    "message": "Server URL updated successfully",
    "serverId": "server-id",
    "serverName": "Server Name",
    "server_url": "http://localhost:8200"
  }
  ```

- **Fehler**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder ungültiges CSRF-Token
  - `400`: Ungültiges URL-Format
  - `404`: Server nicht gefunden
  - `500`: Serverfehler während der Aktualisierung
- **Hinweise**: 
  - Der Endpunkt validiert das URL-Format vor der Aktualisierung
  - Leere oder null Server-URLs sind zulässig
  - Unterstützt sowohl HTTP- als auch HTTPS-Protokolle
  - Gibt aktualisierte Serverinformationen zurück

## Server-Passwort abrufen - `/api/servers/:serverId/password` {/* #get-server-password---apiserversserveridpassword */}
- **Endpunkt**: `/api/servers/:serverId/password`
- **Methode**: GET
- **Beschreibung**: Ruft ein CSRF-Token für Server-Passwortvorgänge ab.
- **Authentifizierung**: Erfordert eine gültige Sitzung
- **Parameter**:
  - `serverId`: die Server-Kennung
- **Antwort**:

  ```json
  {
    "csrfToken": "csrf-token-string",
    "serverId": "server-id"
  }
  ```

- **Fehler**:
  - `401`: Ungültige oder abgelaufene Sitzung
  - `500`: CSRF-Token konnte nicht generiert werden
- **Hinweise**:
  - Gibt ein CSRF-Token zur Verwendung bei Passwortaktualisierungsvorgängen zurück
  - Die Sitzung muss gültig sein, um ein Token zu generieren

## Server-Passwort aktualisieren - `/api/servers/:serverId/password` {/* #update-server-password---apiserversserveridpassword */}
- **Endpunkt**: `/api/servers/:serverId/password`
- **Methode**: PATCH
- **Beschreibung**: Aktualisiert das Passwort für einen bestimmten Server.
- **Authentifizierung**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Parameter**:
  - `serverId`: die Server-Kennung
- **Anfragetext**:

  ```json
  {
    "password": "new-password"
  }
  ```

- **Antwort**:

  ```json
  {
    "message": "Password updated successfully",
    "serverId": "server-id"
  }
  ```

- **Fehler**:
  - `400`: Passwort muss eine Zeichenfolge sein
  - `401`: Nicht autorisiert - Ungültige Sitzung oder ungültiges CSRF-Token
  - `500`: Passwort konnte nicht aktualisiert werden
- **Hinweise**:
  - Das Passwort kann eine leere Zeichenfolge sein, um das Passwort zu löschen
  - Das Passwort wird sicher mithilfe des Geheimnisverwaltungssystems gespeichert

## Benutzerverwaltung {/* #user-management */}

### Servergruppen - `/api/server-groups` {/* #server-groups---apiserver-groups */}
- **Endpoint**: `/api/server-groups`
- **Method**: GET, POST
- **Description**: GET gibt die für den angemeldeten Benutzer sichtbaren Gruppen inklusive Mitgliederanzahl zurück. POST erstellt eine Gruppe. Der Name ist 1–80 Zeichen lang und muss unabhängig von der Groß-/Kleinschreibung eindeutig sein. Ein Server gehört zu einer Gruppe oder zu keiner.
- **Authentifizierung**: Das Auflisten sichtbarer Gruppen erfordert eine authentifizierte Sitzung. POST und die zugehörigen Administrationsrouten erfordern einen Administrator; nur zustandsändernde Anforderungen erfordern ein CSRF-Token.
- **Zugehörige Routen**:
  - `GET`, `PATCH` und `DELETE` `/api/server-groups/:id` lesen die Auswirkungen des Löschens, führen ein Umbenennen durch oder führen ein Löschen aus. Das Löschen gruppiert die Server auseinander, löscht den Gruppenzugriff des Benutzers, ohne den Zugriff auf alle Server wiederherzustellen, und beendet die Zusammenfassung dieser Gruppe. Server, Sicherung und Übermittlungsverlauf bleiben erhalten
  - `GET /api/server-groups/roster` gibt jede Gruppe mit ihren E-Mail-Empfängern für Backups sowie jeden Server zurück, einschließlich der Server, die Nicht gruppiert sind. Erfordert eine Administratorsitzung
  - `GET /api/server-groups/:id/recipients` liest die E-Mail-Adressen für Backups der Gruppe. `PUT` ersetzt diese mithilfe einer `recipients` Zeichenfolge. Adressen werden durch Komma, Semikolon oder Zeilenumbruch getrennt; eine leere Zeichenfolge löscht die Liste. Diese Empfänger werden zu berechtigten Sicherungs- und überfällig-E-Mails hinzugefügt und sind von der Tägliche Zusammenfassung getrennt
  - `POST /api/server-groups/moves/preview` mit `{ "serverIds", "groupId" }` zeigt eine Vorschau einer Massenverschiebung an. `groupId` kann für Nicht gruppiert null sein. Server, die sich bereits am Ziel befinden, werden ausgelassen. Die Antwort enthält eine `revision` der Aktuell Mitgliedschaft
  - `POST /api/server-groups/moves` mit `{ "serverIds", "groupId", "revision" }` führt diese Vorschau in einer Transaktion aus. Ein veralteter `revision` gibt `409` zurück und schreibt nichts
  - `POST /api/server-groups/impact` mit `{ "serverId", "groupId" }` zeigt eine Vorschau an, wer Zugriff erhält oder verliert
  - `PATCH /api/servers/:serverId/group` mit `{ "groupId" }` (oder `null` für Nicht gruppiert) verschiebt einen Server. Dies ist getrennt von der Server-Metadatenaktualisierung, welche weiterhin ausgelassene URL-, Alias- und Notiz-Felder löscht
  - Das Löschen einer Gruppe deaktiviert auch API-Schlüssel zum Lesen und Hochladen, die auf diese Gruppe beschränkt sind. Ihre gespeicherte Gruppen-ID bleibt erhalten, sodass sie nicht als uneingeschränkte Schlüssel wieder Aktiviert werden können
  - Das Zusammenführen von Servern schlägt fehl, wenn das Ziel und die Quellen zu mehr als einer benannten Gruppe gehören

### Benutzer auflisten - `/api/users` {/* #list-users---apiusers */}
- **Endpoint**: `/api/users`
- **Method**: GET
- **Description**: Listet alle Benutzer mit Paginierung und optionalem Suchfilter auf. Gibt Benutzerinformationen einschließlich Anmeldeverlauf und Kontostatus zurück.
- **Authentication**: Erfordert Admin-Rechte, gültige Sitzung und CSRF-Token
- **Query Parameters**:
  - `page` (optional): Seitennummer (Standard: 1)
  - `limit` (optional): Elemente pro Seite (Standard: 50)
  - `search` (optional): Suchbegriff zum Nach Benutzername filtern
- **Response**:

  ```json
  {
    "users": [
      {
        "id": "user-id",
        "username": "admin",
        "isAdmin": true,
        "accessAllServers": true,
        "accessMode": "all",
        "accessGroupId": null,
        "serverIds": [],
        "mustChangePassword": false,
        "createdAt": "2024-01-01T00:00:00Z",
        "lastLoginAt": "2024-01-15T10:30:00Z",
        "lastLoginIp": "192.168.1.100",
        "failedLoginAttempts": 0,
        "lockedUntil": null,
        "isLocked": false
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 5,
      "totalPages": 1
    }
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten - Admin-Rechte erforderlich
  - `500`: Interner Serverfehler
- **Notes**:
  - Nur für Admin-Benutzer zugänglich
  - Unterstützt Paginierung und Suchfilter
  - Gibt den Benutzerkontostatus einschließlich Sperrstatus zurück

### Benutzer erstellen - `/api/users` {/* #create-user---apiusers */}
- **Endpoint**: `/api/users`
- **Method**: POST
- **Description**: Erstellt ein neues Benutzerkonto. Kann ein Temporäres Passwort generieren oder ein bereitgestelltes Passwort verwenden.
- **Authentifizierung**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
- **Anfragetext**:

  ```json
  {
    "username": "newuser",
    "password": "optional-password",
    "isAdmin": false,
    "requirePasswordChange": true,
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- `username`: Erforderlich, muss 3-50 Zeichen lang und eindeutig sein
  - `password`: (optional), falls nicht angegeben, wird ein sicheres Temporäres Passwort generiert
  - `isAdmin`: (optional), Standard false. Admin-Benutzer erhalten immer jeden Server
  - `requirePasswordChange`: (optional), Standard true
  - `accessAllServers`: (optional), Standard true. Wenn false, ist `serverIds` die einzige Gruppe von Servern, die dieser Benutzer sehen kann. Lassen Sie `accessMode` weg, um dieses Legacy-Verhalten beizubehalten
  - `accessMode`: (optional) `all`, `servers` oder `group`. Die Modi schließen sich gegenseitig aus. Administratoren werden immer als `all` gespeichert
  - `accessGroupId`: Erforderlich, wenn `accessMode` `group` ist. Unbekannte Gruppen werden abgelehnt. Gruppenzugriff speichert keine `serverIds` und folgt der aktuellen Mitgliedschaft bei jeder Anfrage
  - `serverIds`: (optional) Array vorhandener Server-IDs. Unbekannte IDs werden abgelehnt. Wird ignoriert, wenn der Benutzer ein Admin ist oder der Zugriff `all` ist. Wird zusammen mit einer Gruppe abgelehnt
- **Response**:

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "newuser",
      "isAdmin": false,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "generated-password-123"
  }
  ```

- `temporaryPassword` wird nur einbezogen, wenn ein Passwort automatisch generiert wurde
- **Fehler**: 
  - `400`: Ungültiges Benutzername-Format, Verstoß gegen Passwortrichtlinien oder Validierungsfehler
  - `401`: Nicht autorisiert – Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten – Admin-Rechte erforderlich
  - `409`: Benutzername existiert bereits
  - `500`: Interner Serverfehler
- **Hinweise**:
  - Nur für Admin-Benutzer zugänglich
  - Der Benutzername ist nicht zwischen Groß- und Kleinschreibung zu unterscheiden und wird in Kleinbuchstaben gespeichert
  - Wenn kein Passwort angegeben wird, wird ein sicheres 12-stelliges Passwort generiert
  - Generierte temporäre Passwörter werden nur einmal in der Antwort zurückgegeben
  - Die Benutzererstellung wird im Überwachungsprotokoll protokolliert

### Benutzer aktualisieren - `/api/users/:id` {/* #update-user---apiusersid */}
- **Endpunkt**: `/api/users/:id`
- **Methode**: PATCH
- **Beschreibung**: Aktualisiert Benutzerinformationen, einschließlich Benutzername, Admin-Status, Anforderung zur Passwortänderung und Passwort zurücksetzen.
- **Authentifizierung**: Erfordert Admin-Rechte, eine gültige Sitzung und ein CSRF-Token
- **Parameter**:
  - `id`: Benutzer-ID zum Aktualisieren
- **Anfragetext**:

  ```json
  {
    "username": "updated-username",
    "isAdmin": true,
    "requirePasswordChange": false,
    "resetPassword": true,
    "password": "optional-custom-password",
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- Alle Felder sind optional
  - `accessAllServers`, `accessMode`, `accessGroupId` und `serverIds`: Gleiche Regeln wie bei der Erstellung. Die Beförderung eines Benutzers zum Admin speichert den Zugriff auf Alle Server. Die Herabstufung eines Admins beginnt wieder bei Alle Server, sofern nicht eine benutzerdefinierte Liste oder Gruppe in derselben Anfrage gesendet wird. Das Löschen einer Gruppe löscht `accessGroupId` und lässt diesen Benutzer ohne Server zurück
  - `resetPassword`: Wenn wahr, wird ein neues Passwort festgelegt. `password` wird bei Angabe nach den Richtlinienprüfungen verwendet. Wenn `password` weggelassen wird, wird ein temporäres Passwort generiert
  - `requirePasswordChange`: Mit `resetPassword` standardmäßig auf wahr gesetzt. Senden Sie `false`, um das Flag für Passwortänderung erforderlich zu löschen
- **Antwort** (mit Passwort zurücksetzen):

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "new-temp-password-456"
  }
  ```

- **Antwort** (ohne Passwort zurücksetzen):

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": false,
      "accessAllServers": true,
      "serverIds": []
    }
  }
  ```

- **Fehler**:
  - `400`: Ungültige Eingabe oder Validierungsfehler
  - `401`: Nicht autorisiert – Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten – Admin-Rechte erforderlich
  - `404`: Benutzer nicht gefunden
  - `409`: Benutzername existiert bereits (bei Änderung des Benutzernamens)
  - `500`: Interner Serverfehler
- **Hinweise**:
  - Nur für Admin-Benutzer zugänglich
  - Namensänderungen werden auf Eindeutigkeit geprüft
  - Ein weggelassenes Passwort zurücksetzen generiert ein sicheres 12-stelliges temporäres Passwort, das einmalig zurückgegeben wird
  - Ein bereitgestelltes Passwort zurücksetzen muss die Passwortrichtlinie erfüllen und wird nicht zurückgegeben
  - Alle Änderungen werden im Überwachungsprotokoll protokolliert

### Benutzer löschen - `/api/users/:id` {/* #delete-user---apiusersid */}
- **Endpunkt**: `/api/users/:id`
- **Methode**: DELETE
- **Beschreibung**: Löscht ein Benutzerkonto. Verhindert das Löschen des eigenen Kontos oder des letzten Administratorkontos.
- **Authentifizierung**: Erfordert Admin-Rechte, eine gültige Sitzung und ein CSRF-Token
- **Parameter**:
  - `id`: Benutzer-ID zum Löschen
- **Antwort**:

  ```json
  {
    "success": true,
    "message": "User deleted successfully"
  }
  ```

- **Fehler**:
  - `400`: Das eigene Konto oder das letzte Administratorkonto kann nicht gelöscht werden
  - `401`: Nicht autorisiert – Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten – Admin-Rechte erforderlich
  - `404`: Benutzer nicht gefunden
  - `500`: Interner Serverfehler
- **Hinweise**:
  - Nur für Admin-Benutzer zugänglich
  - Das eigene Konto kann nicht gelöscht werden
  - Das letzte Administratorkonto kann nicht gelöscht werden (mindestens ein Admin muss verbleiben)
  - Die Benutzerlöschung wird im Überwachungsprotokoll protokolliert
  - Zugehörige Sitzungen werden automatisch gelöscht (Kaskadierung)

## Überwachungsprotokoll-Verwaltung {/* #audit-log-management */}

### Überwachungsprotokolle auflisten - `/api/audit-log` {/* #list-audit-logs---apiaudit-log */}
- **Endpunkt**: `/api/audit-log`
- **Methode**: GET
- **Beschreibung**: Ruft Einträge aus dem Überwachungsprotokoll mit Filter-, Paginierungs- und Suchfunktionen ab. Unterstützt sowohl seitenbasierte als auch offset-basierte Paginierung.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token (angemeldeter Benutzer erforderlich)
- **Query Parameters**:
  - `page` (optional): Seitennummer für seitenbasierte Paginierung
  - `offset` (optional): Offset für offset-basierte Paginierung (hat Vorrang vor Seite)
  - `limit` (optional): Elemente pro Seite (Standard: 50)
  - `startDate` (optional): Protokolle ab diesem Datum filtern (ISO-Format)
  - `endDate` (optional): Protokolle bis zu diesem Datum filtern (ISO-Format)
  - `userId` (optional): Nach Benutzer-ID filtern
  - `username` (optional): Nach Benutzername filtern
  - `action` (optional): Nach Aktionsname filtern
  - `category` (optional): Nach Kategorie filtern (`auth`, `user_management`, `config`, `backup`, `server`)
  - `status` (optional): Nach Status filtern (`success`, `failure`, `error`)
- **Response**:

  ```json
  {
    "logs": [
      {
        "id": 1,
        "timestamp": "2024-01-15T10:30:00Z",
        "userId": "user-id",
        "username": "admin",
        "action": "login",
        "category": "auth",
        "targetType": "user",
        "targetId": "user-id",
        "status": "success",
        "ipAddress": "192.168.1.100",
        "userAgent": "Mozilla/5.0...",
        "details": {
          "is_admin": true
        },
        "errorMessage": null
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 150,
      "totalPages": 3
    }
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Interner Serverfehler
- **Notes**:
  - Unterstützt sowohl seitenbasierte (`page`) als auch offset-basierte (`offset`) Paginierung
  - Das Feld `details` enthält geparstes JSON mit zusätzlichem Kontext
  - Alle Überwachungsprotokoll-Abfragen werden protokolliert

### Filterwerte für das Überwachungsprotokoll abrufen - `/api/audit-log/filters` {/* #get-audit-log-filter-values---apiaudit-logfilters */}
- **Endpoint**: `/api/audit-log/filters`
- **Method**: GET
- **Beschreibung**: Ruft eindeutige Filterwerte ab, die für das Filtern von Überwachungsprotokollen verfügbar sind. Gibt alle unterschiedlichen Aktionen, Kategorien und Status zurück, die in der Datenbank des Überwachungsprotokolls vorhanden sind. Nützlich zum Auffüllen von Filter-Dropdowns in der Benutzeroberfläche.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token (angemeldeter Benutzer erforderlich)
- **Response**:

  ```json
  {
    "actions": [
      "login",
      "logout",
      "user_created",
      "user_updated",
      "config_updated"
    ],
    "categories": [
      "auth",
      "user_management",
      "config",
      "backup",
      "server"
    ],
    "statuses": [
      "success",
      "failure",
      "error"
    ]
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Interner Serverfehler
- **Notes**:
  - Gibt Arrays eindeutiger Werte aus der Überwachungsprotokoll-Datenbank zurück
  - Werte sind alphabetisch sortiert
  - Leere Arrays werden zurückgegeben, wenn keine Daten vorhanden sind oder ein Fehler auftritt
  - Wird von der Überwachungsprotokoll-Anzeige verwendet, um Filter-Dropdowns dynamisch zu befüllen

### Download Audit Logs - `/api/audit-log/download` {/* #download-audit-logs---apiaudit-logdownload */}
- **Endpoint**: `/api/audit-log/download`
- **Method**: GET
- **Description**: Lädt Überwachungsprotokolle im CSV- oder JSON-Format mit optionaler Filterung herunter. Nützlich für externe Analysen und Berichte.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token (angemeldeter Benutzer erforderlich)
- **Query Parameters**:
  - `format` (optional): Exportformat - `csv` oder `json` (Standard: `csv`)
  - `startDate` (optional): Protokolle ab diesem Datum filtern (ISO-Format)
  - `endDate` (optional): Protokolle bis zu diesem Datum filtern (ISO-Format)
  - `userId` (optional): Nach Benutzer-ID filtern
  - `username` (optional): Nach Benutzername filtern
  - `action` (optional): Nach Aktionsname filtern
  - `category` (optional): Nach Kategorie filtern
  - `status` (optional): Nach Status filtern
- **Response** (CSV):
  - Content-Type: `text/csv`
  - Content-Disposition: `attachment; filename="audit-log-YYYY-MM-DD.csv"`
  - CSV-Datei mit Kopfzeilen: ID, Timestamp, User ID, Username, Action, Category, Target Type, Target ID, Status, IP Address, User Agent, Details, Error Message
- **Response** (JSON):
  - Content-Type: `application/json`
  - Content-Disposition: `attachment; filename="audit-log-YYYY-MM-DD.json"`
  - JSON-Array mit Überwachungsprotokoll-Einträgen
- **Error Responses**:
  - `400`: Keine Protokolle zum Exportieren vorhanden
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Interner Serverfehler
- **Notes**:
  - Exportlimit liegt bei 10.000 Datensätzen
  - CSV-Format maskiert Sonderzeichen korrekt
  - Das Feld Details in CSV ist als JSON-String formatiert
  - Dateiname enthält das aktuelle Datum

### Cleanup Audit Logs - `/api/audit-log/cleanup` {/* #cleanup-audit-logs---apiaudit-logcleanup */}
- **Endpoint**: `/api/audit-log/cleanup`
- **Method**: POST
- **Description**: Löst manuell die Bereinigung alter Überwachungsprotokolle basierend auf der Aufbewahrungsfrist aus. Unterstützt einen Trockenlauf-Modus (Dry-Run), um eine Vorschau der zu löschenden Daten zu erhalten.
- **Authentifizierung**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
- **Anfragetext**:

  ```json
  {
    "retentionDays": 90,
    "dryRun": false
  }
  ```

- `retentionDays` (optional): Aufbewahrungstage überschreiben (30-365), andernfalls wird der konfigurierte Wert verwendet
  - `dryRun` (optional): Wenn true, wird nur zurückgegeben, was gelöscht würde, ohne tatsächlich zu löschen
- **Response** (Trockenlauf):

  ```json
  {
    "dryRun": true,
    "wouldDeleteCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90,
    "cutoffDate": "2024-01-01"
  }
  ```

- **Response** (tatsächliche Bereinigung):

  ```json
  {
    "success": true,
    "deletedCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90
  }
  ```

- **Fehlerantworten**:
  - `400`: Ungültige Aufbewahrungstage (müssen zwischen 30 und 365 liegen)
  - `401`: Nicht autorisiert – Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten – Admin-Berechtigungen erforderlich
  - `500`: Interner Serverfehler
- **Hinweise**:
  - Nur für Admin-Benutzer zugänglich
  - Die Standard-Aufbewahrungsdauer beträgt 90 Tage, falls nicht konfiguriert
  - Bereinigungsvorgänge werden im Überwachungsprotokoll protokolliert
  - Der Trockenlauf-Modus ist nützlich, um die Auswirkungen der Bereinigung vorab zu prüfen

### Überwachungsprotokoll-Aufbewahrung abrufen - `/api/audit-log/retention` {/* #get-audit-log-retention---apiaudit-logretention */}
- **Endpunkt**: `/api/audit-log/retention`
- **Methode**: GET
- **Beschreibung**: Ruft die aktuelle Konfiguration zur Aufbewahrung der Audit-Protokolle in Tagen ab.
- **Authentifizierung**: Erfordert eine gültige Sitzung und ein CSRF-Token (kein angemeldeter Benutzer erforderlich)
- **Antwort**:

  ```json
  {
    "retentionDays": 90
  }
  ```

- **Fehlerantworten**:
  - `500`: Interner Serverfehler
- **Hinweise**:
  - Die Standard-Aufbewahrungsdauer beträgt 90 Tage, falls nicht konfiguriert
  - Kann ohne Authentifizierung aufgerufen werden (nur Lesen)

### Aufbewahrung der Audit-Protokolle aktualisieren - `/api/audit-log/retention` {/* #update-audit-log-retention---apiaudit-logretention */}
- **Endpoint**: `/api/audit-log/retention`
- **Method**: PATCH
- **Beschreibung**: Aktualisiert den Aufbewahrungszeitraum für das Überwachungsprotokoll in Tagen. Diese Einstellung bestimmt, wie lange Überwachungsprotokolle vor der automatischen Bereinigung aufbewahrt werden.
- **Authentifizierung**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
- **Anfragetext**:

  ```json
  {
    "retentionDays": 120
  }
  ```

- `retentionDays`: Erforderlich, muss zwischen 30 und 365 Tagen liegen
- **Antwort**:

  ```json
  {
    "success": true,
    "retentionDays": 120
  }
  ```

- **Fehlerantworten**:
  - `400`: Ungültige Aufbewahrungstage (müssen zwischen 30 und 365 liegen)
  - `401`: Nicht autorisiert – Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten – Admin-Berechtigungen erforderlich
  - `500`: Interner Serverfehler
- **Hinweise**:
  - Nur für Admin-Benutzer zugänglich
  - Konfigurationsänderungen werden im Überwachungsprotokoll protokolliert
  - Der Aufbewahrungszeitraum wirkt sich auf automatische und manuelle Bereinigungsvorgänge aus

## API-Schlüssel {/* #api-keys */}

### API-Schlüssel auflisten - `/api/api-keys` {/* #list-api-keys---apiapi-keys */}
- **Endpunkt**: `/api/api-keys`
- **Methode**: GET
- **Beschreibung**: Listet alle API-Schlüssel auf. Geheimnisse werden niemals zurückgegeben; jeder Schlüssel enthält einen Fingerabdruck (`Qk7v…3xTa`).
- **Authentifizierung**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
- **Fehlerantworten**:
  - `401`: Nicht autorisiert – Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten – Admin-Berechtigungen erforderlich
  - `500`: Interner Serverfehler

### API-Schlüssel erstellen - `/api/api-keys` {/* #create-api-key---apiapi-keys */}
- **Endpunkt**: `/api/api-keys`
- **Methode**: POST
- **Beschreibung**: Erstellt einen API-Schlüssel mit einem bestimmten Bereich. Das Klartext-Geheimnis wird nur in dieser Antwort zurückgegeben.
- **Authentifizierung**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
- **Anfragetext**:

  ```json
  {
    "name": "Duplicati uploads",
    "scope": "upload",
    "description": "Optional",
    "expiresAt": null,
    "groupId": null
  }
  ```

- `groupId`: Optional. Lassen Sie dies weg oder senden Sie `null` für alle Server. Eine Gruppen-ID beschränkt diesen neuen Schlüssel zum Lesen oder Hochladen auf diese Gruppe. Die Beschränkung wird bei der Erstellung festgelegt.
- **Fehlerantworten**:
  - `400`: Fehlender Name, ungültiger Bereich (`upload` oder `read`) oder unbekannter `groupId`
  - `401`: Nicht autorisiert – Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten – Admin-Berechtigungen erforderlich
  - `500`: Interner Serverfehler

### API-Schlüssel aktualisieren - `/api/api-keys/:id` {/* #update-api-key---apiapi-keysid */}
- **Endpunkt**: `/api/api-keys/:id`
- **Methode**: PATCH
- **Beschreibung**: Aktiviert oder deaktiviert einen Schlüssel.
- **Authentifizierung**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token

### API-Schlüssel löschen - `/api/api-keys/:id` {/* #delete-api-key---apiapi-keysid */}
- **Endpunkt**: `/api/api-keys/:id`
- **Methode**: DELETE
- **Beschreibung**: Löscht einen Schlüssel. Bestehende Clients, die dieses Geheimnis verwenden, verlieren sofort den Zugriff.
- **Authentifizierung**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token

## Datenbankverwaltung {/* #database-management */}

### Sicherung der Datenbank - `/api/database/backup` {/* #backup-database---apidatabasebackup */}
- **Endpunkt**: `/api/database/backup`
- **Methode**: GET
- **Beschreibung**: Erstellt eine Sicherung der Datenbank im Binärformat (.db) oder SQL-Format (.sql). Die Sicherungsdatei wird automatisch mit einem Zeitstempel im Dateinamen heruntergeladen.
- **Authentication**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
- **Query Parameters**:
  - `format` (optional): Backup-Format - `db` (binär) oder `sql` (SQL-Dump). Standard: `db`
- **Response**:
  - Content-Type: `application/octet-stream` (für .db) oder `text/plain` (für .sql)
  - Content-Disposition: `attachment; filename="duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db"` oder `.sql`
  - Binärer Dateiinhalt (für .db) oder SQL-Textinhalt (für .sql)
- **Error Responses**:
  - `400`: Ungültiges Format (muss "db" oder "sql" sein)
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten - Admin-Berechtigungen erforderlich
  - `500`: Datenbank-Backup konnte nicht erstellt werden
- **Notes**:
  - Nur für Admin-Benutzer zugänglich
  - Binärformat verwendet die Backup-Methode von SQLite zur Integritätssicherung
  - SQL-Format erstellt einen Text-Dump aller Datenbankinhalte
  - Zeitstempel im Dateinamen verwendet die lokale Zeitzone des Servers
  - Backup-Vorgang wird im Überwachungsprotokoll protokolliert
  - Temporäre Dateien werden nach dem Download automatisch bereinigt

### Datenbank wiederherstellen - `/api/database/restore` {/* #restore-database---apidatabaserestore */}
- **Endpoint**: `/api/database/restore`
- **Method**: POST
- **Description**: Stellt die Datenbank aus einer Backup-Datei wieder her (.db- oder .sql-Format). Erstellt vor der Wiederherstellung ein Sicherheits-Backup und löscht aus Sicherheitsgründen alle Sitzungen nach der Wiederherstellung.
- **Authentication**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
- **Request Body**: FormData mit einem Dateifeld namens `database`
  - Datei muss entweder `.db`, `.sqlite`, `.sqlite3` (binäres Format) oder `.sql` (SQL-Format) sein
  - Maximale Dateigröße: 200MB
- **Response**:

  ```json
  {
    "success": true,
    "message": "Database restored successfully from DB file",
    "safetyBackupPath": "duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db",
    "requiresReauth": true
  }
  ```

- **Error Responses**:
  - `400`: Keine Datei bereitgestellt, Dateigröße überschreitet Limit, ungültiges Dateiformat oder Datenbank-Integritätsprüfung fehlgeschlagen
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `403`: Verboten - Admin-Berechtigungen erforderlich
  - `500`: Datenbank konnte nicht wiederhergestellt werden (ursprüngliche Datenbank wird aus Sicherheits-Backup wiederhergestellt, falls die Wiederherstellung fehlschlägt)
- **Notes**:
  - Nur für Admin-Benutzer zugänglich
  - Erstellt automatisch ein Sicherheits-Backup vor der Wiederherstellung
  - Unterstützt sowohl binäre (.db) als auch SQL-Formate (.sql)
  - Überprüft die Datenbankintegrität nach der Wiederherstellung
  - Wenn die Wiederherstellung fehlschlägt, wird automatisch aus dem Sicherheits-Backup wiederhergestellt
  - Alle Sitzungen werden nach erfolgreicher Wiederherstellung aus Sicherheitsgründen gelöscht
  - Gibt `requiresReauth: true` zurück, um anzuzeigen, dass sich der Benutzer erneut anmelden muss
  - Wiederherstellungsvorgang wird im Überwachungsprotokoll protokolliert
  - Bei SQL-Format wird der SQL-Inhalt vor der Ausführung validiert
  - Datenbankverbindung wird nach der Wiederherstellung neu initialisiert
  - Alle Caches werden nach der Wiederherstellung ungültig gemacht

## Backup-Zeitstempel {/* #backup-timestamps */}

### Letztes Backup abrufen Zeitstempel - `/api/backups/last-timestamps` {/* #get-last-backup-timestamps---apibackupslast-timestamps */}
- **Endpoint**: `/api/backups/last-timestamps`
- **Method**: GET
- **Description**: Ruft den Zeitstempel des letzten Backups für jede Server-Backup-Kombination ab. Gibt eine Map für einfaches Nachschlagen zurück.
- **Authentication**: Erfordert eine gültige Sitzung und ein CSRF-Token
- **Response**:

  ```json
  {
    "timestamps": {
      "server-id-1:Backup Name 1": "2024-03-20T10:00:00Z",
      "server-id-1:Backup Name 2": "2024-03-20T11:00:00Z",
      "server-id-2:Backup Name 1": "2024-03-20T12:00:00Z"
    },
    "raw": [
      {
        "server_name": "Server Name",
        "server_id": "server-id-1",
        "backup_name": "Backup Name 1",
        "date": "2024-03-20T10:00:00Z"
      }
    ]
  }
  ```

- **Error Responses**:
  - `401`: Nicht autorisiert - Ungültige Sitzung oder CSRF-Token
  - `500`: Abrufen der Zeitstempel des letzten Backups fehlgeschlagen
- **Notes**:
  - Gibt sowohl eine Map (für einfaches Nachschlagen nach `server_id:backup_name`) als auch ein Roh-Array-Format zurück
  - Enthält Cache-Control-Header, um Caching zu verhindern
  - Nützlich für die Nachverfolgung der letzten Backup-Zeiten über alle Server-Backup-Kombinationen hinweg
  - Zeitstempel sind im ISO-Format

## Verwaltung der Anwendungsprotokolle {/* #application-logs-management */}

### Anwendungsprotokolle abrufen - `/api/application-logs` {/* #get-application-logs---apiapplication-logs */}
- **Endpoint**: `/api/application-logs`
- **Method**: GET
- **Description**: Ruft Anwendungsprotokolleinträge aus Protokolldateien ab. Unterstützt das Lesen aktueller und rotierter Protokolldateien mit Tail-Funktionalität.
- **Authentication**: Erfordert Admin-Berechtigungen, eine gültige Sitzung und ein CSRF-Token
- **Query Parameters**:
  - `file` (optional): Zu lesender Protokolldateiname - `application.log`, `application.log.1`, `application.log.2` usw. Wenn nicht angegeben, wird eine Liste der verfügbaren Dateien zurückgegeben
  - `tail` (optional): Anzahl der Zeilen, die vom Ende der Datei zurückgegeben werden sollen (Standard: 1000, min: 1, max: 10000)
- **Response** (mit Datei-Parameter):

  ```json
  {
    "logs": "log content as string...",
    "fileSize": 1024000,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 5000,
    "currentFile": "application.log",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **Response** (ohne Datei-Parameter):

  ```json
  {
    "logs": "",
    "fileSize": 0,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 0,
    "currentFile": "",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **Fehler**: 
  - `400`: Ungültiger tail-Parameter (muss zwischen 1 und 10000 liegen) oder ungültiges Format des file-Parameters
  - `401`: Nicht autorisiert – Ungültige Sitzung oder CSRF-Token
  - `403`: Zugriff verweigert – Admin-Rechte erforderlich
  - `404`: Protokolldatei nicht gefunden
  - `500`: Lesen der Protokolldatei fehlgeschlagen
- **Hinweise**:
  - Nur für Admin-Benutzer zugänglich
  - Unterstützt das Lesen der Aktuell-Protokolldatei und rotierter Protokolldateien (bis zu 10 rotierte Dateien)
  - Gibt die Zuletzt N Zeilen (tail) der angegebenen Protokolldatei zurück
  - Der Name der Protokolldatei wird durch eine Umgebungsvariable bestimmt (Standard: `application.log`)
  - Gibt eine Liste der verfügbaren Protokolldateien zurück, wenn kein file-Parameter angegeben ist
  - Dateinamen werden validiert, um Directory-Traversal-Angriffe zu verhindern
  - Rotierte Dateien werden fortlaufend nummeriert (`.1`, `.2` usw.)

### Anwendungsprotokolle exportieren - `/api/application-logs/export` {/* #export-application-logs---apiapplication-logsexport */}
- **Endpunkt**: `/api/application-logs/export`
- **Methode**: GET
- **Beschreibung**: Exportiert Anwendungsprotokolleinträge im gefilterten Nur-Text-Format. Unterstützt das Filtern nach Protokollebene und Suchbegriff.
- **Authentifizierung**: Erfordert Admin-Rechte, eine gültige Sitzung und ein CSRF-Token
- **Abfrageparameter**:
  - `file` (erforderlich): Name der zu exportierenden Protokolldatei – `application.log`, `application.log.1`, `application.log.2` usw.
  - `logLevels` (optional): Durch Kommas getrennte Liste der einzuschließenden Protokollebenen – `INFO`, `WARN`, `ERROR` (Standard: `INFO,WARN,ERROR`)
  - `search` (optional): Suchbegriff zum Filtern von Protokollzeilen (Groß-/Kleinschreibung wird ignoriert)
- **Antwort**:
  - Content-Type: `text/plain`
  - Content-Disposition: `attachment; filename="duplistatus-logs-YYYY-MM-DDTHH-MM-SS.txt"`
  - Gefilterter Protokollinhalt als Nur-Text
- **Fehler**:
  - `400`: Der file-Parameter ist erforderlich oder hat ein ungültiges Format
  - `401`: Nicht autorisiert – Ungültige Sitzung oder CSRF-Token
  - `403`: Zugriff verweigert – Admin-Rechte erforderlich
  - `500`: Exportieren der Protokolle fehlgeschlagen
- **Hinweise**:
  - Nur für Admin-Benutzer zugänglich
  - Exportiert gefilterte Protokolleinträge basierend auf Protokollebene und Suchkriterien
  - Unterstützt das Filtern nach Protokollebenen: `INFO`, `WARN`, `ERROR`
  - Die Filterung nach Suchbegriffen ignoriert die Groß-/Kleinschreibung
  - Leere Zeilen werden automatisch herausgefiltert
  - Der Name der Protokolldatei wird durch eine Umgebungsvariable bestimmt (Standard: `application.log`)
  - Dateinamen werden validiert, um Directory-Traversal-Angriffe zu verhindern
  - Die exportierte Datei enthält einen Zeitstempel im Dateinamen
  - Nützlich für externe Analysen und Fehlerbehebung
