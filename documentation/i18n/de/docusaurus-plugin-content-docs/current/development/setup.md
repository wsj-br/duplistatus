# Entwicklungseinrichtung {/* #development-setup */}

## Voraussetzungen {/* #prerequisites */}

- Docker / Docker Compose
- Node.js (siehe `engines.node` in `package.json`)
- pnpm (siehe `engines.pnpm` / `packageManager` in `package.json`)
- SQLite3
- Inkscape (für die Übersetzung von SVG-Dokumentationen und den PNG-Export; nur erforderlich, wenn Sie `translate` oder `translate:svg` ausführen)
- bat/batcat (um eine schöne Version der `translate:help` anzuzeigen)
- direnv (um die `.env*` Dateien automatisch zu laden)
- Playwright Chromium (führen Sie `pnpm take-screenshots:install` nach `pnpm install` aus; dies führt `playwright install chromium` aus)

## Schritte {/* #steps */}

### 1. Repository klonen: {/* #1-clone-the-repository */}

    ```bash
    git clone https://github.com/wsj-br/duplistatus.git
    cd duplistatus
    ```

### 2. Abhängigkeiten installieren (Debian/Ubuntu): {/* #2-install-dependencies-debianubuntu */}

    ```bash
    sudo apt update
    sudo apt install sqlite3 git inkscape bat -y
    sudo apt install -y build-essential python3 python3-dev python3-setuptools make g++ gcc pkg-config 
    ```

### 3. Alte Node.js-Installationen entfernen (falls bereits installiert) {/* #3-remove-old-nodejs-installations-if-you-already-have-it-installed */}

    ```bash
    sudo apt-get purge nodejs npm -y
    sudo apt-get autoremove -y
    sudo rm -rf /usr/local/bin/npm 
    sudo rm -rf /usr/local/share/man/man1/node* 
    sudo rm -rf /usr/local/lib/dtrace/node.d
    rm -rf ~/.npm
    rm -rf ~/.node-gyp
    sudo rm -rf /opt/local/bin/node
    sudo rm -rf /opt/local/include/node
    sudo rm -rf /opt/local/lib/node_modules
    sudo rm -rf /usr/local/lib/node*
    sudo rm -rf /usr/local/include/node*
    sudo rm -rf /usr/local/bin/node*
    ```

### 4. Node.js und pnpm installieren: {/* #4-install-nodejs-and-pnpm */}

    ```bash
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
    source ~/.bashrc
    nvm install --lts
    nvm use --lts
    npm config set allow-scripts=pnpm --location=user
    npm install -g pnpm npm-check-updates doctoc
    ```

### 5. direnv-Unterstützung einrichten {/* #5-set-up-direnv-support */}

Fügen Sie diese Zeilen zu Ihrer `~/.bashrc` Datei hinzu

    ```bash 
    # direnv support (apt install direnv)
    eval "$(direnv hook bash)"
    ```

mit diesem Befehl:

    ```bash 
    (echo "# direnv support (apt install direnv)"; echo 'eval "$(direnv hook bash)') >> ~/.bashrc
    ```

führen Sie im Basisverzeichnis des Repositorys Folgendes aus:

    ```bash
    direnv allow
    ```

Fügen Sie diese Zeilen zu Ihrer `~/.profile` Datei hinzu

    ```bash 
    # export the Bash environment (needed for code editor or AI Agents to load it).
    export BASH_ENV="$HOME/.bashrc"
    ```

mit diesem Befehl:

    ```bash 
    (echo "# export the Bash environment (needed for code editor or AI Agents to load it)."; \
     echo 'export BASH_ENV="$HOME/.bashrc"') >> ~/.profile
    ```

  :::info
  Sie müssen das Terminal neu öffnen oder gegebenenfalls den Code-Editor (Visual Studio Code, 
  Cursor, Lingma, Antigravity, Zed, ...) Schließen, damit diese Änderungen wirksam werden.
  :::

### 6. Erstellen Sie die `.env` Datei im Basisverzeichnis des Repositorys mit diesen Variablen. {/* #6-create-the-env-file-at-the-repository-basedir-with-these-variables */}

