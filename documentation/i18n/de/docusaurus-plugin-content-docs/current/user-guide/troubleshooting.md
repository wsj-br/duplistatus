# Fehlerbehebung {/* #troubleshooting */}

### Dashboard lädt nicht {/* #dashboard-not-loading */}
- Prüfen Sie, ob der Container ausgeführt wird: `docker ps`
- Stellen Sie sicher, dass Port 9666 erreichbar ist
- Prüfen Sie die Container-Protokolle: `docker logs duplistatus`
- Wenn Sie einen Reverse-Proxy verwenden, prüfen Sie die Protokolle des Reverse-Proxys auf Fehler
- Wenn Sie IP-Zulassungslisten verwenden, prüfen Sie die Protokolle der IP-Zulassungsliste auf Fehler

### Keine Backup-Daten {/* #no-backup-data */}
- Überprüfen Sie die duplicati-Konfiguration des Servers
- Prüfen Sie die Netzwerkverbindung zwischen den Servern
- Überprüfen Sie die duplistatus-Protokolle auf Fehler
- Stellen Sie sicher, dass Backup-Aufträge ausgeführt werden
- Wenn Sie API-Schlüssel verwenden, stellen Sie sicher, dass der API-Schlüssel korrekt ist, der Bereich korrekt ist und nicht abgelaufen ist (ein Schlüssel zum Lesen kann nicht hochladen)

### Benachrichtigungen funktionieren nicht {/* #notifications-not-working */}
- Prüfen Sie die Benachrichtigungskonfiguration
- Überprüfen Sie die Konnektivität zum NTFY-Server (falls NTFY verwendet wird)
- Testen Sie die Benachrichtigungseinstellungen
- Prüfen Sie die Benachrichtigungsprotokolle
- Wenn Sie Administrator sind, suchen Sie nach der roten Sirene in der Symbolleiste und öffnen Sie die verknüpfte E-Mail- oder NTFY-Einstellungsseite. Siehe [Zustellungsfehler](delivery-failures.md).

### Neue Backups werden nicht angezeigt {/* #new-backups-not-showing */}

Wenn Sie duplicati-Server-Warnungen wie `HTTP Response request failed for:` und `Failed to send message: System.Net.Http.HttpRequestException:` sehen und neue Backups nicht im Dashboard oder Backup-Verlauf erscheinen:

