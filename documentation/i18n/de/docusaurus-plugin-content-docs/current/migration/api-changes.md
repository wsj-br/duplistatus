# Rückwärts-inkompatible API-Änderungen {/* #backward-incompatible-api-changes */}

Dieses Dokument beschreibt Breaking Changes an externen API-Endpunkten über verschiedene Versionen von duplicati hinweg. Externe API-Endpunkte sind solche, die für die Verwendung durch andere Anwendungen und Integrationen (z. B. Homepage-Integration) konzipiert sind.

## Übersicht {/* #overview */}

Dieses Dokument behandelt Breaking Changes an externen API-Endpunkten, die Integrationen, Skripte und Anwendungen betreffen, welche diese Endpunkte nutzen. Änderungen an internen API-Endpunkten, die von der Weboberfläche verwendet werden, werden automatisch gehandhabt und erfordern keine manuellen Aktualisierungen.

:::note
Externe API-Endpunkte werden nach Möglichkeit abwärtskompatibel gehalten. Breaking Changes werden nur eingeführt, wenn dies für Konsistenz, Sicherheit oder Funktionsverbesserungen erforderlich ist.
:::

## Versionsspezifische Änderungen {/* #version-specific-changes */}

### Version 1.3.0 {/* #version-130 */}

**Keine Breaking Changes an externen API-Endpunkten**

### Version 1.2.1 {/* #version-121 */}

**Keine Breaking Changes an externen API-Endpunkten**

### Version 1.1.x {/* #version-11x */}

**Keine Breaking Changes an externen API-Endpunkten**

### Version 1.0.x {/* #version-10x */}

**Keine Breaking Changes an externen API-Endpunkten**

### Version 0.9.x {/* #version-09x */}

**Keine Breaking Changes an externen API-Endpunkten**

Version 0.9.x führt eine Authentifizierung ein und erfordert, dass sich alle Benutzer anmelden. Beim Upgrade von Version 0.8.x:

1. **Authentifizierung erforderlich**: Alle Seiten und internen API-Endpunkte erfordern jetzt eine Authentifizierung
2. **Standard Admin-Konto**: Ein Standard Admin-Konto wird automatisch erstellt:
   - Benutzername: `admin`
   - Passwort: `Duplistatus09` (muss bei der ersten Anmeldung geändert werden)
3. **Sitzungs-Invalidierung**: Alle bestehenden Sitzungen werden ungültig gemacht
4. **Externer API-Zugriff**: Externe API-Endpunkte (`/api/summary`, `/api/lastbackup`, `/api/lastbackups`, `/api/upload`) bleiben zur Kompatibilität mit Integrationen und duplicati ohne Authentifizierung

### Version 0.8.x {/* #version-08x */}

**Keine Breaking Changes an externen API-Endpunkten**

Version 0.8.x führt keine Breaking Changes an externen API-Endpunkten ein. Die folgenden Endpunkte bleiben unverändert:

- `/api/summary` – Antwortstruktur unverändert
- `/api/lastbackup/{serverId}` – Antwortstruktur unverändert
- `/api/lastbackups/{serverId}` – Antwortstruktur unverändert
- `/api/upload` – Anforderungs-/Antwortformat unverändert

#### Sicherheitsverbesserungen {/* #security-enhancements */}

Obwohl keine Breaking Changes an Externe APIs vorgenommen wurden, enthält Version 0.8.x Sicherheitsverbesserungen:

- **CSRF-Schutz**: Die CSRF-Token-Validierung wird für zustandsändernde API-Anfragen erzwungen, aber Externe APIs bleiben kompatibel
- **Passwort-Sicherheit**: Passwort-Endpunkte sind aus Sicherheitsgründen auf die Benutzeroberfläche beschränkt

:::note
Diese Sicherheitsverbesserungen wirken sich nicht auf Externe APIs aus, die zum Lesen von Sicherung-Daten verwendet werden. Wenn Sie Benutzerdefinierte Skripte verwenden, die interne Endpunkte nutzen, erfordern diese möglicherweise eine CSRF-Token-Verarbeitung.
:::

### Version 0.7.x {/* #version-07x */}

Version 0.7.x führt mehrere Breaking Changes an Externe APIs ein, die Aktualisierungen an externen Integrationen erfordern.

#### Breaking Changes {/* #breaking-changes */}

##### Umbenennung von Feldern {/* #field-renaming */}

- `totalMachines` → `totalServers` im `/api/summary` Endpunkt
- `machine` → `server` in API-Antwortobjekten
- `backup_types_count` → `backup_jobs_count` im `/api/lastbackups/{serverId}` Endpunkt

##### Änderungen an Endpunkt-Pfaden {/* #endpoint-path-changes */}

- Alle API-Endpunkte, die zuvor `/api/machines/...` verwendeten, nutzen jetzt `/api/servers/...`
- Parameternamen wurden von `machine_id` in `server_id` geändert (URL-Kodierung funktioniert weiterhin mit beiden)

#### Änderungen an der Antwortstruktur {/* #response-structure-changes */}

Die Antwortstruktur für mehrere Endpunkte wurde zur Konsistenz aktualisiert:

