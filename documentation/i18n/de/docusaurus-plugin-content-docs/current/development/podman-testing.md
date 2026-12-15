# Podman-Testen {/* #podman-testing */}

Kopieren und führen Sie die Skripte unter `scripts/podman_testing` auf dem Podman-Testserver aus.

## Ersteinrichtung und Verwaltung {/* #initial-setup-and-management */}

1. `copy.docker.duplistatus.local`: Kopiert das Docker-Image vom lokalen Docker-Daemon zu Podman (für lokales Testen).
2. `copy.docker.duplistatus.remote`: Kopiert das Docker-Image von einem Remote-Entwicklungsserver zu Podman (erfordert SSH-Zugriff).
   - Erstellen Sie das Image auf dem Entwicklungsserver mit: `docker build . -t wsj-br/duplistatus:devel`
3. `start.duplistatus`: Startet den Container im Rootless-Modus.
4. `pod.testing`: Testet den Container innerhalb eines Podman-Pods (mit Root-Rechten).
5. `stop.duplistatus`: Stoppt den Pod und entfernt den Container.
6. `clean.duplistatus`: Stoppt Container, entfernt Pods und bereinigt alte Images.

## DNS-Konfiguration {/* #dns-configuration */}

Die Skripte erkennen und konfigurieren DNS-Einstellungen automatisch vom Host-System:

- **Automatische Erkennung**: Verwendungen `resolvectl status` (systemd-resolved), um DNS-Server und Suchdomänen zu extrahieren
- **Fallback-Unterstützung**: Greift auf das Parsen von `/etc/resolv.conf` auf Nicht-systemd-Systemen zurück
- **Intelligente Filterung**: Filtert automatisch Localhost-Adressen und IPv6-Nameserver heraus
- **Funktioniert mit**:
  - Tailscale MagicDNS (100.100.100.100)
  - Unternehmens-DNS-Servern
  - Standard-Netzwerkkonfigurationen
  - Benutzerdefiniert DNS-Setups

Es ist keine manuelle DNS-Konfiguration erforderlich – die Skripte erledigen dies automatisch!

## Überwachung und Integritätsprüfungen {/* #monitoring-and-health-checks */}

- `check.duplistatus`: Überprüft die Protokolle, die Konnektivität und den Anwendungsstatus.

## Debugging-Befehle {/* #debugging-commands */}

- `logs.duplistatus`: Zeigt die Protokolle des Pods an.
- `exec.shell.duplistatus`: Öffnet eine Shell im Container.
- `restart.duplistatus`: Stoppt den Pod, entfernt den Container, kopiert das Image, erstellt den Container und startet den Pod.

## Arbeitsablauf {/* #usage-workflow */}

### Entwicklungsserver {/* #development-server */}

Erstellen Sie das Docker-Image auf dem Entwicklungsserver:

```bash
docker build . -t wsj-br/duplistatus:devel
```

### Podman-Server {/* #podman-server */}

1. Übertragen Sie das Docker-Image:
   - Verwenden Sie `./copy.docker.duplistatus.local`, wenn Docker und Podman auf derselben Maschine sind
   - Verwenden Sie `./copy.docker.duplistatus.remote`, wenn Sie von einem Remote-Entwicklungsserver kopieren (erfordert `.env`-Datei mit `REMOTE_USER` und `REMOTE_HOST`)
2. Starten Sie den Container mit `./start.duplistatus` (eigenständig, rootless)
   - Oder verwenden Sie `./pod.testing`, um im Pod-Modus zu testen (mit Root)
3. Überwachen Sie mit `./check.duplistatus` und `./logs.duplistatus`
4. Stoppen Sie mit `./stop.duplistatus`, wenn Sie fertig sind
5. Verwenden Sie `./restart.duplistatus` für einen vollständigen Neustartzyklus (stoppen, Image kopieren, starten)
   - **Notiz**: Dieses Skript verweist derzeit auf `copy.docker.duplistatus`, das durch die Variante `.local` oder `.remote` ersetzt werden sollte
6. Verwenden Sie `./clean.duplistatus`, um Container, Pods und alte Images zu entfernen

# Testen der Anwendung {/* #testing-the-application */}

Wenn Sie den Podman-Server auf derselben Maschine ausführen, verwenden Sie `http://localhost:9666`.

Wenn Sie sich auf einem anderen Server befinden, rufen Sie die URL ab mit:

```bash
echo "http://$(hostname -I | awk '{print $1}'):9666"
```

## Wichtige Notizen {/* #important-notes */}

### Podman-Pod-Netzwerk {/* #podman-pod-networking */}

Beim Ausführen in Podman-Pods erfordert die Anwendung:
- Explizite DNS-Konfiguration (wird automatisch durch das `pod.testing`-Skript gehandhabt)
- Port-Bindung an Alle Schnittstellen (`0.0.0.0:9666`)

Die Skripte handhaben diese Anforderungen automatisch – es ist keine manuelle Konfiguration erforderlich.

### Rootless- vs. Root-Modus {/* #rootless-vs-root-mode */}

- **Standalone-Modus** (`start.duplistatus`): Läuft rootless mit `--userns=keep-id`
- **Pod-Modus** (`pod.testing`): Läuft zu Testzwecken als Root innerhalb des Pods

Beide Modi funktionieren korrekt mit der automatischen DNS-Erkennung.

## Umgebungskonfiguration {/* #environment-configuration */}

Sowohl `copy.docker.duplistatus.local` als auch `copy.docker.duplistatus.remote` erfordern eine `.env`-Datei im `scripts/podman_testing`-Verzeichnis:

**Für lokales Kopieren** (`copy.docker.duplistatus.local`):

```
IMAGE=wsj-br/duplistatus:devel
```

**Für Remote-Kopieren** (`copy.docker.duplistatus.remote`):

```
IMAGE=wsj-br/duplistatus:devel
REMOTE_USER=your_username
REMOTE_HOST=your_hostname
```

Das `start.duplistatus`-Skript erfordert eine `.env`-Datei mit mindestens der `IMAGE`-Variable:

```
IMAGE=wsj-br/duplistatus:devel
```

**Notiz**: Die Fehlermeldung des Skripts erwähnt `REMOTE_USER` und `REMOTE_HOST`, aber diese werden tatsächlich nicht von `start.duplistatus` verwendet – nur `IMAGE` ist erforderlich.
