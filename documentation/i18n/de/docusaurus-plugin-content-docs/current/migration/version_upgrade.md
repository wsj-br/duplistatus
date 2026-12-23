# Migrationsleitfaden {/* #migration-guide */}

Dieser Leitfaden erläutert, wie Sie ein Upgrade zwischen Versionen von duplistatus durchführen. Migrationen erfolgen automatisch – das Datenbankschema aktualisiert sich selbst, wenn Sie eine neue Version starten.

Manuelle Schritte sind nur erforderlich, wenn Sie Benachrichtigungsvorlagen angepasst haben (Version 0.8.x hat Vorlagenvariablen geändert) oder externe API-Integrationen aktualisiert werden müssen (Version 0.7.x hat API-Feldnamen geändert, Version 0.9.x erfordert Authentifizierung).

## Übersicht {/* #overview */}

duplistatus migriert Ihr Datenbankschema beim Upgrade automatisch. Das System:

1. Erstellt eine Sicherung Ihrer Datenbank, bevor Änderungen vorgenommen werden
2. Aktualisiert das Datenbankschema auf die Neueste Version
3. Behält Alle vorhandenen Daten bei (Server, Sicherung, Einstellungen)
4. Überprüft, ob die Migration erfolgreich abgeschlossen wurde

## Datenbank-Backup vor der Migration {/* #backing-up-your-database-before-migration */}

Vor dem Upgrade auf eine neue Version wird empfohlen, eine Sicherung Ihrer Datenbank zu erstellen. Dies stellt sicher, dass Sie Ihre Daten wiederherstellen können, falls während des Migrationsprozesses etwas schiefgeht.

### Wenn Sie Version 1.2.1 oder neuer verwenden {/* #if-youre-running-version-121-or-later */}

Verwenden Sie die integrierte Datenbank-Backup-Funktion:

1. Navigieren Sie zu [Einstellungen → Datenbankwartung](../user-guide/settings/database-maintenance.md) in der Weboberfläche
2. Wählen Sie im Bereich **Datenbank-Backup** ein Backup-Format aus:
   - **Datenbankdatei (.db)**: Binärformat – schnellste Sicherung, behält die gesamte Datenbankstruktur exakt bei
   - **SQL-Dump (.sql)**: Textformat – für Menschen lesbare SQL-Anweisungen
3. Klicken Sie auf **Backup herunterladen**
4. Die Sicherungsdatei wird mit einem Zeitstempel im Dateinamen auf Ihren Computer heruntergeladen