##### `/api/summary` {/* #apisummary */}

**Vorher (0.6.x und früher):**

```json
{
  "totalMachines": 3,
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

**Nachher (0.7.x+):**

```json
{
  "totalServers": 3,  // Changed from "totalMachines"
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

##### `/api/lastbackup/{serverId}` {/* #apilastbackupserverid */}

**Vorher (0.6.x und früher):**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

**Nachher (0.7.x+):**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

##### `/api/lastbackups/{serverId}` {/* #apilastbackupsserverid */}

**Vorher (0.6.x und früher):**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_types_count": 2,  // Changed to "backup_jobs_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

**Nachher (0.7.x+):**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_jobs_count": 2,  // Changed from "backup_types_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

## Migrationsschritte {/* #migration-steps */}

Wenn Sie ein Upgrade von einer Version vor 0.7.x durchführen, befolgen Sie diese Schritte:

1. **Feldreferenzen aktualisieren**: Ersetzen Sie alle Referenzen auf alte Feldnamen durch neue
   - `totalMachines` → `totalServers`
   - `backup_types_count` → `backup_jobs_count`

2. **Objektschlüssel aktualisieren**: Ändern Sie `machine` zu `server` bei der Antwortanalyse
   - Aktualisieren Sie jeglichen Code, der auf `response.machine` zugreift, zu `response.server`

3. **Endpunktpfade aktualisieren**: Ändern Sie alle Endpunkte, die `/api/machines/...` verwenden, zu `/api/servers/...`
   - Hinweis: Parameter können weiterhin alte Bezeichner akzeptieren; Pfade sollten aktualisiert werden

4. **Integration testen**: Überprüfen Sie, ob Ihre Integration mit der neuen API-Struktur funktioniert
   - Alle Endpunkte testen, die Ihre Anwendung verwendet
   - Überprüfen Sie, ob die Antwortanalyse neue Feldnamen korrekt verarbeitet

5. **Dokumentation aktualisieren**: Aktualisieren Sie alle internen Dokumentationen, die auf die alte API verweisen
   - API-Beispiele und Feldnamensreferenzen aktualisieren

## Kompatibilität {/* #compatibility */}

### Abwärtskompatibilität {/* #backward-compatibility */}

- **Version 1.2.1**: Vollständig abwärtskompatibel mit der 1.1.x API-Struktur
- **Version 1.1.x**: Vollständig abwärtskompatibel mit der 1.0.x API-Struktur
- **Version 1.0.x**: Vollständig abwärtskompatibel mit der 0.9.x API-Struktur
- **Version 0.9.x**: Vollständig abwärtskompatibel mit der 0.8.x API-Struktur
- **Version 0.8.x**: Vollständig abwärtskompatibel mit der 0.7.x API-Struktur
- **Version 0.7.x**: Nicht abwärtskompatibel mit Versionen vor 0.7.x
  - Alte Feldnamen funktionieren nicht
  - Alte Endpunktpfade funktionieren nicht

### Zukünftige Unterstützung {/* #future-support */}

- Alte Feldnamen aus Versionen vor 0.7.x werden nicht unterstützt
- Alte Endpunktpfade aus Versionen vor 0.7.x werden nicht unterstützt
- Zukünftige Versionen behalten die Aktuell API-Struktur bei, sofern keine Breaking Changes erforderlich sind

## Zusammenfassung der externen API-Endpunkte {/* #summary-of-external-api-endpoints */}

Die folgenden externen API-Endpunkte werden zur Abwärtskompatibilität beibehalten und bleiben nicht authentifiziert:

| Endpoint | Method | Beschreibung | Breaking Changes |
|----------|--------|-------------|------------------|
| `/api/summary` | GET | Allgemeine Zusammenfassung von Sicherung-Vorgängen | 0.7.x: `totalMachines` → `totalServers` |
| `/api/lastbackup/{serverId}` | GET | Neueste Sicherung für einen Server | 0.7.x: `machine` → `server` |
| `/api/lastbackups/{serverId}` | GET | Aktuelle Sicherungen für alle Sicherungsaufträge | 0.7.x: `machine` → `server`, `backup_types_count` → `backup_jobs_count` |
| `/api/upload` | POST | Sicherungsdaten von duplicati Hochladen | Keine Breaking Changes |

## Hilfe benötigt? {/* #need-help */}

Wenn Sie Unterstützung bei der Aktualisierung Ihrer Integration benötigen:

- **API-Referenz**: Prüfen Sie die [API-Referenz](../api-reference/overview.md) für die aktuelle Endpunkt-Dokumentation
- **Externe APIs**: Siehe [Externe APIs](../api-reference/external-apis.md) für eine detaillierte Endpunkt-Dokumentation
- **Migrationsleitfaden**: Lesen Sie den [Migrationsleitfaden](version_upgrade.md) für allgemeine Migrationsinformationen
- **Versionshinweise**: Lesen Sie die versionsspezifischen [Versionshinweise](../release-notes/0.8.x.md) für zusätzlichen Kontext
- **Support**: Erstellen Sie ein Issue auf [GitHub](https://github.com/wsj-br/duplistatus/issues) für Support
