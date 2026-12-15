# Cron-Dienst {/* #cron-service */}

Die Anwendung enthält einen separaten Cron-Dienst für die Verarbeitung geplanter Aufgaben:

## Cron-Dienst im Entwicklungsmodus starten {/* #start-cron-service-in-development-mode */}

`pnpm dev` startet den Cron-Dienst bereits zusammen mit Next.js. Um Cron allein auszuführen (zum Beispiel in einem zweiten Terminal):

```bash
pnpm cron:dev
```

## Cron-Dienst im Produktionsmodus starten {/* #start-cron-service-in-production-mode */}

```bash
pnpm cron:start
```

## Cron-Dienst lokal starten (zum Testen) {/* #start-cron-service-locally-for-testing */}

```bash
pnpm cron:start-local
```

Der Cron-Dienst läuft auf einem separaten Port (8667 in der Entwicklung, 9667 in der Produktion) und verarbeitet geplante Aufgaben wie Benachrichtigungen für überfällige Backups. Der Port kann über die Umgebungsvariable `CRON_PORT` konfiguriert werden.

Der Cron-Dienst umfasst:
- **Health check endpoint**: `/health` – Gibt den Dienst-Status und aktive Aufgaben zurück
- **Manuelle Aufgabenauslösung**: `POST /trigger/:taskName` – Führen Sie geplante Aufgaben manuell aus. Die Aufgabe `daily-summary-dispatch` wird auf dieser Route abgelehnt; verwenden Sie stattdessen Einstellungen → Tägliche Zusammenfassung **Zusammenfassung jetzt senden**
- **Aufgabenverwaltung**: `POST /start/:taskName` und `POST /stop/:taskName` – Steuern Sie einzelne Aufgaben
- **Konfigurationsneuladen**: `POST /reload-config` – Lädt die Konfiguration aus der Datenbank neu
- **Automatischer Neustart**: Der Dienst startet bei einem Absturz automatisch neu (verwaltet durch `docker-entrypoint.sh` in Docker-Bereitstellungen)
- **Watch-Modus**: Der Entwicklungsmodus beinhaltet Dateiüberwachung für automatische Neustarts bei Codeänderungen
- **Überwachung überfälliger Backups**: Automatisierte Prüfung und Benachrichtigung bei überfälligen Backups (wird standardmäßig alle 5 Minuten ausgeführt)
- **Versand der täglichen Zusammenfassung**: Sendet den Status-Snapshot einmal täglich zur gespeicherten Zeit der Täglichen Zusammenfassung in UTC (`minute hour * * *`). Der Standardwert für Neuinstallationen ist 01:00 UTC. Das Ändern der Sendezeit lädt diesen Zeitplan neu. Derselbe Durchlauf sendet jede aktivierte Gruppenzusammenfassung, auch wenn die vollständige Zusammenfassung Aus ist. Die vollständige Zusammenfassung wird gesendet, wenn Tägliche Zusammenfassung Aktiviert ist, und prüft die Uhrzeit nicht erneut.
- **Bereinigung des Überwachungsprotokolls**: Automatisierte Bereinigung alter Einträge im Überwachungsprotokoll (wird täglich um 02:00 UTC ausgeführt)
- **Datenbankkomprimierung**: Wöchentlich am Sonntag um 04:00 UTC. Löscht Backup-Zeilen, deren Server nicht mehr existieren, Server-Zeilen ohne verbleibende Backups, verbleibende `backup_settings`- und `overdue_notifications`-Schlüssel, bereinigt alte Zustellungszeilen der Täglichen Zusammenfassung und führt SQLite `VACUUM` aus
- **Aktualisierung der duplicati-Versionen**: Aktualisiert zwischengespeicherte neueste duplicati-Kanal-Versionen von GitHub Releases. Der Standardwert ist täglich um 03:00 UTC; Administratoren können das Intervall und die Startzeit unter [Einstellungen → duplicati-Versionen](../user-guide/settings/duplicati-versions.md) ändern.
- **Flexible Zeitplanung**: Konfigurierbare Cron-Ausdrücke für verschiedene Aufgaben
- **Datenbankintegration**: Nutzt dieselbe SQLite-Datenbank wie die Hauptanwendung
- **RESTful API**: Vollständige API für Dienstverwaltung und Überwachung
- **Lokale Bindung**: Lauscht standardmäßig auf `127.0.0.1` (`CRON_BIND_HOST`). Bindungen außerhalb von Loopback erfordern `CRON_SERVICE_SECRET`
