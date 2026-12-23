# Guide d'installation {/* #installation-guide */}

L'application peut être déployée en utilisant Docker, [Portainer Stacks](https://docs.portainer.io/user/docker/stacks) ou Podman. Après l'installation, vous souhaiterez peut-être configurer le fuseau horaire (TIMEZONE), comme décrit dans [Configurer le fuseau horaire](./configure-tz.md), et vous devrez configurer les serveurs Duplicati pour envoyer les journaux de sauvegarde à **duplistatus**, comme indiqué dans la section [Configuration de duplicati](./duplicati-server-configuration.md).

## Prérequis {/* #prerequisites */}

Assurez-vous d'avoir installé les éléments suivants :

- Docker Engine - [Guide d'installation Debian](https://docs.docker.com/engine/install/debian/)
- Docker Compose - [Guide d'installation Linux](https://docs.docker.com/compose/install/linux/)
- Portainer (facultatif) - [Guide d'installation Docker](https://docs.portainer.io/start/install-ce/server/docker/linux)
- Podman (facultatif) - [Guide d'installation](http://podman.io/docs/installation#debian)

## Authentification {/* #authentication */}

**duplistatus** nécessite une authentification utilisateur depuis la version 0.9.x. Un compte `admin` par défaut est créé automatiquement lors de l'installation de l'application pour la première fois ou lors d'une mise à niveau depuis une version antérieure : 
    - Nom d'utilisateur : `admin`
    - Mot de passe : `Duplistatus09`

Vous pouvez créer des comptes utilisateurs supplémentaires dans [Paramètres > Utilisateurs](../user-guide/settings/user-management-settings.md) après la première connexion.

Les administrateurs peuvent également, de manière facultative, exiger des [Clés API](../user-guide/settings/api-keys-settings.md) pour Duplicati et Homepage, et restreindre l'accès avec des [listes d'autorisation IP](../user-guide/settings/ip-allowlist-settings.md). Les deux sont Désactivé par défaut.

::::info[IMPORTANT]
Le Système impose une longueur et une complexité minimales pour le Mot de passe. Ces exigences peuvent être ajustées en utilisant les `PWD_ENFORCE` et `PWD_MIN_LEN` [variables d'environnement](environment-variables.md). L'utilisation d'un mot de passe sans complexité suffisante ou d'une longueur trop courte peut compromettre la sécurité. Veuillez utiliser ces paramètres avec précaution.
::::

### Images de conteneur {/* #container-images */}

Vous pouvez utiliser les images provenant de :

- **Docker Hub** : `docker.io/wsjbr/duplistatus:latest`
- **GitHub Container Registry** : `ghcr.io/wsj-br/duplistatus:latest`

### Option 1 : Utilisation de Docker Compose {/* #option-1-using-docker-compose */}

Il s'agit de la méthode recommandée pour les déploiements locaux ou lorsque vous souhaitez personnaliser la configuration. Elle utilise un fichier `docker compose` pour définir et exécuter le conteneur avec tous ses paramètres.

```bash	
# download the compose file
wget https://github.com/wsj-br/duplistatus/raw/refs/heads/master/production.yml -O duplistatus.yml
# start the container
docker compose -f duplistatus.yml up -d
```

Vérifier la section [Fuseau horaire](./configure-tz.md) pour plus de Détails sur la façon d'ajuster le fuseau horaire et le format du Nombre/Date/Heure.

### Option 2 : Utilisation de Portainer Stacks (Docker Compose) {/* #option-2-using-portainer-stacks-docker-compose */}

1. Allez dans "Stacks" sur votre serveur [Portainer](https://docs.portainer.io/user/docker/stacks) et cliquez sur "Ajouter stack".
2. Nommez votre stack (par ex. "duplistatus").
3. Choisissez "Web editor" comme "Build method".
4. Copier et coller ceci dans l'éditeur web :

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

5. Vérifier la section [Fuseau horaire](./configure-tz.md) pour plus de Détails sur la façon d'ajuster le fuseau horaire et le format du Nombre/Date/Heure.
6. Cliquez sur "Deploy the stack".

### Option 3 : Utilisation de Portainer Stacks (Dépôt GitHub) {/* #option-3-using-portainer-stacks-github-repository */}

1. Dans [Portainer](https://docs.portainer.io/user/docker/stacks), allez dans "Stacks" et cliquez sur "Ajouter stack".
2. Nommez votre stack (par ex. "duplistatus").
3. Choisissez "Repository" comme "Build method".
4. Entrez l'URL du dépôt : `https://github.com/wsj-br/duplistatus.git`
5. Dans le champ "Compose path", saisissez : `production.yml`
6. (facultatif) Définissez les variables d'environnement `TZ`, `LANG`, `PWD_ENFORCE` et `PWD_MIN_LEN` dans la section "Environment variables". Vérifier la section [Timezone](./configure-tz.md) pour plus de détails sur la façon d'ajuster le fuseau horaire et le format du nombre/date/heure. 
6. Cliquez sur "Deploy the stack".

### Option 4 : Utilisation de Docker CLI {/* #option-4-using-docker-cli */}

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

- Le volume `duplistatus_data` est utilisé pour le stockage persistant. L'image du conteneur utilise `Europe/London` comme fuseau horaire Par défaut et `en_GB` comme locale (Langue) Par défaut.

### Option 5 : Utilisation de Podman (CLI) `rootless` {/* #option-5-using-podman-cli-rootless */}

Pour les configurations de base, vous pouvez démarrer le conteneur sans configuration DNS :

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

#### Configurer le DNS pour les conteneurs Podman {/* #configuring-dns-for-podman-containers */}

Si vous avez besoin d'une configuration DNS Personnalisé (par exemple, pour Tailscale MagicDNS, les réseaux d'entreprise ou les configurations DNS personnalisées), vous pouvez Configurer manuellement les Serveurs DNS et les domaines de recherche.

**Trouver votre configuration DNS :**

1. **Pour les systèmes systemd-resolved** (la plupart des distributions Linux modernes) :

   ```bash
   # Get DNS servers
   resolvectl status | grep "DNS Servers:" | awk '{print "--dns " $3}'
   
   # Get DNS search domains
   resolvectl status | grep "DNS Domain:" | awk '{print "--dns-search " $3}'
   ```

2. **Pour les systèmes sans systemd** ou en secours :

   ```bash
   cat /run/systemd/resolve/resolv.conf 2>/dev/null || cat /etc/resolv.conf
   ```

Recherchez les lignes commençant par `nameserver` (pour les Serveurs DNS) et `search` (pour les domaines de recherche). Si vous n'êtes pas sûr de vos Paramètres DNS ou de vos domaines de recherche réseau, consultez votre administrateur réseau pour obtenir ces informations.

**Exemple avec configuration DNS :**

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

Vous pouvez spécifier plusieurs Serveurs DNS en ajoutant plusieurs indicateurs `--dns` :

```bash
--dns 8.8.8.8 --dns 1.1.1.1
```

Vous pouvez spécifier plusieurs domaines de recherche en ajoutant plusieurs indicateurs `--dns-search` :

```bash
--dns-search example.com --dns-search internal.local
```

**Note** : Ignorez les adresses IPv6 (contenant `:`) et les adresses localhost (comme `127.0.0.53`) lors de la configuration des Serveurs DNS.

Vérifier la section [Timezone](./configure-tz.md) pour plus de détails sur la façon d'ajuster le fuseau horaire et le format du nombre/date/heure.

### Option 6 : Utilisation de Podman Pods {/* #option-6-using-podman-pods */}

Les pods Podman vous permettent d'exécuter plusieurs conteneurs dans un espace de noms réseau partagé. Ceci est utile pour les tests ou quand vous avez besoin d'exécuter duplistatus aux côtés d'autres conteneurs.

**Configuration de pod de base :**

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

#### Configurer le DNS pour les Pods Podman {/* #configuring-dns-for-podman-pods */}

Lors de l'utilisation de pods, la configuration DNS doit être définie au niveau du pod, et non au niveau du conteneur.
Utilisez les mêmes méthodes décrites dans l'Option 5 pour trouver vos serveurs DNS et vos domaines de recherche.

**Exemple avec configuration DNS :**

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

**Gestion du pod :**

```bash
# Stop the pod (stops all containers in the pod)
podman pod stop duplistatus-pod

# Start the pod
podman pod start duplistatus-pod

# Remove the pod and all containers
podman pod rm -f duplistatus-pod
```

## Configuration essentielle {/* #essential-configuration */}

1. Configurez vos [serveurs duplicati](duplicati-server-configuration.md) pour envoyer les messages de journal de sauvegarde à duplistatus (requis). Les administrateurs peuvent appliquer les paramètres depuis [**Configurer un nouveau serveur**](../user-guide/settings/server-settings.md#set-up-new-server). Sur duplicati 2.0.9.106 et versions ultérieures, l'alternative manuelle est `--send-http-json-urls` comme décrit dans ce guide.
2. Connexion à duplistatus – consultez les instructions dans le [Guide de l'utilisateur](../user-guide/overview.md#accessing-the-dashboard).
3. Collecter les journaux de sauvegarde initiaux – **Configurer un nouveau serveur** peut les collecter immédiatement. Vous pouvez également utiliser [Collecter les journaux de sauvegarde](../user-guide/collect-backup-logs.md) pour remplir la base de données avec les données de sauvegarde historiques de tous vos serveurs duplicati. Cela met également à jour automatiquement les intervalles de Surveillance des sauvegardes en fonction de la configuration de chaque serveur.
4. Configurer les paramètres du serveur – configurez les alias et les notes du serveur dans [Paramètres → Serveur](../user-guide/settings/server-settings.md) pour rendre votre tableau de bord plus informatif.
5. Configurer les paramètres NTFY – configurez les notifications via NTFY dans [Paramètres → NTFY](../user-guide/settings/ntfy-settings.md).
6. Configurer les paramètres e-mail – configurez les Notifications par e-mail dans [Paramètres → E-mail](../user-guide/settings/email-settings.md).
7. Configurer les notifications de sauvegarde – configurez les notifications par sauvegarde ou par serveur dans [Paramètres → Notifications de sauvegarde](../user-guide/settings/backup-notifications-settings.md).

Consultez les sections suivantes pour configurer les paramètres optionnels tels que le fuseau horaire, le format du Nombre et la [configuration de sécurité](security-configuration.md).