Weitere Details finden Sie in der Dokumentation zur [Datenbankwartung](../user-guide/settings/database-maintenance.md#database-backup).

Für eine vollständige Wiederherstellung auf einer anderen Instanz müssen Sie auch die zugehörige `/app/data/.duplistatus.key`-Datei aufbewahren. Der Datenbankexport enthält diese nicht. Halten Sie den Schlüssel privat und behalten Sie dessen `0400`-Berechtigungen bei. Ohne diesen Schlüssel müssen Sie verschlüsselte Einstellungen wie SMTP- und duplicati-Server-Passwörter erneut eingeben.

### Wenn Sie eine Version vor 1.2.1 verwenden {/* #if-youre-running-a-version-before-121 */}

#### Sicherung {/* #backup */}

Sie müssen die Datenbank manuell sichern, bevor Sie fortfahren. Die Datenbankdatei befindet sich unter `/app/data/backups.db` innerhalb des Containers.

##### Für Linux-Benutzer {/* #for-linux-users */}
Wenn Sie Linux verwenden, müssen Sie keine Hilfscontainer starten. Sie können den nativen Befehl `cp` verwenden, um die Datenbank direkt aus dem laufenden Container auf Ihren Host zu extrahieren.

###### Verwendung von Docker oder Podman: {/* #using-docker-or-podman */}

```bash
# Replace 'duplistatus' with your actual container name if different
docker cp duplistatus:/app/data/backups.db ./duplistatus-backup-$(date +%Y%m%d).db
```

(Wenn Sie Podman verwenden, ersetzen Sie einfach `docker` durch `podman` im obigen Befehl.)

##### Für Windows-Benutzer {/* #for-windows-users */}
Wenn Sie Docker Desktop unter Windows ausführen, gibt es zwei einfache Möglichkeiten, dies ohne die Befehlszeile zu handhaben:

###### Option A: Docker Desktop verwenden (am einfachsten) {/* #option-a-use-docker-desktop-easiest */}
1. Öffnen Sie das Docker Desktop Dashboard.
2. Gehen Sie zum Reiter „Containers“ und klicken Sie auf Ihren duplistatus-Container.
3. Klicken Sie auf den Reiter „Files“.
4. Navigieren Sie zu `/app/data/`.
5. Klicken Sie mit der rechten Maustaste auf `backups.db` und wählen Sie **Speichern** unter..., um sie in Ihre Windows-Ordner herunterzuladen.

###### Option B: PowerShell verwenden {/* #option-b-use-powershell */}
Wenn Sie das Terminal bevorzugen, können Sie PowerShell verwenden, um die Datei auf Ihren Desktop zu kopieren:

```powershell
docker cp duplistatus:/app/data/backups.db $HOME\Desktop\duplistatus-backup.db
```

##### Wenn Sie Bind-Mounts verwenden {/* #if-you-use-bind-mounts */}
Wenn Sie Ihren Container ursprünglich mit einem Bind-Mount eingerichtet haben (z. B. einen lokalen Ordner wie `/opt/duplistatus` dem Container zugeordnet haben), benötigen Sie überhaupt keine Docker-Befehle. Kopieren Sie die Datei einfach mit Ihrem Dateimanager:
- Linux: `cp /path/to/your/folder/backups.db ~/backups.db`
- Windows: Kopieren Sie die Datei einfach im **Datei-Explorer** aus dem Ordner, den Sie bei der Einrichtung festgelegt haben.

#### Wiederherstellen Ihrer Daten {/* #restoring-your-data */}
Wenn Sie Ihre Datenbank aus einer vorherigen Sicherung wiederherstellen müssen, befolgen Sie die nachstehenden Schritte basierend auf Ihrem Betriebssystem.

:::info[WICHTIG] 
Stoppen Sie den Container vor der Wiederherstellung der Datenbank, um eine Beschädigung der Dateien zu verhindern.
:::

##### Für Linux-Benutzer {/* #for-linux-users-1 */}
Der einfachste Weg zur Wiederherstellung besteht darin, die Sicherungsdatei zurück in den internen Speicherpfad des Containers zu „pushen“.

###### Verwendung von Docker oder Podman: {/* #using-docker-or-podman-1 */}

```bash
# stop the container
docker stop duplistatus

# Replace 'duplistatus-backup.db' with your actual backup filename
docker cp ./duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### Für Windows-Benutzer {/* #for-windows-users-1 */}
Wenn Sie Docker Desktop verwenden, können Sie die Wiederherstellung über die GUI oder PowerShell durchführen.

###### Option A: Docker Desktop (GUI) verwenden {/* #option-a-use-docker-desktop-gui */}
1. Stellen Sie sicher, dass der duplistatus-Container ausgeführt wird (Docker Desktop erfordert, dass der Container aktiv ist, um Dateien über die GUI hochzuladen).
2. Gehen Sie in Ihren Containereinstellungen auf die Registerkarte Dateien.
3. Navigieren Sie zu `/app/data/`.
4. Klicken Sie mit der rechten Maustaste auf die vorhandene backups.db und wählen Sie Löschen.
5. Klicken Sie auf die Schaltfläche Importieren (oder klicken Sie mit der rechten Maustaste in den Ordnerbereich) und wählen Sie Ihre Sicherungsdatei von Ihrem Computer aus.

Benennen Sie die importierte Datei in genau backups.db um, falls sie einen Zeitstempel im Namen hat.

Starten Sie den Container neu.

###### Option B: PowerShell verwenden {/* #option-b-use-powershell-1 */}

```powershell
# Copy the file from your Desktop back into the container
docker cp $HOME\Desktop\duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### Wenn Sie Bind-Mounts verwenden {/* #if-you-use-bind-mounts-1 */}
Wenn Sie einen lokalen Ordner verwenden, der dem Container zugeordnet ist, benötigen Sie keine speziellen Befehle.

1. Stoppen Sie den Container.
2. Kopieren Sie Ihre Sicherungsdatei manuell in Ihren zugeordneten Ordner (z. B. `/opt/duplistatus` oder `C:\duplistatus_data`).
3. Stellen Sie sicher, dass die Datei exakt `backups.db` heißt.
4. Starten Sie den Container.

:::note
Wenn Sie die Datenbank manuell wiederherstellen, können Berechtigungsfehler auftreten.

Prüfen Sie die Container-Protokolle und passen Sie die Berechtigungen bei Bedarf an. Weitere Informationen finden Sie im Abschnitt [Fehlerbehebung](#troubleshooting-your-restore--rollback) weiter unten.
::: 

## Automatischer Migrationsprozess {/* #automatic-migration-process */}

Wenn Sie eine neue Version starten, werden Migrationen automatisch ausgeführt:

1. **Sicherung Erstellt**: Eine Sicherung mit Zeitstempel wird in Ihrem Datenverzeichnis erstellt
2. **Schema-Aktualisierung**: Datenbanktabellen und -felder werden bei Bedarf aktualisiert
3. **Datenmigration**: Alle vorhandenen Daten bleiben erhalten und werden migriert
4. **Überprüfung**: Der Erfolg der Migration wird protokolliert

### Überwachung der Migration {/* #monitoring-migration */}

Prüfen Sie die Docker-Protokolle, um den Migrationsfortschritt zu überwachen:

```bash
docker logs <container-name>
```

Suchen Sie nach Meldungen wie:
- `"Found X pending migrations"`
- `"Running consolidated migration X.0..."`
- `"Migration X.0 completed successfully"`
- `"Database backup created: /path/to/backups-copy-YYYY-MM-DDTHH-MM-SS.db"`
- `"All migrations completed successfully"`

## Versionsspezifische Migrationshinweise {/* #version-specific-migration-notes */}

### Upgrade auf Version 1.6.0 (Schema v4.5) {/* #upgrading-to-version-160-schema-v45 */}

- Die Migrationen 4.4 und 4.5 werden beim Start automatisch ausgeführt. Bestehende Server starten als Nicht gruppiert; Backup-Verlauf, Benutzerzugriff und API-Key-Bereiche bleiben erhalten. Eine Neugruppierung oder ein Austausch der Schlüssel ist nicht erforderlich.
- Wenn Sie [group-scoped upload keys](../user-guide/settings/api-keys-settings.md) verwenden, verschieben Sie bereits registrierte Server in die entsprechende Gruppe, bevor Sie diese auf die neuen Schlüssel umstellen. Ein neuer Server tritt der Gruppe des Schlüssels bei seinem ersten Hochladen bei; ein Server, der bereits über **Backup-Protokolle sammeln** registriert wurde, wird durch einen Upload nicht verschoben.
- Der Produktionsstart löscht bestehende Sitzungen. Melden Sie sich nach dem Upgrade erneut an. Neue authentifizierte Sitzungen laufen nach 90 Tagen ab, sofern sie nicht vorher ungültig gemacht werden.
- Nach der nächsten Anmeldung werden bestehende Browser-Werte für Sprache, Design, Format-Gebietsschema und die anderen Anzeigeeinstellungen einmalig in das angemeldete Konto importiert.
- Ein bestehendes gespeichertes Intervall für die Überprüfung auf überfällige Backups bleibt unverändert. Neue Installationen prüfen alle 10 Minuten auf Überfällige Backups.
- Unveränderte gespeicherte Benachrichtigungsvorlagen werden automatisch aktualisiert, um `{server_group}` einzuschließen. Wenn Sie eine Vorlage angepasst haben, fügen Sie `{server_group}` selbst hinzu oder setzen Sie diese Vorlage bzw. Alle Vorlagen auf den Standard unter [Einstellungen → Vorlagen](../user-guide/settings/notification-templates.md) zurück.

Siehe die [release notes](../release-notes.md) für die Änderungen.

### Upgrade auf Version 0.9.x oder höher (Schema v4.0) {/* #upgrading-to-version-09x-or-later-schema-v40 */}

:::warning
**Authentifizierung ist jetzt erforderlich.** Alle Benutzer müssen sich nach dem Upgrade anmelden.
:::

#### Was sich automatisch ändert {/* #what-changes-automatically */}

- Datenbankschema migriert von v3.1 auf v4.0
- Neue Tabellen erstellt: `users`, `sessions`, `audit_log`
- Standard-Admin-Konto automatisch erstellt
- Alle bestehenden Sitzungen ungültig gemacht

#### Was Sie tun müssen {/* #what-you-must-do */}

1. **Anmelden** mit den Standard-Admin-Anmeldedaten:
   - Benutzername: `admin`
   - Passwort: `Duplistatus09`
2. **Passwort ändern**, wenn Sie dazu aufgefordert werden (erforderlich bei der ersten Anmeldung)
3. **Benutzer erstellen** für andere Benutzer (Einstellungen → Benutzer)
4. **Externe API-Integrationen aktualisieren**, um die Authentifizierung einzubeziehen (siehe [Backward-incompatible API changes](api-changes.md))
5. **Aufbewahrung der Audit-Protokolle konfigurieren**, falls erforderlich (Einstellungen → Überwachungsprotokoll)

#### Wenn Sie Gesperrt sind {/* #if-youre-locked-out */}

Verwenden Sie das Admin-Wiederherstellungstool:

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

Siehe [Admin Recovery Guide](../user-guide/admin-recovery.md) für Details.

### Upgrade auf Version 0.8.x {/* #upgrading-to-version-08x */}

#### Was sich automatisch ändert {/* #what-changes-automatically-1 */}

- Datenbankschema auf v3.1 aktualisiert
- Hauptschlüssel für die Verschlüsselung generiert (gespeichert in `.duplistatus.key`)
- Sitzungen ungültig gemacht (neue CSRF-geschützte Sitzungen erstellt)
- Passwörter mit neuem System verschlüsselt

#### Was Sie tun müssen {/* #what-you-must-do-1 */}

1. **Vorlagen für Meldungen aktualisieren**, falls Sie diese angepasst haben:
   - Ersetzen Sie `{backup_interval_value}` und `{backup_interval_type}` durch `{backup_interval}`
   - Standard-Vorlagen werden automatisch aktualisiert

#### Sicherheitshinweise {/* #security-notes */}

- Stellen Sie sicher, dass die Datei `.duplistatus.key` gesichert ist (hat 0400-Berechtigungen)
- Sitzungen laufen nach 24 Stunden ab

### Upgrade auf Version 0.7.x {/* #upgrading-to-version-07x */}

#### Was sich automatisch ändert {/* #what-changes-automatically-2 */}

- Tabelle `machines` wurde in `servers` umbenannt
- Felder `machine_id` wurden in `server_id` umbenannt
- Neue Felder hinzugefügt: `alias`, `notes`, `created_at`, `updated_at`

#### Was Sie tun müssen {/* #what-you-must-do-2 */}

1. **Externe API-Integrationen aktualisieren**:
   - Ändern Sie `totalMachines` → `totalServers` in `/api/summary`
   - Ändern Sie `machine` → `server` in API-Antwortobjekten
   - Ändern Sie `backup_types_count` → `backup_jobs_count` in `/api/lastbackups/{serverId}`
   - Aktualisieren Sie Endpunktpfade von `/api/machines/...` auf `/api/servers/...`
2. **Benachrichtigungsvorlagen aktualisieren**:
   - Ersetzen Sie `{machine_name}` durch `{server_name}`

Siehe [Nicht abwärtskompatible API-Änderungen](api-changes.md) für detaillierte Schritte zur API-Migration.

## Checkliste nach der Migration {/* #post-migration-checklist */}

Überprüfen Sie nach dem Upgrade:

- [ ] Alle Server werden korrekt im Dashboard angezeigt
- [ ] Backup-Verlauf ist vollständig und zugänglich
- [ ] Benachrichtigungen funktionieren (NTFY/E-Mail testen)
- [ ] Externe API-Integrationen funktionieren (falls zutreffend)
- [ ] Einstellungen sind zugänglich und korrekt
- [ ] Backup-Überwachung funktioniert korrekt
- [ ] Anmeldung erfolgreich (0.9.x+)
- [ ] Standard-Admin-Passwort geändert (0.9.x+)
- [ ] Benutzerkonten für andere Benutzer erstellt (0.9.x+)
- [ ] Externe API-Integrationen mit Authentifizierung aktualisiert (0.9.x+)

## Fehlerbehebung {/* #troubleshooting */}

### Migration schlägt fehl {/* #migration-fails */}

1. Festplattenspeicher prüfen (Sicherung erfordert Speicherplatz)
2. Schreibberechtigungen im Datenverzeichnis prüfen
3. Container-Logs auf spezifische Fehler überprüfen
4. Bei Bedarf aus Sicherung wiederherstellen (siehe Rollback unten)

### Daten fehlen nach der Migration {/* #data-missing-after-migration */}

1. Prüfen, ob Sicherung erstellt wurde (Datenverzeichnis prüfen)
2. Container-Logs auf Meldungen zur Sicherungserstellung prüfen
3. Integrität der Datenbankdatei prüfen

### Authentifizierungsprobleme (0.9.x+) {/* #authentication-issues-09x */}

1. Prüfen, ob Standard-Admin-Konto existiert (Logs prüfen)
2. Standard-Anmeldedaten versuchen: `admin` / `Duplistatus09`
3. Admin-Wiederherstellungstool verwenden, falls Gesperrt
4. Prüfen, ob Tabelle `users` in der Datenbank existiert

### API-Fehler {/* #api-errors */}

1. [Nicht abwärtskompatible API-Änderungen](api-changes.md) für Endpunkt-Aktualisierungen prüfen
2. Externe Integrationen mit neuen Feldnamen aktualisieren
3. Authentifizierung zu API-Anfragen hinzufügen (0.9.x+)
4. API-Endpunkte nach der Migration Testen

### Probleme mit dem Hauptschlüssel (0.8.x+) {/* #master-key-issues-08x */}

1. Sicherstellen, dass die Datei `.duplistatus.key` zugänglich ist
2. Prüfen, ob die Dateiberechtigungen 0400 sind
3. Container-Protokolle auf Fehler bei der Schlüsselgenerierung prüfen

### Podman DNS-Konfiguration {/* #podman-dns-configuration */}

Wenn Sie Podman verwenden und nach einem Upgrade Probleme mit der Netzwerkkonnektivität haben, müssen Sie möglicherweise die DNS-Einstellungen für Ihren Container konfigurieren. Weitere Details finden Sie im [DNS-Konfigurationsabschnitt](../installation/installation.md#configuring-dns-for-podman-containers) im Installationshandbuch.

## Rollback-Verfahren {/* #rollback-procedure */}

Wenn Sie ein Rollback auf eine vorherige Version durchführen müssen:

1. **Container stoppen**: `docker stop <container-name>` (oder `podman stop <container-name>`)
2. **Sicherung finden**: 
   - Wenn Sie eine Sicherung über die Weboberfläche (Version 1.2.1+) erstellt haben, verwenden Sie diese heruntergeladene Sicherungsdatei
   - Wenn Sie eine manuelle Volumesicherung erstellt haben, entpacken Sie diese zuerst
   - Automatische Migrationssicherungen befinden sich im Datenverzeichnis (mit Zeitstempel versehene `.db` Dateien)
3. **Datenbank wiederherstellen**: 
   - **Für Sicherungen über die Weboberfläche (Version 1.2.1+)**: Verwenden Sie die Wiederherstellungsfunktion unter **Einstellungen → Datenbankwartung** (siehe [Datenbankwartung](../user-guide/settings/database-maintenance.md#database-restore))
   - **Für manuelle Sicherungen**: Ersetzen Sie `backups.db` in Ihrem Datenverzeichnis/Volume durch die Sicherungsdatei
4. **Vorherige Image-Version verwenden**: Laden Sie das vorherige Container-Image herunter und führen Sie es aus
5. **Container starten**: Starten Sie mit der vorherigen Version

:::warning
Ein Rollback kann zu Datenverlust führen, wenn das neuere Schema nicht mit der älteren Version kompatibel ist. Stellen Sie immer sicher, dass Sie eine aktuelle Sicherung haben, bevor Sie ein Rollback versuchen.
:::

### Fehlerbehebung bei Wiederherstellung / Rollback {/* #troubleshooting-your-restore--rollback */}

Wenn die Anwendung nicht startet oder Ihre Daten nach einer Wiederherstellung oder einem Rollback nicht angezeigt werden, prüfen Sie die folgenden häufigen Probleme:

#### 1. Datenbank-Dateiberechtigungen (Linux/Podman) {/* #1-database-file-permissions-linuxpodman */}

Wenn Sie die Datei als `root`-Benutzer wiederhergestellt haben, hat die Anwendung innerhalb des Containers möglicherweise keine Berechtigung, diese zu lesen oder zu schreiben.

* **Das Symptom:** Protokolle zeigen "Permission Denied" oder "Read-only database."
* **Die Lösung:** Setzen Sie die Berechtigungen der Datei innerhalb des Containers zurück, um sicherzustellen, dass sie zugänglich ist.

```bash
# Set ownership (usually UID 1000 or the app user)
docker exec -u 0 duplistatus chown 1000:1000 /app/data/backups.db
# Set read/write permissions
docker exec -u 0 duplistatus chmod 664 /app/data/backups.db
```

#### 2. Falscher Dateiname {/* #2-incorrect-filename */}

Die Anwendung sucht spezifisch nach einer Datei namens `backups.db`.

* **Das Symptom:** Die Anwendung startet, sieht aber "leer" aus (wie eine Neuinstallation).
* **Die Lösung:** Prüfen Sie das Verzeichnis `/app/data/`. Wenn Ihre Datei `duplistatus-backup-2024.db` heißt oder eine `.sqlite`-Erweiterung hat, wird die App sie ignorieren. Verwenden Sie den Befehl `mv` oder die Docker Desktop-GUI, um sie exakt in `backups.db` umzubenennen.

#### 3. Container nicht neu gestartet {/* #3-container-not-restarted */}

Auf einigen Systemen kann die Verwendung von `docker cp` bei laufendem Container die Verbindung der Anwendung zur Datenbank nicht sofort "Aktualisieren".

* **Die Lösung:** Führen Sie nach einer Wiederherstellung immer einen vollständigen Neustart durch:

```bash
docker restart duplistatus
```

#### 4. Datenbank-Versionskonflikt {/* #4-database-version-mismatch */}

Wenn Sie eine Sicherung von einer wesentlich neueren Version von duplistatus in einer älteren Version der App wiederherstellen, ist das Datenbankschema möglicherweise inkompatibel.

* **Die Lösung:** Stellen Sie immer sicher, dass Sie dieselbe (oder eine neuere) Version des duplistatus-Images ausführen, mit der die Sicherung erstellt wurde. Prüfen Sie Ihre Version mit:

```bash
docker inspect duplistatus --format '{{.Config.Image}}'
```

## Versionen des Datenbankschemas {/* #database-schema-versions */}

| Anwendungsversion          | Schemaversion  | Wichtige Änderungen                                |
|----------------------------|----------------|----------------------------------------------------|
| 0.6.x und früher           | v1.0           | Ursprüngliches Schema                              |
| 0.7.x                      | v2.0, v3.0     | Konfigurationen hinzugefügt, Maschinen → Server umbenannt |
| 0.8.x                      | v3.1           | Erweiterte Sicherungsfelder, Verschlüsselungsunterstützung |
| 0.9.x–1.4.x                | v4.0           | Benutzerzugriffssteuerung, Authentifizierung, Audit-Protokollierung |
| 1.5.x                      | v4.1–v4.3      | API-Schlüssel, Tägliche Zusammenfassung und benutzerspezifischer Serverzugriff |
| 1.6.0                      | v4.4, v4.5     | Servergruppen, Tägliche Zusammenfassung für Gruppen und E-Mail-Empfänger für Backups sowie API-Schlüssel mit Gruppenbereich |

## Hilfe erhalten {/* #getting-help */}

- **Dokumentation**: [User Guide](../user-guide/overview.md)
- **API-Referenz**: [API Documentation](../api-reference/overview.md)
- **API-Änderungen**: [Backward-incompatible API changes](api-changes.md)
- **Release-Hinweise**: Prüfen Sie die [release notes](../release-notes.md) für detaillierte Änderungen
- **Community**: [GitHub Discussions](https://github.com/wsj-br/duplistatus/discussions)
- **Probleme**: [GitHub Issues](https://github.com/wsj-br/duplistatus/issues)
