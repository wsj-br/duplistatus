# Test-Skripte {/* #test-scripts */}

Das Projekt enthält mehrere Test-Skripte, die bei der Entwicklung und beim Testen helfen:

> [!NOTE]
> Veraltete Helfer im Repository-Stammverzeichnis `pnpm` für das Debugging von überfälligen Backups, SMTP-Matrix-Tests und Cron-Port-Prüfungen wurden entfernt. Verwenden Sie die Benutzeroberfläche der Anwendung (**Einstellungen → Backup-Überwachung**), authentifizierte HTTP-APIs und `curl` gegen den Cron-Dienst, wie unten dokumentiert.

## Testdaten generieren {/* #generate-test-data */}

```bash
pnpm generate-test-data --servers=N
```

Dieses Skript generiert Test-Backup-Daten für mehrere Server und Backups.

Der Parameter `--servers=N` ist **obligatorisch** und gibt die Anzahl der zu generierenden Server an (1-30).

Verwenden Sie die Option `--upload`, um die generierten Daten an den `/api/upload` zu senden.

```bash
pnpm generate-test-data --servers=N --upload
pnpm generate-test-data --servers=N --upload --api-key=YOUR_UPLOAD_KEY
```

`--api-key` ist erforderlich, wenn unter Einstellungen → API-Schlüssel die Anforderung von Schlüsseln aktiviert ist. Das Skript führt bei HTTP 429 einen erneuten Versuch durch, sodass ein großer `--upload`-Lauf innerhalb der Standard-Ratenbegrenzungen bleibt.

**Beispiele:**

```bash
# Generate data for 5 servers
pnpm generate-test-data --servers=5

# Generate data for 1 server with upload mode
pnpm generate-test-data --upload --servers=1

# Generate data for all 30 servers
pnpm generate-test-data --servers=30
```

Das Skript erstellt außerdem drei Servergruppen und weist jeden generierten Server einer dieser Gruppen zu:

- **Produktion**: Anwendungsserver wie `DB-PROD-01`, `WEB-PROD-01` und `API-PROD-01`
- **Infrastruktur**: Server wie `BK-DR-01`, `MON-PROD-01`, `LB-PROD-01` und `DNS-PROD-01`
- **Büro**: `MAIL-PROD-01`, `CRM-PROD-01`, `DOC-PROD-01`, `HR-PROD-01` und `COMP-PROD-01`
- **Nicht gruppiert**: `DEV-TEST-01` und `QA-TEST-01`

Eine Gruppe wird nur erstellt, wenn mindestens ein generierter Server zu ihr gehört. Der direkte Datenbankmodus entfernt zuerst vorhandene Gruppen. Ein gruppenbezogener API-Schlüssel wird deaktiviert, was der Löschung der Gruppe in der App entspricht.

Das Skript weist duplicati-Versionen **pro Server** zu (dieselbe Berichtszeichenfolge wird für jedes Backup dieses Servers geschrieben):

- **70–80% Aktuell**: verwendet das neueste zwischengespeicherte Stabil-Release von `configurations.duplicati_versions`, falls verfügbar, andernfalls ein festgelegtes Fallback (`2.1.0.5_stable`).
- **Verbleibend älter**: eine strikt vorherige Stabil-Version, sodass das Dashboard-Badge als veraltet (gelb) angezeigt wird.
- Der Direkt-DB-Modus löscht zuerst `configurations`, stellt dann den Versions-Cache wieder her oder befüllt ihn, damit der Vergleich zwischen aktuell/veraltet sofort funktioniert.
- Kleine Anzahlen können nicht immer in den Bereich von 70–80% fallen: `--servers=1` ist zu 100% aktuell; `--servers=2` oder `3` behält mindestens einen älteren Server; `--servers=6` sind 5 aktuelle (83%). `--servers=12` (verwendet von `pnpm take-screenshots`) ist **9 aktuell / 3 älter**.
- Wenn `pnpm take-screenshots` den Datensatz später auf drei Server reduziert, behält es den geschützten überfälligen Server und **mindestens einen Server mit älterer Version**.

