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
- **Configuration reload**: `POST /reload-config` – Konfiguration aus der Datenbank neu laden
- **Automatic restart**: Der Dienst startet bei einem Absturz automatisch neu (wird bei Docker-Bereitstellungen von `docker-entrypoint.sh` verwaltet)
- **Watch mode**: Der Entwicklungsmodus umfasst eine Dateiüberwachung für automatische Neustarts bei Codeänderungen
- **Overdue Backups**-Überwachung: Automatisierte Prüfung und Benachrichtigung bei überfälligen Backups (wird standardmäßig alle 10 Minuten ausgeführt)
- **Tägliche Zusammenfassung**: Sendet einmal täglich einen Schnappschuss des Status zum gespeicherten Zeitpunkt der Täglichen Zusammenfassung in UTC (`minute hour * * *`). Der Standard für Neuinstallationen ist 01:00 UTC. Das Ändern der Sendezeit lädt diesen Zeitplan neu. Derselbe Durchlauf sendet jede aktivierte Gruppenzusammenfassung, auch wenn die vollständige Zusammenfassung Aus ist. Die vollständige Zusammenfassung wird gesendet, wenn Tägliche Zusammenfassung Aktiviert ist, und prüft die Uhrzeit nicht erneut.
- **Bereinigung Überwachungsprotokoll**: Automatisierte Bereinigung alter Einträge im Überwachungsprotokoll (wird täglich um 02:00 Uhr UTC ausgeführt)
- **Datenbankkomprimierung**: Wöchentlich am Sonntag um 04:00 Uhr UTC. Löscht Sicherungszeilen, deren Server nicht mehr existiert, Serverzeilen ohne verbleibende Sicherungen, verbleibende `backup_settings`- und `overdue_notifications`-Schlüssel, verbleibende `user.<userId>`-Einstellungszeilen, bereinigt alte Zeilen der Täglichen Zusammenfassung und führt SQLite `VACUUM` aus
- **Aktualisieren duplicati-Version**: Aktualisiert die zwischengespeicherten neuesten duplicati-Kanal-Versionen von GitHub Releases. Der Standard ist täglich um 03:00 Uhr UTC; Administratoren können das Intervall und die Startzeit unter [Einstellungen → duplicati-Versionen](../user-guide/settings/duplicati-versions.md) ändern.
- **Flexible Zeitplanung**: Konfigurierbare Cron-Ausdrücke für verschiedene Aufgaben
- **Datenbankintegration**: Nutzt dieselbe SQLite-Datenbank wie die Hauptanwendung
- **RESTful API**: Vollständige API für Dienstverwaltung und Überwachung
- **Lokale Bindung**: Lauscht standardmäßig auf `127.0.0.1` (`CRON_BIND_HOST`). Bindungen außerhalb von Loopback erfordern `CRON_SERVICE_SECRET`