- **duplicati-Konfiguration prüfen**: Bestätigen Sie, dass duplicati korrekt konfiguriert ist, um JSON an **duplistatus** zu senden. Verwenden Sie ab duplicati 2.0.9.106 `--send-http-json-urls` mit Verweis auf `/api/upload`. Verwenden Sie bei älteren duplicati-Versionen `--send-http-url` mit `--send-http-result-output-format=Json`. Siehe [Duplicati Server Configuration](../installation/duplicati-server-configuration.md).
- **Netzwerkkonnektivität prüfen**: Stellen Sie sicher, dass der duplicati-Server eine Verbindung zum **duplistatus**-Server herstellen kann. Bestätigen Sie, dass der Port korrekt ist (Standard: `9666`).
- **HTTP 401**: API-Schlüssel sind erforderlich und der Upload-URL fehlt ein gültiger Upload-Bereich-Schlüssel. Fügen Sie `?api_key=` hinzu, wie unter [API-Schlüssel](settings/api-keys-settings.md) beschrieben.
- **HTTP 403**: Der Schlüsselbereich ist falsch (ein Schlüssel zum Lesen kann nicht hochladen) oder der duplicati-Host befindet sich nicht auf der [externen API-IP-Zulassungsliste](settings/ip-allowlist-settings.md).
- **HTTP 413**: Der JSON-Bericht ist größer als das Upload-Größenlimit (Standard 5 MB). Verringern Sie `--send-http-max-log-lines` oder erhöhen Sie das Limit unter Einstellungen → API-Schlüssel.
- **HTTP 429**: Das Upload-Ratenlimit pro IP wurde überschritten. Warten Sie auf `Retry-After` oder erhöhen Sie die Limits, wenn viele Aufträge gleichzeitig fertiggestellt werden.
- **duplicati-Protokolle überprüfen**: Suchen Sie in den duplicati-Protokollen nach HTTP-Anfragefehlern.
- **Doppelte Berichterstattung**: Wenn Sie auch Formularberichte an [Duplicati Monitoring](https://www.duplicati-monitoring.com/) senden, kann ein Fehler oder HTTP 500 von diesem Dienst duplicati daran hindern, den JSON-Bericht an **duplistatus** zu senden. Formular-URLs werden zuerst gesendet. Siehe [Reporting to duplistatus and Duplicati Monitoring](../installation/duplicati-server-configuration.md#reporting-to-duplistatus-and-duplicati-monitoring).

### Doppelte Server auf dem Dashboard {/* #duplicate-servers-on-the-dashboard */}

Wenn derselbe Server mehr als einmal auf dem Dashboard erscheint, geschieht dies meist nach dem [Sammeln von Backup-Protokollen](collect-backup-logs.md) oder nach der Neuinstallation bzw. dem Upgrade des duplicati-Servers.

**Ursachen:**

- **Geänderte `machine_id`**: Wenn Sie duplicati neu installieren oder aktualisieren, kann sich die `machine_id` des Servers ändern, und **duplistatus** behandelt ihn dann als neuen Server.
- **duplicati-API-Fehler**: In neueren Versionen von duplicati gibt es einen Fehler, bei dem einige API-Endpunkte die `identity`-ID und die `machine_id` vermischen. Diese Inkonsistenz führt dazu, dass **duplistatus** denselben Server unter verschiedenen IDs registriert und Duplikate erzeugt.

**Lösung:**

1. Führen Sie auf dem **duplicati-Server** **einen** der folgenden Schritte aus:
    - Bearbeiten Sie die Dateien `identity.txt` und `machineid.txt` so, dass beide Dateien die **gleiche** ID enthalten; oder
    - Öffnen Sie **duplicati → Einstellungen → Erweiterte Optionen → Machine-id** und legen Sie einen Wert fest (dieser wird automatisch ausgefüllt – akzeptieren Sie einfach den vorgeschlagenen Wert).
2. **Starten** Sie den duplicati-Server neu, damit die Änderung wirksam wird.
3. Führen Sie in **duplistatus** die doppelten Einträge über [Einstellungen → Datenbankwartung → Doppelte Server zusammenführen](settings/database-maintenance.md#merge-duplicate-servers) zusammen.

### Benachrichtigungen funktionieren nicht (detailliert) {/* #notifications-not-working-detailed */}

Wenn Benachrichtigungen nicht gesendet oder empfangen werden:

- **NTFY-Konfiguration prüfen**: Stellen Sie sicher, dass NTFY-URL und Thema korrekt sind. Verwenden Sie die Schaltfläche **Test-Benachrichtigung senden**, um dies zu testen.
- **Netzwerkkonnektivität prüfen**: Überprüfen Sie, ob **duplistatus** Ihren NTFY-Server erreichen kann. Prüfen Sie gegebenenfalls die Firewall-Einstellungen.
- **Benachrichtigungseinstellungen prüfen**: Bestätigen Sie, dass Benachrichtigungen für die relevanten Backups aktiviert sind.

### Verfügbare Versionen werden nicht angezeigt {/* #available-versions-not-appearing */}

Wenn Backup-Versionen nicht auf dem Dashboard oder der Details-Seite angezeigt werden:

- **duplicati-Konfiguration Prüfen**: Stellen Sie sicher, dass `send-http-log-level=Information` und `send-http-max-log-lines=500` in den erweiterten Optionen von duplicati konfiguriert sind. duplicati behält die ersten N Protokollzeilen bei. Wenn die Versionsliste weiterhin fehlt, erhöhen Sie das Limit oder verwenden Sie `0`, wenn Sie nicht gleichzeitig Berichte an die Backup-Überwachung senden. Die **Anzahl** der Versionen kann weiterhin aus den JSON-Statistiken hervorgehen, wenn die detaillierte Liste fehlt. Siehe [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions).
- **duplicati 2.4.1.0 und neuer**: Wenn die Anzahl vorhanden ist, aber die Liste der Zeitstempel leer ist, wurden die Aufbewahrungszeilen möglicherweise durch `-redacted-` ersetzt. Siehe [Version list empty after Duplicati 2.4.1.0](#version-list-empty-after-duplicati-2410).

### Versionsliste nach duplicati 2.4.1.0 leer {/* #version-list-empty-after-duplicati-2410 */}

Wenn die Anzahl der verfügbaren Versionen weiterhin angezeigt wird, die Liste der Zeitstempel nach dem Upgrade von duplicati auf 2.4.1.0 oder neuer jedoch leer ist:

- Öffnen Sie ein aktuelles Backup-Protokoll in **duplistatus**. Die Zeilen `Backups to consider:`, `Time frames and intervals pairs:` und `All backups to delete:` zeigen `-redacted-` anstelle von Daten.
- Öffnen Sie auf diesem duplicati-Server **Einstellungen → Standardoptionen** (oder die erweiterten Optionen des Backups) und fügen Sie `--allow-paths-in-log-messages=true` hinzu. Lassen Sie `--reduced-reporting` ungesetzt, da diese Option den Nachrichtentext entfernt.
- Führen Sie das Backup erneut aus. Der nächste Bericht füllt die Liste. Bereits gespeicherte Berichte bleiben geschwärzt.

Diese Option sendet auch lokale Dateipfade aus Warnungen und Fehlern im HTTP-Bericht. Siehe [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions).

### Überfälliges Backup – Warnmeldungen funktionieren nicht {/* #overdue-backup-alerts-not-working */}

Wenn Backup-Benachrichtigungen für überfällige Backups nicht gesendet werden:

- **Überfällige Konfiguration Prüfen**: Bestätigen Sie, dass die Backup-Überwachung für das Backup aktiviert ist. Überprüfen Sie das erwartete Intervall und die Toleranzeinstellungen.
- **Benachrichtigungshäufigkeit Prüfen**: Wenn diese auf **Einmalig** eingestellt ist, werden Warnungen nur einmal pro überfälligem Ereignis gesendet.
- **Cron-Dienst Prüfen**: Stellen Sie sicher, dass der Cron-Dienst, der auf überfällige Backups überwacht, ordnungsgemäß ausgeführt wird. Prüfen Sie die Anwendungsprotokolle auf Fehler. Stellen Sie sicher, dass der Cron-Dienst über den konfigurierten Port (Standard: `8667`) erreichbar ist.

### Backup-Protokolle sammeln funktioniert nicht {/* #collect-backup-logs-not-working */}

Wenn die manuelle Sammlung der Backup-Protokolle fehlschlägt:

- **Serverzugriff auf duplicati Prüfen**: Überprüfen Sie, ob Hostname und Port des duplicati-Servers korrekt sind. Bestätigen Sie, dass der Fernzugriff in duplicati aktiviert ist. Stellen Sie sicher, dass das Passwort für die Authentifizierung korrekt ist.
- **Netzwerkkonnektivität Prüfen**: Testen Sie die Konnektivität von **duplistatus** zum duplicati-Server. Bestätigen Sie, dass der Port des duplicati-Servers erreichbar ist (Standard: `8200`).
  Wenn Sie beispielsweise Docker verwenden, können Sie `docker exec -it <container-name> /bin/sh` nutzen, um auf die Befehlszeile des Containers zuzugreifen und Netzwerk-Tools wie `ping` und `curl` auszuführen.

    ```bash
    docker exec -it duplistatus /bin/sh
    ping duplicati-server.local
    curl -I http://duplicati-server.local:8200
    ```

Prüfen Sie auch die DNS-Konfiguration innerhalb des Containers (weitere Informationen unter [DNS Configuration for Podman Containers](../installation/installation.md#configuring-dns-for-podman-containers))

- Auf **duplicati 2.4 und später** listet `/api/v1/systeminfo` `machine-id` mit einem leeren Standard auf und `/api/v1/serversettings` macht `--machine-id` nur verfügbar, wenn es explizit überschrieben wird. **Neuen Server einrichten** und **Backup-Protokolle sammeln** lesen `--machine-id` aus den Server-Einstellungen, sofern vorhanden; andernfalls registrieren sie den Server mit einer vorläufigen ID (`pending-*`) unter seinem gemeldeten `MachineName` und ersetzen diese automatisch durch die echte `machine-id` von duplicati, sobald das erste Backup-Hochladen eintrifft.

### Upgrade von einer früheren Version (vor 0.9.x) und Anmeldung nicht möglich {/* #upgrade-from-an-earlier-version-before-09x-and-cant-login */}

**duplistatus** erfordert seit Version 0.9.x eine Benutzerauthentifizierung. Ein Standard-`admin`-Konto wird automatisch erstellt, wenn die Anwendung zum ersten Mal installiert oder von einer früheren Version aktualisiert wird: 
    - Benutzername: `admin`
    - Passwort: `Duplistatus09`

Sie können nach der ersten Anmeldung zusätzliche Benutzerkonten unter [Settings > Users](settings/user-management-settings.md) erstellen.

### Admin-Passwort verloren oder ausgesperrt {/* #lost-admin-password-or-locked-out */}

Wenn Sie Ihr Administrator-Passwort verloren haben oder von Ihrem Konto ausgesperrt wurden (Sie können `/login` weiterhin öffnen):

- **Admin-Wiederherstellungsskript Verwenden**: Siehe die Anleitung [Admin Account Recovery](admin-recovery.md) für Anweisungen zur Wiederherstellung des Administratorzugriffs in Docker-Umgebungen.
- **Container-Zugriff Überprüfen**: Stellen Sie sicher, dass Sie über Docker-Exec-Zugriff auf den Container verfügen, um das Wiederherstellungsskript auszuführen.

Wenn der Browser vor dem Anmelden **Access denied** (HTTP 403) anzeigt, handelt es sich um eine [IP-Zulassungsliste-Sperre](#locked-out-by-ip-allowlist) und nicht um ein vergessenes Passwort. Das Admin-Wiederherstellungsskript kann diese nicht umgehen.

### Gesperrt durch IP-Zulassungsliste {/* #locked-out-by-ip-allowlist */}

Wenn Einstellungen → [IP-Zulassungsliste](settings/ip-allowlist-settings.md) mit einem fehlenden oder falschen CIDR aktiviert ist, weist der Proxy die Anfrage vor der Authentifizierung ab. Typische Symptome:

- Seiten (`/`, `/login`, `/settings`, …) geben ein einfaches **Access denied** (HTTP 403) als Text zurück.
- Sitzungs- und Admin-APIs geben JSON `{ "errorCode": "IP_NOT_ALLOWED" }` zurück.
- `/api/health` und `/api/ping` geben ebenfalls 403 von einer nicht gelisteten IP zurück, wenn eine der Zulassungslisten aktiviert ist. Sie antworten weiterhin über Loopback. Anmelde-Cookies helfen hier nicht.

Um zu bestätigen, dass die Anwendung während einer Sperre läuft, führen Sie den Test innerhalb des Containers aus (Loopback ist immer erlaubt):

```bash
docker exec duplistatus curl -sf http://127.0.0.1:9666/api/ping
```

Der Speicherpfad versucht dies zu verhindern: Sie können die **Admin**-Liste nicht aktivieren, es sei denn, Ihre aktuelle IP ist bereits in den CIDRs enthalten (außer beim Speichern über Loopback). Sie können sich dennoch selbst aussperren, indem Sie ein CIDR verwenden, das jetzt passt, aber später nicht mehr (VPN, DHCP, anderes Netzwerk), indem Sie Vertrauenswürdige Proxys falsch konfigurieren oder indem Sie die Liste von `127.0.0.1` / `::1` aktivieren, ohne diese Adresse hinzuzufügen.

Umgebungsvariablen überschreiben die Datenbank, sodass Sie die Wiederherstellung ohne die Benutzeroberfläche durchführen können. Sie schreiben die Einstellungen nicht um; ein Neustart ist erforderlich, damit der Prozess sie übernimmt.

**Deaktivieren Sie die Admin-Liste** (übliche Wiederherstellung):

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

**Oder lassen Sie sie aktiviert und fügen Sie ein CIDR hinzu, das Ihre aktuelle IP enthält:**

```bash
ADMIN_IP_ALLOWLIST=203.0.113.10/32
```

Starten Sie anschließend die Anwendung neu:

- **Docker Compose**: Setzen Sie die gleichen Schlüssel unter `environment` in `docker-compose.yml` (die Datei enthält kommentierte Beispiele) und erstellen Sie den App-Container neu. `docker exec` ändert keine Umgebungsvariablen eines laufenden Containers.
- **Lokal / systemd**: Exportieren Sie die Variable in der Dienstumgebung und starten Sie den Next.js-Prozess neu (nicht nur den Cron-Dienst).

Nachdem Sie die Benutzeroberfläche wieder öffnen können:

1. Melden Sie sich an und korrigieren Sie die CIDRs und Vertrauenswürdige Proxys unter Einstellungen → IP-Zulassungsliste.
2. Entfernen Sie die Umgebungsüberschreibung, damit die Einstellungen wieder die Quelle der Wahrheit sind.

Die **externe API**-Zulassungsliste (`/api/upload`, `/api/summary`, `/api/lastbackup*`) sperrt das Dashboard nicht. Stellen Sie sie auf die gleiche Weise mit `EXTERNAL_API_IP_ALLOWLIST_ENABLED=false` oder `EXTERNAL_API_IP_ALLOWLIST` wieder her. Wenn duplicati-Uploads nach dem Aktivieren dieser Liste mit HTTP 403 fehlschlagen, siehe [New Backups Not Showing](#new-backups-not-showing). Die Wiederherstellung von Vertrauenswürdige Proxys verwendet `IP_TRUSTED_PROXIES` (ein nicht leerer Wert impliziert ebenfalls trust-proxy).

Siehe [IP-Zulassungsliste](settings/ip-allowlist-settings.md#environment-overrides) und [Environment Variables](../installation/environment-variables.md).

### Datenbank-Backup und Migration {/* #database-backup-and-migration */}

Beim Migrieren von früheren Versionen oder beim Erstellen einer Sicherung:

**Wenn Sie Version 1.2.1 oder neuer ausführen:**
- Verwenden Sie die integrierte Datenbank-Backup-Funktion unter [Einstellungen → Datenbankwartung](user-guide/settings/database-maintenance.md)
- Wählen Sie Ihr bevorzugtes Format (.db oder .sql) und klicken Sie auf **Backup herunterladen**
- Die Sicherungsdatei wird auf Ihren Computer heruntergeladen
- Siehe [Datenbankwartung](settings/database-maintenance.md#database-backup) für detaillierte Anweisungen

**Wenn Sie eine Version vor 1.2.1 ausführen:**
- Sie müssen die Sicherung manuell durchführen. Weitere Informationen finden Sie im [Migration Guide](../migration/version_upgrade.md#backing-up-your-database-before-migration).

Falls weiterhin Probleme auftreten, versuchen Sie die folgenden Schritte:

1.  **Anwendungsprotokolle prüfen**: Wenn Sie Docker verwenden, führen Sie `docker logs <container-name>` aus, um detaillierte Fehlerinformationen zu überprüfen.
2.  **Konfiguration validieren**: Prüfen Sie alle Konfigurationseinstellungen in Ihrem Container-Management-Tool (Docker, Portainer, Podman usw.), einschließlich Ports, Netzwerk und Berechtigungen.
3.  **Netzwerkkonnektivität verifizieren**: Bestätigen Sie, dass alle Netzwerkverbindungen Stabil sind. 
4.  **Cron-Dienst prüfen**: Stellen Sie sicher, dass der Cron-Dienst neben der Hauptanwendung ausgeführt wird. Prüfen Sie die Protokolle für beide Dienste.
5.  **Dokumentation konsultieren**: Weitere Informationen finden Sie im Installationshandbuch und in der README-Datei.
6.  **Probleme melden**: Wenn das Problem weiterhin besteht, reichen Sie bitte ein detailliertes Issue im [duplistatus GitHub-Repository](https://github.com/wsj-br/duplistatus/issues) ein.

<br/>

# Zusätzliche Ressourcen {/* #additional-resources */}

- **Installationshandbuch**: [Installationshandbuch](../installation/installation.md)
- **duplicati-Dokumentation**: [docs.duplicati.com](https://docs.duplicati.com)
- **API-Dokumentation**: [API-Referenz](../api-reference/overview.md)
- **GitHub-Repository**: [wsj-br/duplistatus](https://github.com/wsj-br/duplistatus)
- **Entwicklerhandbuch**: [Entwicklerhandbuch](../development/setup.md)
- **Datenbankschema**: [Datenbankdokumentation](../development/database)

### Support {/* #support */}
- **GitHub Issues**: [Fehler melden oder Funktionen anfragen](https://github.com/wsj-br/duplistatus/issues)