>[!CAUTION]
> Dieses Skript löscht alle vorherigen Daten in der Datenbank und ersetzt sie durch Testdaten.
> Sichern Sie Ihre Datenbank, bevor Sie dieses Skript ausführen.

## Überfällige Prüfungen und Cron-Konnektivität (Entwicklung) {/* #overdue-checks-and-cron-connectivity-development */}

### Prüfen auf ein überfälliges Backup {/* #run-an-overdue-backup-check */}

Während die App läuft:

- **Benutzeroberfläche (empfohlen):** Öffnen Sie **Einstellungen → Backup-Überwachung** und verwenden Sie **Überfällige Backups testen**. Dies führt dieselbe Logik wie der geplante Job über authentifizierte `POST /api/notifications/check-overdue` aus.

### Integrität des Cron-Dienstes {/* #cron-service-health */}

```bash
curl http://localhost:8667/health
curl http://localhost:8666/api/cron/health
```

### Simulieren eines bestimmten Datums oder einer bestimmten Zeit {/* #simulating-a-specific-date-or-time */}

Es gibt keine integrierte CLI zum Injizieren einer simulierten „Aktuell“-Zeit. Informationen zu Algorithmen und Ideen für manuelle Tests finden Sie in der Repository-Datei `dev/OVERDUE_DETECTION_ALGORITHM.md` und der Implementierung in `src/lib/overdue-backup-checker.ts`.

## CSV-Export validieren {/* #validate-csv-export */}

```bash
pnpm validate-csv-export
```

Dieses Skript validiert die CSV-Export-Funktionalität. Es:
- Testet die Generierung von CSV-Exporten
- Überprüft Datenformat und -struktur
- Prüft die Datenintegrität in exportierten Dateien

Nützlich, um sicherzustellen, dass CSV-Exporte vor Releases korrekt funktionieren.

## NTFY-Server temporär blockieren (zum Testen) {/* #temporarily-block-ntfy-server-for-testing */}

```bash
sudo ./scripts/temporary_ntfy.sh_block.sh
```

Dieses Skript blockiert temporär den ausgehenden Netzwerkzugriff auf den NTFY-Server (`ntfy.sh`), um den Mechanismus für die Benachrichtigungswiederholung zu testen. Es:
- Löst die IP-Adresse des NTFY-Servers auf
- Fügt eine iptables-Regel hinzu, um ausgehenden Datenverkehr zu blockieren
- Blockiert für 10 Sekunden (konfigurierbar)
- Entfernt die Blockierregel automatisch beim Beenden
- Erfordert Root-Rechte (sudo)

>[!CAUTION]
> Dieses Skript ändert iptables-Regeln und erfordert Root-Rechte. Nur zum Testen von Mechanismen für die Benachrichtigungswiederholung verwenden.

## Testen von Datenbankmigrationen {/* #database-migration-testing */}

Das Projekt enthält Skripte zum Testen von Datenbankmigrationen von älteren Versionen auf die Aktuell-Version. Diese Skripte stellen sicher, dass Datenbankmigrationen korrekt funktionieren und die Datenintegrität gewahrt bleibt.

### Migrationstestdaten generieren {/* #generate-migration-test-data */}

```bash
./scripts/generate-migration-test-data.sh
```

Dieses Skript generiert Testdatenbanken für mehrere historische Versionen der Anwendung. Es:

1. **Stoppt und entfernt** alle vorhandenen Docker-Container
2. **Für jede Version** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21):
   - Entfernt vorhandene Datenbankdateien
   - Erstellt eine Versions-Tag-Datei
   - Startet einen Docker-Container mit der spezifischen Version
   - Wartet, bis der Container bereit ist
   - Generiert Testdaten mit `pnpm generate-test-data`
   - Erstellt einen Screenshot der Benutzeroberfläche mit Testdaten
   - Stoppt und entfernt den Container
   - Leert WAL-Dateien und speichert das Datenbankschema
   - Kopiert die Datenbankdatei nach `scripts/migration_test_data/`

