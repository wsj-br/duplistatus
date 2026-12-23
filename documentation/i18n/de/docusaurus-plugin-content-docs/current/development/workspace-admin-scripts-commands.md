# Workspace Admin Skripte & Befehle {/* #workspace-admin-scripts--commands */}

## Datenbank bereinigen {/* #clean-database */}

```bash
./scripts/clean-db.sh
```

Bereinigt die Datenbank durch Entfernen aller Daten, wobei das Datenbankschema und die Struktur erhalten bleiben.

>[!CAUTION]
> Mit Vorsicht verwenden, da dies alle vorhandenen Daten löscht.

## Build-Artefakte und Abhängigkeiten bereinigen {/* #clean-build-artefacts-and-dependencies */}

```bash
scripts/clean-workspace.sh
```

Entfernt alle Build-Artefakte, das Verzeichnis node_modules und andere generierte Dateien, um einen sauberen Zustand zu gewährleisten. Dies ist nützlich, wenn Sie eine Neuinstallation durchführen oder Abhängigkeitsprobleme beheben müssen. Der Befehl löscht:
- `node_modules/` Verzeichnis
- `.next/` Build-Verzeichnis
- `dist/` Verzeichnis
- `out/` Verzeichnis
- `.turbo/` Verzeichnis
- `pnpm-lock.yaml`
- `data/*.json` (Entwicklungs-JSON-Sicherung)
- `public/documentation`
- `documentation/.docusaurus`, `.cache`, `.cache-*`, `build`, `node_modules`, `pnpm-lock.yaml`
- `.genkit/` Verzeichnis
- `*.tsbuildinfo` Dateien
- pnpm Store-Cache (via `pnpm store prune`)
- Docker Build-Cache und System-Prune (Images, Netzwerke, Volumes)

## Docker Compose und Docker-Umgebung bereinigen {/* #clean-docker-compose-and-docker-environment */}

```bash
scripts/clean-docker.sh
```

Führt eine vollständige Docker-Bereinigung durch, was nützlich ist für:
- Freigeben von Speicherplatz
- Entfernen alter/ungenutzter Docker-Artefakte
- Aufräumen nach Entwicklungs- oder Testsitzungen
- Aufrechterhaltung einer sauberen Docker-Umgebung

## Pakete auf die Neueste Version aktualisieren {/* #update-the-packages-to-the-latest-version */}

Sie können Pakete manuell aktualisieren mit:

```bash
ncu --upgrade
pnpm update
```

Oder verwenden Sie das automatisierte Skript (bevorzugen Sie `source`, damit **nvm** auf Ihre aktuelle Shell angewendet wird; für **CI** oder nicht-interaktive Ausführungen verwenden Sie `CI=1` oder `UPGRADE_ALLOW_EXEC=1`):

```bash
source ./scripts/upgrade-dependencies.sh
```

Das `upgrade-dependencies.sh` Skript automatisiert den gesamten Prozess der Abhängigkeitsaktualisierung. Es ist projektunabhängig: Der Paketmanager, die Workspace-Pakete und der Prüfbefehl jedes Pakets werden automatisch erkannt (sodass sowohl die Root- als auch die `documentation/` Pakete aktualisiert werden, ohne hartcodierte Pfade). Es:
- Lädt die Tool-Einrichtung via `upgrade-tools.sh` (nvm / Node LTS, globales `pnpm`, `npm-check-updates`, `doctoc`)
- Führt **build-safe** Upgrades für jedes Paket durch: `npm-check-updates` löst die neuesten Versionen auf, dann werden install und `typecheck`/`lint` vom Workspace-Root aus ausgeführt. Upgrades, die die Prüfung nicht bestehen, werden durch Bearbeiten von `package.json` bisektiert (nicht `pnpm add`, was pnpm am Workspace-Root ablehnt). Eingebettete Peer-Gates fixieren `eslint` und `typescript`, wenn `eslint-plugin-react` / `typescript-eslint` die neueste Major-Version noch nicht zulassen.
- Aktualisiert die Workspace-pnpm-Lockdatei und installiert Abhängigkeiten
- Aktualisiert die browserslist-Datenbank
- Prüft auf Sicherheitslücken (`pnpm audit`) und wendet nicht-breaking Fixes an (`pnpm audit --fix`)
- Führt `pnpm check:domutils-compat` aus, wenn dieses Skript vorhanden ist, und gibt aus, ob der temporäre `packages/domutils-compat`-Wrapper entfernt werden kann
- **Priorisiert Sicherheit**: Wenn eine anfällige direkte Abhängigkeit nur durch ein Build-breaking Upgrade behoben werden kann, wird die sichere Version erzwungen und die Build-Fehler werden gemeldet, damit der Code auf Kompatibilität aktualisiert werden kann
- Gibt eine Zusammenfassung aus (upgegradete vs. übersprungene Build-breaking Pakete, behobene/verbleibende Sicherheitslücken und einen Pfad zum Manifest-Snapshot für ein manuelles Rollback)
- Kopiert `package.json` und Lockfiles mit `/usr/bin/cp`, damit ein gesourcter interaktiver `cp`-Alias (zum Beispiel `cp -i`) nicht zum Überschreiben dieser Dateien auffordert

