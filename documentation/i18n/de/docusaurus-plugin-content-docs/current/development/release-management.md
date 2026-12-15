# Release Management {/* #release-management */}

## Versioning (Semantic Versioning) {/* #versioning-semantic-versioning */}

Das Projekt folgt der semantischen Versionierung (SemVer) im Format `MAJOR.MINOR.PATCH`:

- **MAJOR**-Version (x.0.0): Wenn Sie inkompatible API-Änderungen vornehmen
- **MINOR**-Version (0.x.0): Wenn Sie Funktionen abwärtskompatibel hinzufügen
- **PATCH**-Version (0.0.x): Wenn Sie abwärtskompatible Fehlerbehebungen vornehmen

## Pre-Release Checklist {/* #pre-release-checklist */}

Stellen Sie vor der Veröffentlichung einer neuen Version sicher, dass Sie Folgendes abgeschlossen haben:

- [ ] Alle Änderungen sind committet und in den `vMAJOR.MINOR.x`-Branch gepusht.
- [ ] Die Versionsnummer ist in `package.json` aktualisiert (verwenden Sie `scripts/update-version.sh`, um sie dateiübergreifend zu synchronisieren).
- [ ] Alle Tests sind erfolgreich (im Entwicklungsmodus, lokal, Docker und Podman). 
- [ ] Starten Sie einen Docker-Container mit `pnpm docker:up` und führen Sie `scripts/compare-versions.sh` aus, um die Versionskonsistenz zwischen der Entwicklungsumgebung und dem Docker-Container zu überprüfen (erfordert einen laufenden Docker-Container). Dieses Skript vergleicht SQLite-Versionen nur anhand der Hauptversion (z. B. 3.45.1 vs. 3.51.1 gelten als kompatibel) und vergleicht Node-, npm- und duplistatus-Versionen exakt.
- [ ] Die Dokumentation ist auf dem neuesten Stand, aktualisieren Sie die Screenshots (verwenden Sie `pnpm take-screenshots`)
- [ ] Die Versionshinweise sind in `documentation/docs/release-notes/VERSION.md` vorbereitet.
- [ ] Führen Sie `pnpm release:github:dry` aus, um `README.md`, `README_dockerhub.md` und `RELEASE_NOTES_github_VERSION.md` aus `documentation/docs/intro.md` zu aktualisieren. Committen Sie `README.md`, falls sich diese ändern, und führen Sie den Trockenlauf erneut aus, bis der Arbeitsbaum sauber bleibt.

## Release Process Übersicht {/* #release-process-overview */}

Der empfohlene Release-Prozess verwendet **GitHub Pull Requests und Releases** (siehe unten). Dies bietet eine bessere Sichtbarkeit, Überprüfungsmöglichkeiten und löst automatisch Docker-Image-Builds aus. Die Befehlszeilenmethode ist als Alternative verfügbar.

## Methode 1: GitHub Pull Request und Release (Empfohlen) {/* #method-1-github-pull-request-and-release-recommended */}

Dies ist die bevorzugte Methode, da sie eine bessere Rückverfolgbarkeit bietet und automatisch Docker-Builds auslöst.

### Schritt 1: Pull Request erstellen {/* #step-1-create-pull-request */}

