# Scripts et commandes d'Administration de l'espace de travail {/* #workspace-admin-scripts--commands */}

## Nettoyer la base de données {/* #clean-database */}

```bash
./scripts/clean-db.sh
```

Nettoie la base de données en supprimant Tout les données tout en préservant le schéma et la structure de la base de données.

>[!CAUTION]
> À utiliser avec précaution car cela va Supprimer Tout les données existantes.

## Nettoyer les artefacts de build et les dépendances {/* #clean-build-artefacts-and-dependencies */}

```bash
scripts/clean-workspace.sh
```

Supprime Tout les artefacts de build, le répertoire node_modules et les autres Fichiers générés pour garantir un état propre. Ceci est utile quand vous devez effectuer une nouvelle installation ou résoudre des problèmes de dépendances. La commande va Supprimer :
- le répertoire `node_modules/`
- le répertoire de build `.next/`
- le répertoire `dist/`
- le répertoire `out/`
- le répertoire `.turbo/`
- `pnpm-lock.yaml`
- `data/*.json` (Fichiers de Sauvegarde JSON de développement)
- `public/documentation`
- `documentation/.docusaurus`, `.cache`, `.cache-*`, `build`, `node_modules`, `pnpm-lock.yaml`
- le répertoire `.genkit/`
- les Fichiers `*.tsbuildinfo`
- cache du dépôt pnpm (via `pnpm store prune`)
- cache de build Docker et nettoyage du Système (images, réseaux, volumes)

## Nettoyer Docker Compose et l'environnement Docker {/* #clean-docker-compose-and-docker-environment */}

```bash
scripts/clean-docker.sh
```

Effectue un nettoyage complet de Docker, ce qui est utile pour :
- Libérer de l'espace disque
- Supprimer les anciens artefacts Docker inutilisés
- Nettoyer après des sessions de développement ou de test
- Maintenir un environnement Docker propre

## Mettre à jour les paquets vers la Dernière version {/* #update-the-packages-to-the-latest-version */}

Vous pouvez mettre à jour les paquets manuellement en utilisant :

```bash
ncu --upgrade
pnpm update
```

