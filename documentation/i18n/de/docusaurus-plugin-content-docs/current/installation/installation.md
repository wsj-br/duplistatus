# Installationsanleitung {/* #installation-guide */}

Die Anwendung kann mit Docker, [Portainer Stacks](https://docs.portainer.io/user/docker/stacks) oder Podman bereitgestellt werden. Nach der Installation sollten Sie möglicherweise die TIMEZONE konfigurieren, wie im Abschnitt [Configure Timezone](./configure-tz.md) beschrieben, und die duplicati-Server so konfigurieren, dass sie Sicherungsprotokolle an **duplistatus** senden, wie im Abschnitt [duplicati-Konfiguration](./duplicati-server-configuration.md) beschrieben.

## Voraussetzungen {/* #prerequisites */}

Stellen Sie sicher, dass Sie Folgendes installiert haben:

- Docker Engine - [Debian-Installationsanleitung](https://docs.docker.com/engine/install/debian/)
- Docker Compose - [Linux-Installationsanleitung](https://docs.docker.com/compose/install/linux/)
- Portainer (optional) - [Docker-Installationsanleitung](https://docs.portainer.io/start/install-ce/server/docker/linux)
- Podman (optional) - [Installationsanleitung](http://podman.io/docs/installation#debian)

## Authentifizierung {/* #authentication */}

**duplistatus** erfordert seit Version 0.9.x eine Benutzerauthentifizierung. Ein Standard-`admin`-Konto wird automatisch erstellt, wenn die Anwendung zum ersten Mal installiert oder von einer früheren Version aktualisiert wird: 
    - Benutzername: `admin`
    - Passwort: `Duplistatus09`

Sie können nach der ersten Anmeldung zusätzliche Benutzerkonten unter [Einstellungen > Benutzer](../user-guide/settings/user-management-settings.md) erstellen.

Administratoren können optional auch [API-Schlüssel](../user-guide/settings/api-keys-settings.md) für duplicati und Homepage anfordern und den Zugriff mit [IP-Allowlists](../user-guide/settings/ip-allowlist-settings.md) einschränken. Beides ist standardmäßig Aus.

::::info[WICHTIG]
Das System erzwingt eine Mindestlänge und Komplexität für Passwörter. Diese Anforderungen können mithilfe der [Umgebungsvariablen](environment-variables.md) `PWD_ENFORCE` und `PWD_MIN_LEN` angepasst werden. Die Verwendung eines Passworts ohne ausreichende Komplexität oder mit zu geringer Länge kann die Sicherheit gefährden. Bitte verwenden Sie diese Einstellungen mit Bedacht.
::::

### Container-Images {/* #container-images */}

Sie können die Images von folgenden Quellen verwenden:

- **Docker Hub**: `docker.io/wsjbr/duplistatus:latest`
- **GitHub Container Registry**: `ghcr.io/wsj-br/duplistatus:latest`

### Option 1: Verwendung von Docker Compose {/* #option-1-using-docker-compose */}

Dies ist die empfohlene Methode für lokale Bereitstellungen oder wenn Sie die Konfiguration anpassen möchten. Sie verwendet eine `docker compose`-Datei, um den Container mit allen Einstellungen zu definieren und auszuführen.

```bash	
# download the compose file
wget https://github.com/wsj-br/duplistatus/raw/refs/heads/master/production.yml -O duplistatus.yml
# start the container
docker compose -f duplistatus.yml up -d
```

Prüfen Sie den Abschnitt [Timezone](./configure-tz.md) für weitere Details zur Anpassung der Zeitzone sowie des Zahlen-/Datums-/Zeitformats.

### Option 2: Verwendung von Portainer Stacks (Docker Compose) {/* #option-2-using-portainer-stacks-docker-compose */}

1. Gehen Sie in Ihrem [Portainer](https://docs.portainer.io/user/docker/stacks)-Server zu "Stacks" und klicken Sie auf "Hinzufügen stack".
2. Geben Sie Ihrem Stack einen Namen (z. B. "duplistatus").
3. Wählen Sie als "Build method" "Web editor".
4. Kopieren Sie dies und fügen Sie es in den Web-Editor ein:

```yaml
# duplistatus production compose.yml
services:
  duplistatus:
    image: ghcr.io/wsj-br/duplistatus:latest
    container_name: duplistatus
    restart: unless-stopped
    environment:
      - TZ=Europe/London
      - PWD_ENFORCE=true
      - PWD_MIN_LEN=8
    ports:
      - "9666:9666"
    volumes:
      - duplistatus_data:/app/data
    networks:
      - duplistatus_network

networks:
  duplistatus_network:
    driver: bridge

volumes:
  duplistatus_data:
    name: duplistatus_data
``` 

5. Prüfen Sie den Abschnitt [Timezone](./configure-tz.md) für weitere Details zur Anpassung der Zeitzone sowie des Zahlen-/Datums-/Zeitformats.
6. Klicken Sie auf "Deploy the stack".

### Option 3: Verwendung von Portainer Stacks (GitHub-Repository) {/* #option-3-using-portainer-stacks-github-repository */}

1. Gehen Sie in [Portainer](https://docs.portainer.io/user/docker/stacks) zu "Stacks" und klicken Sie auf "Hinzufügen stack".
2. Geben Sie Ihrem Stack einen Namen (z. B. "duplistatus").
3. Wählen Sie als "Build method" "Repository".
4. Geben Sie die Repository-URL ein: `https://github.com/wsj-br/duplistatus.git`
5. Geben Sie im Feld "Compose path" Folgendes ein: `production.yml`
6. (optional) Legen Sie die Umgebungsvariablen `TZ`, `LANG`, `PWD_ENFORCE` und `PWD_MIN_LEN` im Abschnitt "Environment variables" fest. Prüfen Sie den Abschnitt [Timezone](./configure-tz.md) für weitere Details zur Anpassung der Zeitzone sowie des Zahlen-/Datum-/Zeitformats. 
6. Klicken Sie auf "Deploy the stack".

### Option 4: Verwendung der Docker CLI {/* #option-4-using-docker-cli */}

```bash
# Create the volume
docker volume create duplistatus_data

# Start the container
docker run -d \
  --name duplistatus \
  -p 9666:9666 \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -v duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest
```

- Das Volume `duplistatus_data` wird für den persistenten Speicher verwendet. Das Container-Image verwendet `Europe/London` als Standard-Zeitzone und `en_GB` als Standard-Locale (Sprache).

### Option 5: Verwendung von Podman (CLI) `rootless` {/* #option-5-using-podman-cli-rootless */}

Für grundlegende Setups können Sie den Container ohne DNS-Konfiguration starten:

```bash
mkdir -p ~/duplistatus_data
# Start the container (standalone)
podman run -d \
  --name duplistatus \
  --userns=keep-id \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -p 9666:9666 \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest
```

#### Konfigurieren von DNS für Podman-Container {/* #configuring-dns-for-podman-containers */}

Wenn Sie eine benutzerdefinierte DNS-Konfiguration benötigen (z. B. für Tailscale MagicDNS, Unternehmensnetzwerke oder benutzerdefinierte DNS-Setups), können Sie DNS-Server und Suchdomänen manuell konfigurieren.

**Finden Ihrer DNS-Konfiguration:**

1. **Für systemd-resolved-Systeme** (die meisten modernen Linux-Distributionen):

   ```bash
   # Get DNS servers
   resolvectl status | grep "DNS Servers:" | awk '{print "--dns " $3}'
   
   # Get DNS search domains
   resolvectl status | grep "DNS Domain:" | awk '{print "--dns-search " $3}'
   ```

2. **Für Nicht-systemd-Systeme** oder als Fallback:

   ```bash
   cat /run/systemd/resolve/resolv.conf 2>/dev/null || cat /etc/resolv.conf
   ```

Suchen Sie nach Zeilen, die mit `nameserver` (für DNS-Server) und `search` (für Suchdomänen) beginnen. Wenn Sie sich bei Ihren DNS-Einstellungen oder Netzwerksuchdomänen unsicher sind, wenden Sie sich für diese Informationen an Ihren Netzwerkadministrator.

**Beispiel mit DNS-Konfiguration:**

```bash
mkdir -p ~/duplistatus_data
# Start the container with DNS configuration
podman run -d \
  --name duplistatus \
  --userns=keep-id \
  --dns 100.100.100.100 \
  --dns-search example.com \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -p 9666:9666 \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest
```

Sie können mehrere DNS-Server angeben, indem Sie mehrere `--dns`-Flags hinzufügen:

```bash
--dns 8.8.8.8 --dns 1.1.1.1
```

Sie können mehrere Suchdomänen angeben, indem Sie mehrere `--dns-search`-Flags hinzufügen:

```bash
--dns-search example.com --dns-search internal.local
```

**Notiz**: Überspringen Sie IPv6-Adressen (die `:` enthalten) und Localhost-Adressen (wie `127.0.0.53`), wenn Sie DNS-Server konfigurieren.

Prüfen Sie den Abschnitt [Timezone](./configure-tz.md) für weitere Details zur Anpassung der Zeitzone sowie des Zahlen-/Datum-/Zeitformats.

### Option 6: Verwendung von Podman Pods {/* #option-6-using-podman-pods */}

Podman Pods ermöglichen es Ihnen, mehrere Container in einem gemeinsamen Netzwerk-Namespace auszuführen. Dies ist nützlich für Tests oder wenn Sie duplistatus zusammen mit anderen Containern ausführen müssen.

**Grundlegendes Pod-Setup:**

```bash
mkdir -p ~/duplistatus_data

# Create the pod
podman pod create --name duplistatus-pod --publish 9666:9666/tcp

# Create the container in the pod
podman create --name duplistatus \
  --pod duplistatus-pod \
  --user root \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest

# Start the pod
podman pod start duplistatus-pod
```

#### Konfigurieren von DNS für Podman Pods {/* #configuring-dns-for-podman-pods */}

Bei der Verwendung von Pods muss die DNS-Konfiguration auf Pod-Ebene und nicht auf Container-Ebene festgelegt werden.
Verwenden Sie dieselben Methoden, die in Option 5 beschrieben sind, um Ihre DNS-Server und Suchdomänen zu finden.

**Beispiel mit DNS-Konfiguration:**

```bash
mkdir -p ~/duplistatus_data

# Create the pod with DNS configuration
podman pod create --name duplistatus-pod \
  --publish 9666:9666/tcp \
  --dns 100.100.100.100 \
  --dns-search example.com

# Create the container in the pod
podman create --name duplistatus \
  --pod duplistatus-pod \
  --user root \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest

# Start the pod
podman pod start duplistatus-pod
```

**Verwaltung des Pods:**

```bash
# Stop the pod (stops all containers in the pod)
podman pod stop duplistatus-pod

# Start the pod
podman pod start duplistatus-pod

# Remove the pod and all containers
podman pod rm -f duplistatus-pod
```

## Essential Configuration {/* #essential-configuration */}

1. Konfigurieren Sie Ihre [duplicati-Server](duplicati-server-configuration.md), um Backup-Protokollmeldungen an duplistatus zu senden (erforderlich). Administratoren können die Einstellungen unter [**Neuen Server einrichten**](../user-guide/settings/server-settings.md#set-up-new-server) vornehmen. Ab duplicati 2.0.9.106 ist die manuelle Alternative `--send-http-json-urls`, wie in dieser Anleitung beschrieben.
2. Anmelden bei duplistatus – siehe Anweisungen im [Benutzerhandbuch](../user-guide/overview.md#accessing-the-dashboard).
3. Backup-Protokolle sammeln – **Neuen Server einrichten** kann diese sofort sammeln. Sie können auch [Backup-Protokolle sammeln](../user-guide/collect-backup-logs.md) verwenden, um die Datenbank mit historischen Sicherungsdaten von allen Ihren duplicati-Servern zu füllen. Dies aktualisiert auch automatisch die Intervalle der Backup-Überwachung basierend auf der Konfiguration jedes Servers.
4. Servereinstellungen konfigurieren – richten Sie Server-Aliase und Notizen unter [Einstellungen → Server](../user-guide/settings/server-settings.md) ein, um Ihr Dashboard aussagekräftiger zu gestalten.
5. NTFY-Einstellungen konfigurieren – richten Sie Benachrichtigungen über NTFY unter [Einstellungen → NTFY](../user-guide/settings/ntfy-settings.md) ein.
6. E-Mail-Einstellungen konfigurieren – richten Sie E-Mail-Benachrichtigungen unter [Einstellungen → E-Mail](../user-guide/settings/email-settings.md) ein.
7. Backup-Benachrichtigungen konfigurieren – richten Sie Benachrichtigungen pro Sicherung oder pro Server unter [Einstellungen → Backup-Benachrichtigungen](../user-guide/settings/backup-notifications-settings.md) ein.

Siehe die folgenden Abschnitte, um optionale Einstellungen wie Zeitzone, Zahlenformat und [Sicherheitskonfiguration](security-configuration.md) zu konfigurieren.
