# Meistverwendete Befehle {/* #most-used-commands */}

## Im Entwicklungsmodus ausführen {/* #run-in-dev-mode */}

```bash
pnpm dev
```

Dies startet sowohl die Next.js-App (Port 8666) als auch den Cron-Dienst (Port 8667). Mit STRG+C werden beide gestoppt. Verwenden Sie `pnpm dev:next` oder `pnpm cron:dev`, um einen der beiden Prozesse einzeln auszuführen.

- **JSON-Dateispeicher**: Alle empfangenen Sicherungsdaten werden als JSON-Dateien im Verzeichnis `data` gespeichert. Diese Dateien werden unter Verwendung des Zeitstempels benannt, wann sie empfangen wurden, im Format `YYYY-MM-DDTHH-mm-ss-sssZ.json` (UTC-Zeit). Diese Funktion ist nur im Entwicklungsmodus aktiv und hilft beim Debugging, indem die von duplicati empfangenen Rohdaten beibehalten werden.

- **Ausführliche Protokollierung**: Die Anwendung protokolliert detailliertere Informationen über Datenbankvorgänge und API-Anfragen, wenn sie im Entwicklungsmodus ausgeführt wird.

- **Versionsaktualisierung**: Der Entwicklungsserver aktualisiert die Versionsinformationen automatisch vor dem Start, um sicherzustellen, dass die Neueste Version in der Anwendung angezeigt wird.

- **Backup-Löschung**: Auf der Server-Detailseite erscheint in der Tabelle der Sicherungen eine Löschen-Schaltfläche, mit der Sie einzelne Sicherungen löschen können. Diese Funktion ist besonders nützlich zum Testen und Debuggen der Überfällige Backups-Funktionalität.

## Den Produktionsserver starten (in der Entwicklungsumgebung) {/* #start-the-production-server-in-development-environment */}

Erstellen Sie zuerst die Anwendung für die lokale Produktion:

```bash
pnpm build-local
```

Starten Sie dann den Produktionsserver:

```bash
pnpm start-local
```

## Einen Docker-Stack starten (Docker Compose) {/* #start-a-docker-stack-docker-compose */}

```bash
pnpm docker:up
```

Oder manuell:

```bash
docker compose up --build -d
```

## Einen Docker-Stack stoppen (Docker Compose) {/* #stop-a-docker-stack-docker-compose */}

```bash
pnpm docker:down
```

Oder manuell:

```bash
docker compose down
```

## Docker-Umgebung bereinigen {/* #clean-docker-environment */}

```bash
pnpm docker:clean
```

Oder manuell:

```bash
./scripts/clean-docker.sh
```

Dieses Skript führt eine vollständige Docker-Bereinigung durch, was nützlich ist für:
- Freigeben von Speicherplatz
- Entfernen alter/ungenutzter Docker-Artefakte
- Aufräumen nach Entwicklungs- oder Test-Sitzungen
- Aufrechterhaltung einer sauberen Docker-Umgebung

## Ein Entwicklungs-Image erstellen (zum Testen lokal oder mit Podman) {/* #create-a-development-image-to-test-locally-or-with-podman */}

```bash
export $(grep -v '^#' .env | xargs) && docker build . -t wsj-br/duplistatus:devel-$VERSION
```