Ou utilisez le script automatisé (préférez `source` pour que **nvm** s'applique à votre shell Actuel ; pour **CI** ou les exécutions non interactives, utilisez `CI=1` ou `UPGRADE_ALLOW_EXEC=1`) :

```bash
source ./scripts/upgrade-dependencies.sh
```

Le script `upgrade-dependencies.sh` automatise l'intégralité du processus de mise à niveau des dépendances. Il est agnostique au projet : le gestionnaire de paquets, les paquets de l'espace de travail et la commande de Vérifier de chaque paquet sont détectés automatiquement (ainsi, les paquets racine et `documentation/` sont tous deux mis à niveau, sans chemins codés en dur). Il :
- Source la configuration des outils via `upgrade-tools.sh` (nvm / Node LTS, `pnpm` global, `npm-check-updates`, `doctoc`)
- Effectue des mises à niveau **build-safe** pour chaque paquet : `npm-check-updates` résout les dernières versions, puis l'installation et `typecheck`/`lint` s'exécutent depuis la racine de l'espace de travail. Les mises à niveau qui échouent à la Vérification sont divisées par édition de `package.json` (pas `pnpm add`, que pnpm rejette à la racine de l'espace de travail). Les verrous de pairs intégrés épinglent `eslint` et `typescript` quand `eslint-plugin-react` / `typescript-eslint` ne permettent pas encore la dernière version majeure.
- Met à jour le fichier de verrouillage pnpm de l'espace de travail et installe les dépendances
- Met à jour la base de données browserslist
- Vérifie les vulnérabilités (`pnpm audit`) et applique des correctifs sans rupture de compatibilité (`pnpm audit --fix`)
- Exécute `pnpm check:domutils-compat` quand ce script est présent, et indique si le wrapper temporaire `packages/domutils-compat` peut être supprimé
- **Priorise la sécurité** : si une dépendance directe vulnérable ne peut être corrigée que par une mise à niveau provoquant une rupture de build, la version sécurisée est appliquée de force et les Erreurs de build sont signalées afin que le code puisse être mis à jour pour assurer la compatibilité
- Affiche un résumé (paquets mis à niveau vs paquets ignorés pour rupture de build, vulnérabilités corrigées/restantes, et un chemin d'instantané du manifeste pour une restauration manuelle)
- Copie `package.json` et les fichiers de verrouillage avec `/usr/bin/cp` afin qu'un Alias `cp` interactif sourcé (par exemple `cp -i`) ne demande pas de remplacer ces Fichiers

Ce script fournit un flux de travail complet pour maintenir les dépendances à jour et sécurisées.

## Vérifier les paquets inutilisés {/* #check-for-unused-packages */}

```bash
pnpm depcheck
```

## Mettre à jour les informations de Version {/* #update-version-information */}

```bash
./scripts/update-version.sh
```

Ce script met automatiquement à jour les informations de Version sur plusieurs Fichiers pour les maintenir synchronisés. Il :
- Extrait la version depuis `package.json`
- Met à jour le fichier `.env` avec la variable `VERSION` (le crée s'il n'existe pas)
- Met à jour le `Dockerfile` avec la variable `VERSION` (s'il existe)
- Met à jour le champ de version `documentation/package.json` (s'il existe)
- Met à jour uniquement si la version a changé
- Fournit un retour sur chaque Action

## Publier une release GitHub {/* #publish-a-github-release */}

```bash
pnpm release:github:dry
pnpm release:github
```

`pnpm release:github:dry` réécrit `README.md` et les `RELEASE_NOTES_github_<version>.md` ignorés par git, et s'arrête si des fichiers suivis changent afin que vous puissiez les valider en premier. `pnpm release:github` actualise uniquement ce fichier de notes, marque `v<package.json version>` au niveau de HEAD, publie la release GitHub et déploie le site Docusaurus. Voir [Release Management](./release-management.md).

## Script de vérifications préalables {/* #pre-checks-script */}

```bash
./scripts/pre-checks.sh
```

Ce script exécute des vérifications préalables avant de démarrer le Serveur de développement, de compiler ou de démarrer le Serveur de production. Il :
- S'assure que le fichier `.duplistatus.key` existe (via `ensure-key-file.sh`)
- Met à jour les informations de version (via `update-version.sh`)

Ce script est automatiquement appelé par `pnpm dev`, `pnpm build` et `pnpm start-local`.

## S'assurer que le fichier clé existe {/* #ensure-key-file-exists */}

```bash
./scripts/ensure-key-file.sh
```

Ce script s'assure que le fichier `.duplistatus.key` existe dans le répertoire `data`. Il :
- Crée le répertoire `data` s'il n'existe pas
- Génère un nouveau fichier clé aléatoire de 32 octets s'il est manquant
- Définit les permissions du fichier sur 0400 (Lecture seule pour le propriétaire)
- Corrige les permissions si elles sont incorrectes

Le fichier clé est utilisé pour les opérations cryptographiques dans l'application.

## Récupération de compte Administration {/* #admin-account-recovery */}

```bash
./admin-recovery <username> <new-password>
```

Ce script permet la récupération des comptes Administration en cas de blocage ou d'oubli de Mot de passe. Il :
- Réinitialise le Mot de passe pour l'Utilisateur spécifié
- Déverrouille le compte s'il était Verrouillé
- Réinitialise le compteur de tentatives de connexion en Échec
- Efface l'indicateur "Changement de mot de passe requis"
- Valide que le Mot de passe répond aux exigences de sécurité
- Enregistre l'Action dans le Journal d'audit

**Exemple :**

```bash
./admin-recovery admin NewPassword123
```

>[!CAUTION]
> Ce script modifie directement la base de données. À utiliser uniquement lorsque nécessaire pour la récupération de compte.

## Copier des images {/* #copy-images */}

```bash
./scripts/copy-images.sh
```

Copie les fichiers image depuis `documentation/static/img` vers leurs emplacements appropriés dans l'application :
- Copier `favicon.ico` vers `src/app/`
- Copier `duplistatus_logo.png` vers `public/images/`
- Copier `duplistatus_banner.png` vers `public/images/`

Utile pour maintenir les images de l'application synchronisées avec les images de la documentation.

## Basculer entre ai-i18n-tools local ou npm {/* #switch-local-or-npm-ai-i18n-tools */}

```bash
./scripts/link-ai-i18n-tools.sh --local
./scripts/link-ai-i18n-tools.sh --remote
pnpm i18n:tools --local
pnpm i18n:tools --remote
```

Pointe ce dépôt vers un checkout frère [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) ou de nouveau vers le package npm Publié, puis affiche la Version résolue. `--local` écrit `link:../ai-i18n-tools` (remplacez le chemin avec `--path` ou `AI_I18N_TOOLS_PATH`) afin que `pnpm i18n:*` et `ai-i18n-tools/runtime` utilisent tous deux cette arborescence. Le serveur de développement Next.js suit ce checkout tant que le lien est présent ; redémarrez `pnpm dev` après avoir effectué le changement. `--remote` installe la dernière version npm en tant que `^x.y.z`. Ne validez pas le spécificateur `link:`.

## Comparer les versions entre le développement et Docker {/* #compare-versions-between-development-and-docker */}

```bash
./scripts/compare-versions.sh
```

Ce script compare les versions entre votre environnement de développement et un conteneur Docker en cours d'exécution. Il :
- Compare les versions de SQLite uniquement par version majeure (par ex., 3.45.1 et 3.51.1 sont considérées comme compatibles, affichées sous la forme "✅ (major)")
- Compare les versions de Node, npm et duplistatus exactement (doivent correspondre parfaitement)
- Affiche un tableau formaté montrant Tout les comparaisons de version
- Fournit un résumé avec des résultats codés par couleur (✅ pour les correspondances, ❌ pour les non-correspondances)
- Se termine avec le code 0 si Tout les versions correspondent, 1 en cas de non-correspondance

**Prérequis :**
- Le conteneur Docker nommé `duplistatus` doit être en cours d'exécution
- Le script lit les informations de version à partir des journaux du conteneur Docker

**Exemple de sortie :**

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

**Remarque :** Les versions de SQLite sont comparées uniquement par version majeure car les différentes versions de correctifs au sein d'une même version majeure sont généralement compatibles. Le script indiquera si les versions de SQLite correspondent au niveau majeur mais diffèrent au niveau des correctifs.

## Afficher les configurations dans la base de données {/* #viewing-the-configurations-in-the-database */}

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

## Afficher les Paramètres de Sauvegarde {/* #show-backup-settings */}

```bash
./scripts/show-backup-settings.sh [database_path]
```

Affiche le contenu de la valeur `backup_settings` dans la table des configurations sous forme de tableau formaté. Utile pour le débogage des configurations de notification. Chemin de la base de données Par défaut : `data/backups.db`.