Dieses Skript bietet einen vollständigen Workflow, um Abhängigkeiten aktuell und sicher zu halten.

## Auf ungenutzte Pakete Prüfen {/* #check-for-unused-packages */}

```bash
pnpm depcheck
```

## Version Informationen aktualisieren {/* #update-version-information */}

```bash
./scripts/update-version.sh
```

Dieses Skript aktualisiert automatisch die Versionsinformationen in mehreren Dateien, um diese synchron zu halten. Es:
- Extrahiert die Version aus `package.json`
- Aktualisiert die Datei `.env` mit der Variable `VERSION` (erstellt diese, falls sie nicht existiert)
- Aktualisiert `Dockerfile` mit der Variable `VERSION` (falls vorhanden)
- Aktualisiert das Versionsfeld in `documentation/package.json` (falls vorhanden)
- Aktualisiert nur, wenn sich die Version geändert hat
- Gibt eine Rückmeldung zu jedem Vorgang

## Ein GitHub-Release veröffentlichen {/* #publish-a-github-release */}

```bash
pnpm release:github:dry
pnpm release:github
```

`pnpm release:github:dry` schreibt `README.md` und die per gitignore ausgeschlossenen `RELEASE_NOTES_github_<version>.md` neu und stoppt, wenn sich getrackte Dateien ändern, damit Sie diese zuerst committen können. `pnpm release:github` aktualisiert nur diese Notizdatei, taggt `v<package.json version>` an HEAD, veröffentlicht das GitHub-Release und stellt die Docusaurus-Seite bereit. Siehe [Release Management](./release-management.md).

## Pre-Checks-Skript {/* #pre-checks-script */}

```bash
./scripts/pre-checks.sh
```

Dieses Skript führt Vorprüfungen durch, bevor der Entwicklungsserver gestartet, ein Build durchgeführt oder der Produktionsserver gestartet wird. Es:
- Stellt sicher, dass die Datei `.duplistatus.key` existiert (via `ensure-key-file.sh`)
- Aktualisiert die Versionsinformationen (via `update-version.sh`)

Dieses Skript wird automatisch von `pnpm dev`, `pnpm build` und `pnpm start-local` aufgerufen.

## Sicherstellen, dass die Schlüsseldatei existiert {/* #ensure-key-file-exists */}

```bash
./scripts/ensure-key-file.sh
```

Dieses Skript stellt sicher, dass die Datei `.duplistatus.key` im Verzeichnis `data` existiert. Es:
- Erstellt das Verzeichnis `data`, falls es nicht existiert
- Generiert eine neue zufällige 32-Byte-Schlüsseldatei, falls diese fehlt
- Setzt die Dateiberechtigungen auf 0400 (nur Lesen für den Besitzer)
- Korrigiert die Berechtigungen, falls diese falsch sind

Die Schlüsseldatei wird für kryptografische Operationen in der Anwendung verwendet.

## Wiederherstellung des Admin-Kontos {/* #admin-account-recovery */}

```bash
./admin-recovery <username> <new-password>
```

Dieses Skript ermöglicht die Wiederherstellung von Admin-Konten, falls diese gesperrt wurden oder das Passwort vergessen wurde. Es:
- Setzt das Passwort für den angegebenen Benutzer zurück
- Schaltet das Konto frei, falls es gesperrt war
- Setzt den Zähler für fehlgeschlagene Login-Versuche zurück
- Löscht das Flag „Passwortänderung erforderlich“
- Überprüft, ob das Passwort die Sicherheitsanforderungen erfüllt
- Protokolliert die Aktion im Überwachungsprotokoll

**Beispiel:**

```bash
./admin-recovery admin NewPassword123
```

>[!CAUTION]
> Dieses Skript modifiziert die Datenbank direkt. Nur verwenden, wenn es für die Kontowiederherstellung notwendig ist.

## Bilder kopieren {/* #copy-images */}

```bash
./scripts/copy-images.sh
```

Kopiert Bilddateien von `documentation/static/img` an die entsprechenden Stellen in der Anwendung:
- Kopiert `favicon.ico` nach `src/app/`
- Kopiert `duplistatus_logo.png` nach `public/images/`
- Kopiert `duplistatus_banner.png` nach `public/images/`

