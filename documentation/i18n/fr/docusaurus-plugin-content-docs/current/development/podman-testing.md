# Test de Podman {/* #podman-testing */}

Copier et exécuter les scripts situés dans `scripts/podman_testing` sur le Serveur de test Podman.

## Configuration initiale et gestion {/* #initial-setup-and-management */}

1. `copy.docker.duplistatus.local` : Copie l'image Docker du démon Docker local vers Podman (pour les tests locaux).
2. `copy.docker.duplistatus.remote` : Copie l'image Docker d'un serveur de développement distant vers Podman (nécessite un accès SSH).
   - Créer l'image sur le serveur de développement en utilisant : `docker build . -t wsj-br/duplistatus:devel`
3. `start.duplistatus` : Démarre le conteneur en mode rootless.
4. `pod.testing` : Teste le conteneur dans un pod Podman (avec des privilèges root).
5. `stop.duplistatus` : Arrête le pod et supprime le conteneur.
6. `clean.duplistatus` : Arrête les conteneurs, supprime les pods et nettoie les anciennes images.

## Configuration DNS {/* #dns-configuration */}

Les scripts détectent et configurent automatiquement les Paramètres DNS depuis le Système hôte :

- **Détection automatique** : Utilise `resolvectl status` (systemd-resolved) pour extraire les Serveurs DNS et les domaines de recherche
- **Prise en charge de secours** : Utilise l'analyse de `/etc/resolv.conf` sur les systèmes sans systemd
- **Filtrage intelligent** : Filtre automatiquement les adresses localhost et les serveurs de noms IPv6
- **Fonctionne avec** :
  - Tailscale MagicDNS (100.100.100.100)
  - Serveurs DNS d'entreprise
  - Configurations réseau standard
  - Configurations DNS Personnalisé

Aucune configuration DNS manuelle n'est nécessaire - les scripts s'en chargent automatiquement !

## Surveillance et contrôles d'état {/* #monitoring-and-health-checks */}

- `check.duplistatus` : Vérifie les journaux, la connectivité et l'état de santé de l'application.

## Commandes de débogage {/* #debugging-commands */}

- `logs.duplistatus` : Affiche les journaux du pod.
- `exec.shell.duplistatus` : Ouvre un shell dans le conteneur.
- `restart.duplistatus` : Arrête le pod, supprime le conteneur, copie l'image, crée le conteneur et démarre le pod.

## Flux de travail d'utilisation {/* #usage-workflow */}

### Serveur de développement {/* #development-server */}

Créer l'image Docker sur le serveur de développement :

```bash
docker build . -t wsj-br/duplistatus:devel
```

### Serveur Podman {/* #podman-server */}

1. Transférer l'image Docker :
   - Utiliser `./copy.docker.duplistatus.local` si Docker et Podman sont sur la même machine
   - Utiliser `./copy.docker.duplistatus.remote` pour copier depuis un serveur de développement distant (nécessite le fichier `.env` avec `REMOTE_USER` et `REMOTE_HOST`)
2. Démarrer le conteneur avec `./start.duplistatus` (autonome, rootless)
   - Ou utiliser `./pod.testing` pour tester en mode pod (avec root)
3. Surveiller avec `./check.duplistatus` et `./logs.duplistatus`
4. Arrêter avec `./stop.duplistatus` une fois terminé
5. Utiliser `./restart.duplistatus` pour un cycle de redémarrage complet (arrêter, copier l'image, démarrer)
   - **Note** : Ce script fait actuellement référence à `copy.docker.duplistatus` qui doit être remplacé par la variante `.local` ou `.remote`
6. Utiliser `./clean.duplistatus` pour supprimer les conteneurs, les pods et les anciennes images

# Test de l'application {/* #testing-the-application */}

Si vous exécutez le Serveur Podman sur la même machine, utilisez `http://localhost:9666`.

Si vous êtes sur un autre Serveur, obtenez l'URL avec :

```bash
echo "http://$(hostname -I | awk '{print $1}'):9666"
```

## Notes importantes {/* #important-notes */}

### Mise en réseau des pods Podman {/* #podman-pod-networking */}

Quand vous exécutez dans des pods Podman, l'application nécessite :
- Une configuration DNS explicite (gérée automatiquement par le script `pod.testing`)
- Une liaison de Port sur Tout les interfaces (`0.0.0.0:9666`)

Les scripts gèrent ces exigences automatiquement - aucune configuration manuelle n'est nécessaire.

### Mode rootless vs mode root {/* #rootless-vs-root-mode */}

- **Mode autonome** (`start.duplistatus`) : S'exécute en mode rootless avec `--userns=keep-id`
- **Mode pod** (`pod.testing`) : S'exécute en tant que root à l'intérieur du pod à des fins de test

Les deux modes fonctionnent correctement avec la détection DNS automatique.

## Configuration de l'environnement {/* #environment-configuration */}

`copy.docker.duplistatus.local` et `copy.docker.duplistatus.remote` nécessitent tous deux un fichier `.env` dans le répertoire `scripts/podman_testing` :

**Pour une copie locale** (`copy.docker.duplistatus.local`) :

```
IMAGE=wsj-br/duplistatus:devel
```

**Pour une copie distante** (`copy.docker.duplistatus.remote`) :

```
IMAGE=wsj-br/duplistatus:devel
REMOTE_USER=your_username
REMOTE_HOST=your_hostname
```

Le script `start.duplistatus` nécessite un fichier `.env` avec au moins la variable `IMAGE` :

```
IMAGE=wsj-br/duplistatus:devel
```

**Note** : Le Message d'erreur du script mentionne `REMOTE_USER` et `REMOTE_HOST`, mais ceux-ci ne sont pas réellement utilisés par `start.duplistatus`—seul `IMAGE` est requis.
