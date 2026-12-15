# Commandes les plus utilisées {/* #most-used-commands */}

## Exécuter en mode développement {/* #run-in-dev-mode */}

```bash
pnpm dev
```

Cela lance à la fois l'application Next.js (Port 8666) et le service cron (Port 8667). CTRL-C arrête les deux. Utilisez `pnpm dev:next` ou `pnpm cron:dev` pour exécuter l'un ou l'autre processus séparément.

- **Stockage de fichiers JSON** : Tout les données de sauvegarde reçues sont stockées sous forme de fichiers JSON dans le répertoire `data`. Ces fichiers sont nommés en utilisant l'horodatage du moment où ils ont été reçus, au format `YYYY-MM-DDTHH-mm-ss-sssZ.json` (heure UTC). Cette fonctionnalité n'est active qu'en mode développement et aide au débogage en préservant les données brutes reçues de duplicati.

- **Journalisation détaillée** : L'application enregistre des informations plus détaillées sur les opérations de base de données et les requêtes API lors de l'exécution en mode développement.

- **Mise à jour de version** : Le serveur de développement met automatiquement à jour les informations de version avant de démarrer, garantissant que la dernière version est affichée dans l'application.

- **Suppression de sauvegarde** : Sur la page de détail du serveur, un bouton Supprimer apparaît dans le tableau des sauvegardes, vous permettant de supprimer des sauvegardes individuelles. Cette fonctionnalité est particulièrement utile pour tester et déboguer la fonctionnalité des sauvegardes en retard.

## Démarrer le serveur de production (dans l'environnement de développement) {/* #start-the-production-server-in-development-environment */}

Tout d'abord, compilez l'application pour la production locale :

```bash
pnpm build-local
```

Ensuite, démarrez le serveur de production :

```bash
pnpm start-local
```

## Démarrer une stack Docker (Docker Compose) {/* #start-a-docker-stack-docker-compose */}

```bash
pnpm docker:up
```

Ou manuellement :

```bash
docker compose up --build -d
```

## Arrêter une stack Docker (Docker Compose) {/* #stop-a-docker-stack-docker-compose */}

```bash
pnpm docker:down
```

Ou manuellement :

```bash
docker compose down
```

## Nettoyer l'environnement Docker {/* #clean-docker-environment */}

```bash
pnpm docker:clean
```

Ou manuellement :

```bash
./scripts/clean-docker.sh
```

Ce script effectue un nettoyage complet de Docker, ce qui est utile pour :
- Libérer de l'espace disque
- Supprimer les anciens artefacts Docker inutilisés
- Nettoyer après des sessions de développement ou de test
- Maintenir un environnement Docker propre

## Créer une image de développement (pour tester localement ou avec Podman) {/* #create-a-development-image-to-test-locally-or-with-podman */}

```bash
export $(grep -v '^#' .env | xargs) && docker build . -t wsj-br/duplistatus:devel-$VERSION
```