Nützlich, um Anwendungsbilder mit Dokumentationsbildern synchron zu halten.

## Wechsel zwischen lokalem oder npm ai-i18n-tools {/* #switch-local-or-npm-ai-i18n-tools */}

```bash
./scripts/link-ai-i18n-tools.sh --local
./scripts/link-ai-i18n-tools.sh --remote
pnpm i18n:tools --local
pnpm i18n:tools --remote
```

Richtet dieses Repo auf ein benachbartes [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) Checkout oder zurück auf das veröffentlichte npm-Paket aus und gibt dann die aufgelöste Version aus. `--local` schreibt `link:../ai-i18n-tools` (überschreiben Sie den Pfad mit `--path` oder `AI_I18N_TOOLS_PATH`), sodass `pnpm i18n:*` und `ai-i18n-tools/runtime` beide diesen Tree verwenden. Der Next.js Dev-Server folgt diesem Checkout, solange der Link vorhanden ist; starten Sie `pnpm dev` nach dem Wechsel neu. `--remote` installiert die neueste npm-Version als `^x.y.z`. Committen Sie den `link:`-Specifier nicht.

## Versionen zwischen Entwicklung und Docker vergleichen {/* #compare-versions-between-development-and-docker */}

```bash
./scripts/compare-versions.sh
```

Dieses Skript vergleicht die Versionen zwischen Ihrer Entwicklungsumgebung und einem laufenden Docker-Container. Es:
- Vergleicht SQLite-Versionen nur anhand der Hauptversion (z. B. 3.45.1 und 3.51.1 gelten als kompatibel und werden als "✅ (major)" angezeigt)
- Vergleicht Node-, npm- und duplistatus-Versionen exakt (müssen genau übereinstimmen)
- Zeigt eine formatierte Tabelle mit Alle Versionen-Vergleichen an
- Bietet eine Zusammenfassung mit farbcodierten Ergebnissen (✅ für Übereinstimmungen, ❌ für Abweichungen)
- Beendet mit Code 0, wenn Alle Versionen übereinstimmen, und mit 1, wenn es Abweichungen gibt

**Anforderungen:**
- Docker-Container mit dem Namen `duplistatus` muss ausgeführt werden
- Das Skript liest Versionsinformationen aus den Docker-Container-Protokollen

**Beispielausgabe:**

```
┌─────────────────────────┬──────────────────────────────┬──────────────────────────────┬──────────────┐
│ Component               │ Development                  │ Docker                       │   Match      │
├─────────────────────────┼──────────────────────────────┼──────────────────────────────┼──────────────┤
│ SQLite                  │ 3.45.1                       │ 3.51.1                       │ ✅ (major)   │
│ Node                    │ 24.12.0                      │ 24.12.0                      │ ✅           │
│ npm                     │ 10.9.2                       │ 10.9.2                       │ ✅           │
│ Duplistatus             │ 1.2.1                        │ 1.2.1                        │ ✅           │
└─────────────────────────┴──────────────────────────────┴──────────────────────────────┴──────────────┘
```

**Hinweis:** SQLite-Versionen werden nur anhand der Hauptversion verglichen, da verschiedene Patch-Versionen innerhalb derselben Hauptversion im Allgemeinen kompatibel sind. Das Skript zeigt an, ob SQLite-Versionen auf Hauptversionsebene übereinstimmen, sich aber in den Patch-Versionen unterscheiden.

## Anzeigen der Konfigurationen in der Datenbank {/* #viewing-the-configurations-in-the-database */}

```bash
sqlite3 data/backups.db "SELECT key, value FROM configurations;" | awk -F'|' '
  {print "\n" $1 ": "; 
   if(index($2,"{")>0) {print $2 |"jq -C ."; close("jq -C .")} 
   else {print $2;}}' | less -R
```

```bash
sqlite3 /var/lib/docker/volumes/duplistatus_data/_data/backups.db "SELECT key, value FROM configurations;" | awk -F'|' '
  {print "\n" $1 ": "; 
   if(index($2,"{")>0) {print $2 |"jq -C ."; close("jq -C .")} 
   else {print $2;}}' | less -R
```

## Sicherung Einstellungen anzeigen {/* #show-backup-settings */}

```bash
./scripts/show-backup-settings.sh [database_path]
```

Zeigt den Inhalt des Wertes `backup_settings` in der Konfigurationstabelle in einer formatierten Tabelle an. Nützlich für das Debugging von Benachrichtigungskonfigurationen. Standard-Datenbankpfad: `data/backups.db`.