**Anforderungen:**
- Docker muss installiert und konfiguriert sein
- Chromium (via Playwright) muss installiert sein
- Root/sudo-Zugriff für Docker-Vorgänge
- Das Docker-Volume `duplistatus_data` muss vorhanden sein

**Ausgabe:**
- Datenbankdateien: `scripts/migration_test_data/backups_<VERSION>.db`
- Schemadateien: `scripts/migration_test_data/backups_<VERSION>.schema`
- Screenshots: `scripts/migration_test_data/duplistatus_test_data_<VERSION>.png`

**Konfiguration:**
- Anzahl der Server: Einstellung über die Variable `SERVERS` (Standard: 3)
- Datenverzeichnis: `/var/lib/docker/volumes/duplistatus_data/_data`
- Port: 9666 (Port des Docker-Containers)

>[!CAUTION]
> Dieses Skript erfordert Docker und stoppt/entfernt vorhandene Container. Es erfordert außerdem sudo-Zugriff für Docker-Vorgänge und Dateisystemzugriff. Führen Sie zuerst `pnpm take-screenshots:install` aus, um den Playwright Chromium-Browser zu installieren, falls Sie dies noch nicht getan haben.

>[!IMPORTANT]
> Dieses Skript sollte nur einmal ausgeführt werden, da der Entwickler bei neuen Versionen die Datenbankdatei und Screenshots direkt in das Verzeichnis `scripts/migration_test_data/` kopieren kann. Führen Sie während der Entwicklung einfach das Skript `./scripts/test-migrations.sh` aus, um die Migrationen zu testen.

### Testen von Datenbankmigrationen {/* #test-database-migrations */}

```bash
./scripts/test-migrations.sh
```

Dieses Skript testet Datenbankmigrationen von alten Versionen auf die aktuelle Version (4.0). Es:

1. **Für jede Version** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21):
   - Erstellt eine temporäre Kopie der Testdatenbank
   - Führt den Migrationsprozess unter Verwendung von `test-migration.ts` aus
   - Validiert die migrierte Datenbankstruktur
   - Überprüft auf erforderliche Tabellen und Spalten
   - Verifiziert, dass die Datenbankversion 4.0 ist
   - Bereinigt temporäre Dateien

**Anforderungen:**
- Testdatenbanken müssen in `scripts/migration_test_data/` vorhanden sein
- Werden durch vorheriges Ausführen von `generate-migration-test-data.sh` generiert

**Ausgabe:**
- Farbcodierte Testergebnisse (grün für bestanden, rot für fehlgeschlagen)
- Zusammenfassung der bestandenen und fehlgeschlagenen Versionen
- Detaillierte Fehlermeldungen für fehlgeschlagene Migrationen
- Exit-Code 0, wenn alle Tests bestanden wurden, 1, falls einer fehlschlägt

**Was validiert wird:**
- Datenbankversion ist nach der Migration 4.0
- Alle erforderlichen Tabellen sind vorhanden: `servers`, `backups`, `configurations`, `users`, `sessions`, `audit_log`, `db_version`
- Erforderliche Spalten sind in jeder Tabelle vorhanden
- Datenbankstruktur ist korrekt

**Beispielausgabe:**

```
==========================================
Database Migration Test Suite
==========================================

Testing migrations from old versions to version 4.0
Test data directory: /path/to/migration_test_data
Temporary directory: /path/to/migration_test_data/.tmp

----------------------------------------
Testing version: v0.4.0
----------------------------------------
  Copying database file to temporary location...
  Running migration test...
✅ Version v0.4.0: Migration test PASSED

==========================================
Test Summary
==========================================

✅ Passed versions (5):
  ✓ v0.4.0
  ✓ v0.5.0
  ✓ v0.6.1
  ✓ 0.7.27
  ✓ 0.8.21

All migration tests passed!
```

**Verwendung:**

```bash
# Run all migration tests
./scripts/test-migrations.sh

# Check exit code
echo $?  # 0 = all passed, 1 = some failed
```