1. Navigieren Sie zum [duplistatus repository](https://github.com/wsj-br/duplistatus) auf GitHub.
2. Klicken Sie auf den Tab **"Pull requests"**.
3. Klicken Sie auf **"New pull request."**
4. Setzen Sie den **base branch** auf `master` und den **compare branch** auf `vMAJOR.MINOR.x`.
5. Überprüfen Sie die Vorschau der Änderungen, um sicherzustellen, dass alles korrekt aussieht.
6. Klicken Sie auf **"Create pull request."**
7. Hinzufügen Sie einen aussagekräftigen Titel (z. B. "Release v1.2.0") und eine Beschreibung, die die Änderungen zusammenfasst.
8. Klicken Sie erneut auf **"Create pull request"**.

### Schritt 2: Pull Request zusammenführen {/* #step-2-merge-the-pull-request */}

Nach der Überprüfung des Pull Requests:

1. Wenn keine Konflikte bestehen, klicken Sie auf die grüne Schaltfläche **"Merge pull request"**.
2. Wählen Sie Ihre Merge-Strategie (normalerweise "Create a merge commit").
3. Bestätigen Sie den Merge.

### Schritt 3: GitHub Release erstellen {/* #step-3-create-github-release */}

Sobald der Merge abgeschlossen ist, erstellen Sie ein GitHub Release:

1. Navigieren Sie zum [duplistatus repository](https://github.com/wsj-br/duplistatus) auf GitHub.
2. Gehen Sie zum Bereich **"Releases"** (oder klicken Sie in der rechten Seitenleiste auf "Releases").
3. Klicken Sie auf **"Draft a new release."**
4. Geben Sie im Feld **"Choose a tag"** Ihre neue Versionsnummer im Format `vMAJOR.MINOR.PATCH` ein (z. B. `v1.2.0`). Dadurch wird ein neuer Tag erstellt.
5. Wählen Sie `master` als Ziel-Branch aus.
6. Fügen Sie einen **release title** hinzu (z. B. "Release v1.2.0").
7. Fügen Sie eine **description** hinzu, in der die Änderungen dieser Version dokumentiert sind. Sie können:
   - Den Inhalt aus `RELEASE_NOTES_github_VERSION.md` kopieren (generiert durch `scripts/generate-readme-from-intro.sh`)
   - Oder auf die Release-Notizen aus `documentation/docs/release-notes/` verweisen (beachten Sie jedoch, dass relative Links in GitHub-Releases nicht funktionieren)
8. Klicken Sie auf **"Publish release."**

**Was automatisch geschieht:**
- Ein neuer Git-Tag wird erstellt
- Der Workflow "Build and Publish Docker Image" wird ausgelöst
- Docker-Images werden für AMD64- und ARM64-Architekturen erstellt
- Images werden an folgende Ziele übertragen:
  - Docker Hub: `wsjbr/duplistatus:VERSION` und `wsjbr/duplistatus:latest` (falls dies das neueste Release ist)
  - GitHub Container Registry: `ghcr.io/wsj-br/duplistatus:VERSION` und `ghcr.io/wsj-br/duplistatus:latest` (falls dies das neueste Release ist)

## Methode 2: Befehlszeile (Alternative) {/* #method-2-command-line-alternative */}

Vom Commit aus, der veröffentlicht werden soll (normalerweise `master`, bereits gepusht), mit einem sauberen Arbeitsverzeichnis und vorhandenem `documentation/docs/release-notes/VERSION.md`:

```bash
pnpm release:github:dry   # regenerate README.md and GitHub notes; stop if tracked files changed
pnpm release:github       # refresh GitHub notes only, tag vVERSION at HEAD, publish the release, and deploy the docs
```

`pnpm release:github:dry` führt `scripts/generate-readme-from-intro.sh` aus. Dies schreibt `README.md` und die git-ignorierten `RELEASE_NOTES_github_VERSION.md` um (absolute Links für den GitHub-Release-Text). Wenn sich verfolgte Dateien ändern, stoppt der Probelauf, damit Sie diese committen können – normalerweise das Versions-Badge in `README.md` – und den Probelauf erneut ausführen können.

`pnpm release:github` schreibt `README.md` nicht um. Es aktualisiert nur die git-ignorierte Notizdatei, taggt `vVERSION` am HEAD und veröffentlicht das Release. Die Veröffentlichung startet den Docker-Image-Workflow. Das Skript führt dann `pnpm run deploy` in `documentation/` aus, um den GitHub Aktionen-Workflow **Deploy documentation** zu starten, der die Docusaurus-Site erstellt und auf GitHub Pages veröffentlicht. Wenn der Tag `vVERSION` oder das GitHub-Release bereits existiert, löscht das Skript diese und erstellt den Tag am aktuellen HEAD neu. Übergeben Sie `--verify-clean=false`, um die Prüfungen auf ein sauberes Verzeichnis zu überspringen.

Die folgenden Schritte sind dieselben Vorgänge, die manuell ausgeführt werden.

### Step 1: Lokalen Master-Branch aktualisieren {/* #step-1-update-local-master-branch */}

Stellen Sie sicher, dass Ihr lokaler `master`-Branch auf dem neuesten Stand ist:

```bash
# Checkout the master branch
git checkout master

# Pull the latest changes from the remote repository
git pull origin master
```

### Step 2: Development-Branch mergen {/* #step-2-merge-development-branch */}

Mergen Sie den `vMAJOR.MINOR.x`-Branch in `master`:

```bash
# Merge the vMAJOR.MINOR.x branch into master
git merge vMAJOR.MINOR.x
```

Falls **merge conflicts** auftreten, beheben Sie diese manuell:
1. Bearbeiten Sie die Dateien mit Konflikten
2. Stagen Sie die behobenen Dateien: `git add <file>`
3. Schließen Sie den Merge ab: `git commit`

### Step 3: Release taggen {/* #step-3-tag-the-release */}

Erstellen Sie einen annotierten Tag für die neue Version:

```bash
# Create an annotated tag for the new version
git tag -a vMAJOR.MINOR.PATCH -m "Release vMAJOR.MINOR.PATCH - Brief description"
```

Das Flag `-a` erstellt einen annotierten Tag (empfohlen für Releases), und das Flag `-m` fügt eine Nachricht hinzu.

### Step 4: Auf GitHub pushen {/* #step-4-push-to-github */}

Pushen Sie sowohl den aktualisierten `master`-Branch als auch den neuen Tag:

```bash
# Push the updated master branch
git push origin master

# Push the new tag
git push origin vMAJOR.MINOR.PATCH
```

Alternativ können Sie alle Tags auf einmal pushen: `git push --tags`

### Schritt 5: GitHub-Release erstellen {/* #step-5-create-github-release */}

Nachdem Sie das Tag gepusht haben, erstellen Sie ein GitHub-Release (siehe Methode 1, Schritt 3), um den Docker-Build-Workflow zu starten.

## Manuelles Erstellen des Docker-Images {/* #manual-docker-image-build */}

Um den Workflow zum Erstellen des Docker-Images manuell ohne das Erstellen eines Releases zu starten:

1. Navigieren Sie zum [duplistatus repository](https://github.com/wsj-br/duplistatus) auf GitHub.
2. Klicken Sie auf den Tab **"Aktionen"**.
3. Wählen Sie den Workflow **"Build and Publish Docker Image"** aus.
4. Klicken Sie auf **"Run workflow"**.
5. Wählen Sie den Branch aus, von dem aus gebaut werden soll (normalerweise `master`).
6. Klicken Sie erneut auf **"Run workflow"**.

**Hinweis:** Manuelle Builds versehen Images nicht automatisch mit dem Tag `latest`, es sei denn, der Workflow stellt fest, dass es sich um das neueste Release handelt.

## Dokumentation veröffentlichen {/* #releasing-documentation */}

Die Dokumentation wird auf [GitHub Pages](https://wsj-br.github.io/duplistatus/) gehostet. `pnpm release:github` stellt sie nach der Veröffentlichung des GitHub-Releases bereit. Um die Website zwischen den Anwendungs-Releases zu aktualisieren, führen Sie diese Schritte aus:

### Voraussetzungen {/* #prerequisites */}

1. Authentifizieren Sie die GitHub CLI (`gh auth login`), damit Workflows gestartet werden können.
2. Legen Sie im Repository unter **Einstellungen → Pages** die **Quelle** auf **GitHub Actions** fest (nicht "Deploy from a branch").

### Dokumentation bereitstellen {/* #deploy-documentation */}

1. Navigieren Sie zum Verzeichnis `documentation`:

```bash
cd documentation
```

2. Stellen Sie sicher, dass alle Änderungen an der Dokumentation committet und nach `master` gepusht wurden.

3. Erstellen und bereitstellen der Dokumentation:

```bash
pnpm run deploy
```

Dieser Befehl führt zu Folgendem:
- Startet den Workflow **Deploy documentation** auf `master`
- Erstellt die Docusaurus-Website mit Node 24
- Veröffentlicht sie auf GitHub Pages unter [https://wsj-br.github.io/duplistatus/](https://wsj-br.github.io/duplistatus/)

### Wann Dokumentation bereitstellen {/* #when-to-deploy-documentation */}

Stellen Sie Dokumentations-Updates bereit:
- Nach dem Mergen von Dokumentationsänderungen in `master`
- Bei der Veröffentlichung einer neuen Version (falls die Dokumentation aktualisiert wurde)
- Nach wesentlichen Verbesserungen der Dokumentation

**Hinweis:** Die Bereitstellung der Dokumentation ist unabhängig von Anwendungs-Releases. Sie können die Dokumentation zwischen Anwendungs-Releases mehrmals bereitstellen.

### Vorbereiten der Release-Notes für GitHub {/* #preparing-release-notes-for-github */}

Das `generate-readme-from-intro.sh`-Skript generiert bei der Ausführung automatisch GitHub-Release-Notes. Es liest die Release-Notes aus `documentation/docs/release-notes/VERSION.md` (wobei die VERSION aus `package.json` extrahiert wird) und erstellt `RELEASE_NOTES_github_VERSION.md` im Projektstammverzeichnis.

**Beispiel:**

```bash
# This will generate README.md, README_dockerhub.md, and RELEASE_NOTES_github_VERSION.md
./scripts/generate-readme-from-intro.sh
```

Die generierte Release-Notes-Datei kann direkt kopiert und in die GitHub-Release-Beschreibung eingefügt werden. Alle Links und Bilder funktionieren im Kontext des GitHub-Releases korrekt.

**Hinweis:** Die generierte Datei ist temporär und kann nach dem Erstellen des GitHub-Releases gelöscht werden. Es wird empfohlen, `RELEASE_NOTES_github_*.md` zu `.gitignore` hinzuzufügen, wenn Sie diese Dateien nicht committen möchten.

### README.md aktualisieren {/* #update-readmemd */}

Wenn Sie Änderungen an `documentation/docs/intro.md` vorgenommen haben, generieren Sie das Repository `README.md` neu. Vor einem GitHub-Release führt `pnpm release:github:dry` dasselbe Skript aus und schreibt zudem `RELEASE_NOTES_github_VERSION.md` neu:

```bash
./scripts/generate-readme-from-intro.sh
# or, as the release preflight:
pnpm release:github:dry
```

Dieses Skript:
- Extrahiert die Version aus `package.json`
- Generiert `README.md` aus `documentation/docs/intro.md` (konvertiert Docusaurus-Admonitions in GitHub-Style-Alerts, konvertiert Links und Bilder)
- Erstellt `README_dockerhub.md` für Docker Hub (mit Docker Hub-kompatibler Formatierung)
- Generiert `RELEASE_NOTES_github_VERSION.md` aus `documentation/docs/release-notes/VERSION.md` (konvertiert Links und Bilder in absolute URLs)
- Aktualisiert das Inhaltsverzeichnis mithilfe von `doctoc`

Commiten und pushen Sie die aktualisierte `README.md` zusammen mit Ihrem Release.