- Sie können einen beliebigen Wert für `VERSION` verwenden; er wird bei der Verwendung der Entwicklungsskripte automatisch aktualisiert.
- Verwenden Sie zufällige Passwörter für `ADMIN_PASSWORD` und `USER_PASSWORD`; diese Passwörter werden im `pnpm take-screenshots` Skript verwendet.
- Sie erhalten den `OPENROUTER_API_KEY` von [openrouter.ai](https://openrouter.ai).

    ```bash
    VERSION=x.x.x

    # Development user passwords
    ADMIN_PASSWORD="admin_secret"
    USER_PASSWORD="user_secret"


    # Openrouter.ai API key for translation scripts in documentation 
    OPENROUTER_API_KEY=sk-or-v1-your-key-for-translate-files
    ```

## Verfügbare Skripte {/* #available-scripts */}

Das Projekt enthält mehrere npm-Skripte für verschiedene Entwicklungsaufgaben:

### Entwicklungsskripte {/* #development-scripts */}
- `pnpm dev` – Startet den Next.js-Entwicklungsserver (Port 8666) und den Cron-Dienst (Port 8667) gemeinsam über `concurrently` (einschließlich Vorab-Prüfungen). CTRL-C beendet beide. `NODE_OPTIONS` für Next.js lädt `scripts/dev-preload.cjs`, was `scripts/peer-ip.cjs` (TCP-Peer-Adresse für IP-Allowlists) und Zeitstempel für Anforderungsprotokolle anwendet.
- `pnpm dev:next` – Startet nur den Next.js-Entwicklungsserver auf Port 8666 (kein Cron).
- `pnpm build` – Erstellt die Anwendung für die Produktion (einschließlich Vorab-Prüfungen)
- `pnpm lint` – Führen Sie ESLint aus, um die Codequalität zu Prüfen
- `pnpm typecheck` – Führen Sie die TypeScript-Typenprüfung aus
- `scripts/upgrade-dependencies.sh` – Build-sicheres Upgrade jedes Workspace-Pakets (automatisch erkannt). Löst die neuesten Versionen mit `npm-check-updates` auf, installiert vom Workspace-Stammverzeichnis aus und behält nur Upgrades bei, die die `typecheck`/`lint` jedes Pakets bestehen (Peer-Gates fixieren `eslint` / `typescript`, wenn der Lint-Stack die neueste Hauptversion nicht zulässt). Führt dann `pnpm audit` / `audit --fix` aus und wendet Sicherheitsfixes, die Codeänderungen erfordern, erzwingend an (und meldet diese). Aktualisiert die Workspace-Lockfile und browserslist. Wann `scripts/check-domutils-compat.js` vorhanden ist, wird zudem gemeldet, ob `packages/domutils-compat` entfernt werden kann. Bevorzugen Sie `source ./scripts/upgrade-dependencies.sh`, damit **nvm** auf Ihre Shell angewendet wird; verwenden Sie in CI oder Automatisierung `CI=1` oder `UPGRADE_ALLOW_EXEC=1`, wenn Sie die Datei direkt ausführen. Siehe auch `scripts/upgrade-tools.sh` nur für Node/pnpm-Tools.
- `pnpm check:domutils-compat` – Meldet, ob `packages/domutils-compat` noch erforderlich ist. Das Upgrade-Skript führt diese Prüfung automatisch aus. Entfernen Sie diesen temporären Wrapper nur, wenn die Prüfung ergibt, dass kein installiertes Paket mehr die wiederhergestellten `domutils`-Hilfsprogramme benötigt.
- `scripts/clean-workspace.sh` – Bereinigen des Workspaces
- `pnpm i18n:tools --local` / `--remote` – Verknüpfen Sie einen gleichgeordneten `ai-i18n-tools`-Checkout oder stellen Sie das neueste npm-Paket wieder her (`scripts/link-ai-i18n-tools.sh`). Starten Sie `pnpm dev` nach dem Wechsel neu, damit der Next.js Server den verknüpften Checkout übernimmt. Committen Sie nicht den `link:`-Spezifizierer.

**Hinweis:** Das Skript `preinstall` erzwingt automatisch pnpm als Paketmanager.

### Dokumentationsskripte {/* #documentation-scripts */}

Diese Skripte müssen aus dem Verzeichnis `documentation/` ausgeführt werden:

- `pnpm start` – Erstellt und stellt die Dokumentations-Website im Produktionsmodus bereit (Standard-Port 3000)
- `pnpm start:en` – Startet den Dokumentations-Entwicklungsserver auf Englisch (Hot Reloading Aktiviert)
- `pnpm start:fr` – Startet den Dokumentations-Entwicklungsserver in französischer Sprache (Hot Reloading Aktiviert)
- `pnpm start:de` – Startet den Dokumentations-Entwicklungsserver in deutscher Sprache (Hot Reloading Aktiviert)
- `pnpm start:es` – Startet den Dokumentations-Entwicklungsserver in spanischer Sprache (Hot Reloading Aktiviert)
- `pnpm start:pt-br` – Startet den Dokumentations-Entwicklungsserver in portugiesischer Sprache (Brasilien) (Hot Reloading Aktiviert)
- `pnpm build` – Erstellt die Dokumentations-Website für die Produktion
- `pnpm write-translations` – Extrahiert übersetzbare Zeichenfolgen aus der Dokumentation
- `pnpm translate` – Übersetzt Dokumentationsdateien mithilfe von KI (siehe [Translation Workflow](translation-workflow))
- `pnpm lint` – Führt ESLint auf den Dokumentationsquelldateien aus

Die Entwicklungsserver (`start:*`) bieten Hot Module Replacement für eine schnelle Entwicklung. Der Standard-Port ist 3000.

### Produktionsskripte {/* #production-scripts */}
- `pnpm build-local` – Erstellt und bereitet die lokale Produktion vor (einschließlich Vorab-Prüfungen, kopiert statische Dateien in das Standalone-Verzeichnis)
- `pnpm start-local` – Startet den Produktionsserver lokal (Port 8666, einschließlich Vorab-Prüfungen). **Hinweis:** Führen Sie zuerst `pnpm build-local` aus. Startet den Standalone-Server mit `--require ./scripts/peer-ip.cjs`.
- `pnpm start` – Startet den Produktionsserver (Port 9666) mit demselben Peer-IP-Preload. Docker verwendet `docker-entrypoint.sh`, um dasselbe Skript zu laden.

### Docker-Skripte {/* #docker-scripts */}
- `pnpm docker:up` – Startet den Docker Compose-Stack
- `pnpm docker:down` – Stoppt den Docker Compose-Stack
- `pnpm docker:clean` – Bereinigt die Docker-Umgebung und den Cache
- `pnpm docker:devel` – Erstellt ein Docker-Entwicklungs-Image, das als `wsj-br/duplistatus:devel` getaggt ist

### Cron-Dienst-Skripte {/* #cron-service-scripts */}
- `pnpm cron:start` – Startet den Cron-Dienst im Produktionsmodus
- `pnpm cron:dev` – Startet nur den Cron-Dienst im Entwicklungsmodus mit Dateiüberwachung (Port 8667). Normalerweise unnötig bei Verwendung von `pnpm dev`, da dies bereits Cron startet.
- `pnpm cron:start-local` – Startet den Cron-Dienst lokal zum Testen (Port 8667)

### Testskripte {/* #test-scripts */}
- `pnpm generate-test-data` – Generiert Test-Sicherung-Daten (erfordert den Parameter --servers=N)
- `pnpm validate-csv-export` – Validiert die CSV-Exportfunktionalität
- `pnpm test-entrypoint` – Testet das Docker-Entrypoint-Skript in der lokalen Entwicklung (siehe [Test Scripts](test-scripts))
- `pnpm take-screenshots` – Erstellt Screenshots für die Dokumentation (siehe [Documentation Tools](documentation-tools))

Überfällig-Prüfungen, Cron-Gesundheitsprüfungen und SMTP-Tests werden über die laufende Anwendung und `curl` durchgeführt (siehe [Test Scripts](test-scripts)); die alten eigenständigen `pnpm`-Hilfsprogramme dafür wurden entfernt.