>[!NOTE]
> Dieses Skript verwendet intern das TypeScript-Migrations-Testskript (`test-migration.ts`). Das Testskript validiert die Datenbankstruktur nach der Migration und stellt die Datenintegrität sicher.

## SMTP und E-Mail (Entwicklung) {/* #smtp-and-email-development */}

Konfigurieren Sie SMTP unter **Einstellungen → E-Mail** und verwenden Sie die E-Mail-Test- und Benachrichtigungsabläufe innerhalb der App. Die früheren Hilfsskripte `pnpm set-smtp-test-config` und `pnpm test-smtp-connections` wurden aus dem Repository entfernt.

## Testen des Docker-Entrypoint-Skripts {/* #test-docker-entrypoint-script */}

```bash
pnpm test-entrypoint
```

Dieses Skript stellt einen Test-Wrapper für `docker-entrypoint.sh` in der lokalen Entwicklung bereit. Es richtet die Umgebung ein, um die Entrypoint-Protokollierungsfunktionalität zu testen, und stellt sicher, dass Protokolle in `data/logs/` geschrieben werden, damit die Anwendung darauf zugreifen kann.

**Was es tut:**

1. **Erstellt immer eine neue Version**: Führt automatisch `pnpm build-local` aus, um vor dem Testen einen neuen Build zu erstellen (kein manuelles Erstellen erforderlich)
2. **Erstellt Cron-Dienst**: Stellt sicher, dass der Cron-Dienst erstellt wird (`dist/cron-service.cjs`)
3. **Richtet Docker-ähnliche Struktur ein**: Erstellt notwendige symbolische Links und Verzeichnisstrukturen, um die Docker-Umgebung nachzuahmen
4. **Führt Entrypoint-Skript aus**: Führt `docker-entrypoint.sh` mit den entsprechenden Umgebungsvariablen aus
5. **Bereinigung**: Entfernt beim Beenden automatisch temporäre Dateien

**Verwendung:**

```bash
# Run the test (builds fresh version automatically)
pnpm test-entrypoint
```

**Umgebungsvariablen:**
- `PORT=8666` – Port für den Next.js-Server (entspricht `start-local`)
- `CRON_PORT=8667` – Port für den Cron-Dienst
- `VERSION` – Automatisch auf das Format `test-YYYYMMDD-HHMMSS` eingestellt

**Ausgabe:**
- Protokolle werden in `data/logs/application.log` geschrieben (für die Anwendung zugänglich)
- Die Konsolenausgabe zeigt die Ausführung des Entrypoint-Skripts
- Drücken Sie Strg+C zum Stoppen und Testen der Protokoll-Leerung

**Anforderungen:**
- Das Skript muss aus dem Stammverzeichnis des Repositorys ausgeführt werden (pnpm erledigt dies automatisch)
- Das Skript verarbeitet automatisch alle Voraussetzungen (Build, Cron-Dienst usw.)

**Anwendungsfälle:**
- Lokales Testen von Änderungen am Entrypoint-Skript vor der Docker-Bereitstellung
- Überprüfung der Protokollrotation und Protokollierungsfunktionalität
- Testen des ordnungsgemäßen Herunterfahrens und der Signalverarbeitung
- Debugging des Verhaltens des Entrypoint-Skripts in einer lokalen Umgebung

## Tägliche Zusammenfassung Validierung {/* #daily-summary-validation */}

```bash
pnpm validate-daily-summary
```

Führt deterministische Prüfungen für die Zeitplanung der Tägliche Zusammenfassung (einschließlich Sommerzeit), Snapshot-Aggregation (nur die neuesten Sicherung-Aufträge), das Bereinigen veralteter Einstellungen für Benachrichtigungen, verwaiste Sicherung-/Server-Einträge, Markdown-Bereinigung, die Ausrichtung von Spalten in Klartexttabellen, Ansprüche im Zustellungs-Ledger sowie die Migration von Schema 4.1 auf 4.2 mit angepassten Vorlagen durch. Sendet keine E-Mail oder NTFY.
