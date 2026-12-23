# Scripts de test {/* #test-scripts */}

Le projet inclut plusieurs scripts de test pour faciliter le développement et les tests :

> [!NOTE]
> Les assistants `pnpm` à la racine du dépôt pour le débogage des sauvegardes en retard, les tests de matrice SMTP et les vérifications de port cron ont été supprimés. Utilisez l'interface utilisateur de l'application (**Paramètres → Surveillance des sauvegardes**), les API HTTP authentifiées et `curl` avec le service cron comme documenté ci-dessous.

## Générer des données de test {/* #generate-test-data */}

```bash
pnpm generate-test-data --servers=N
```

Ce script génère des données de sauvegarde de test pour plusieurs serveurs et sauvegardes.

Le paramètre `--servers=N` est **obligatoire** et spécifie le Nombre de serveurs à générer (1-30).

Utilisez l'option `--upload` pour envoyer les données générées vers le `/api/upload`

```bash
pnpm generate-test-data --servers=N --upload
pnpm generate-test-data --servers=N --upload --api-key=YOUR_UPLOAD_KEY
```

`--api-key` est requis quand Paramètres → Clés API est configuré pour exiger des clés. Le script réessaie une fois en cas d'erreur HTTP 429 afin qu'une exécution `--upload` importante reste dans les limites de débit par défaut.

**Exemples :**

```bash
# Generate data for 5 servers
pnpm generate-test-data --servers=5

# Generate data for 1 server with upload mode
pnpm generate-test-data --upload --servers=1

# Generate data for all 30 servers
pnpm generate-test-data --servers=30
```

Le script crée également trois Groupes de serveurs et assigne chaque serveur généré à l'un d'entre eux :

- **Production** : serveurs d'application tels que `DB-PROD-01`, `WEB-PROD-01` et `API-PROD-01`
- **Infrastructure** : serveurs tels que `BK-DR-01`, `MON-PROD-01`, `LB-PROD-01` et `DNS-PROD-01`
- **Office** : `MAIL-PROD-01`, `CRM-PROD-01`, `DOC-PROD-01`, `HR-PROD-01` et `COMP-PROD-01`
- **Non groupé** : `DEV-TEST-01` et `QA-TEST-01`

Un groupe est créé uniquement lorsqu'au moins un serveur généré lui appartient. Le mode base de données directe supprime d'abord les groupes existants. Une clé API limitée à un groupe est Désactivé, ce qui correspond à la suppression de groupe dans l'application.

Le script assigne des Versions de duplicati **par serveur** (la même chaîne de rapport est écrite pour chaque sauvegarde de ce serveur) :

- **70–80 % Actuel** : utilise la dernière version Stable mise en cache depuis `configurations.duplicati_versions` lorsqu'elle est disponible, sinon une version de secours fixe (`2.1.0.5_stable`).
- **Reste plus ancien** : une version Stable Précédent stricte afin que le badge du tableau de bord indique un état obsolète (jaune).
- Le mode base de données directe efface `configurations` en premier, puis restaure ou initialise le cache de version afin que la comparaison Actuel/obsolète fonctionne immédiatement.
- Les petits nombres ne peuvent pas toujours atteindre 70–80 % : `--servers=1` est 100 % Actuel ; `--servers=2` ou `3` conserve au moins un serveur plus ancien ; `--servers=6` est 5 Actuel (83 %). `--servers=12` (Utilisations par `pnpm take-screenshots`) est **9 Actuel / 3 plus ancien**.
- Quand `pnpm take-screenshots` réduit plus tard le jeu de données à trois serveurs, il conserve le serveur en retard protégé et **au moins un serveur de version plus ancienne**.

>[!CAUTION]
> Ce script supprime toutes les données précédentes dans la base de données et les remplace par des données de test.
> Effectuez une Sauvegarde de votre base de données avant d'exécuter ce script.

## Vérifications des sauvegardes en retard et connectivité cron (développement) {/* #overdue-checks-and-cron-connectivity-development */}

### Exécuter une vérification de Sauvegarde en retard {/* #run-an-overdue-backup-check */}

Pendant que l'application est en cours d'exécution :

- **UI (recommandé) :** ouvrez **Paramètres → Surveillance des sauvegardes** et utilisez **Tester les sauvegardes en retard**. Cela exécute la même logique que la tâche planifiée via `POST /api/notifications/check-overdue` authentifié.

### État du service Cron {/* #cron-service-health */}

```bash
curl http://localhost:8667/health
curl http://localhost:8666/api/cron/health
```

### Simulation d'une Date ou Heure spécifique {/* #simulating-a-specific-date-or-time */}

Il n'existe pas d'interface en ligne de commande intégrée pour injecter une heure « Actuel » simulée. Pour l'algorithme et les idées de test manuel, consultez le fichier du dépôt `dev/OVERDUE_DETECTION_ALGORITHM.md` et l'implémentation dans `src/lib/overdue-backup-checker.ts`.

## Valider l'exportation CSV {/* #validate-csv-export */}

```bash
pnpm validate-csv-export
```

Ce script valide la fonctionnalité d'exportation CSV. Il :
- Teste la génération de l'exportation CSV
- Vérifie le format et la structure des données
- Vérifie l'intégrité des données dans les Fichiers exportés

Utile pour s'assurer que les exportations CSV fonctionnent correctement avant les versions.

## Bloquer temporairement le Serveur NTFY (pour les tests) {/* #temporarily-block-ntfy-server-for-testing */}

```bash
sudo ./scripts/temporary_ntfy.sh_block.sh
```

Ce script bloque temporairement l'accès réseau sortant vers le Serveur NTFY (`ntfy.sh`) pour tester le mécanisme de nouvelle tentative de notification. Il :
- Résout l'Adresse IP du Serveur NTFY
- Ajoute une règle iptables pour bloquer le trafic sortant
- Bloque pendant 10 secondes (configurable)
- Supprime automatiquement la règle de blocage à la sortie
- Nécessite les privilèges root (sudo)

>[!CAUTION]
> Ce script modifie les règles iptables et nécessite les privilèges root. À utiliser uniquement pour tester les mécanismes de nouvelle tentative de notification.

## Test de migration de base de données {/* #database-migration-testing */}

Le projet inclut des scripts pour tester les migrations de base de données des anciennes versions vers la Version Actuel. Ces scripts garantissent que les migrations de base de données fonctionnent correctement et préservent l'intégrité des données.

### Générer des données de test de migration {/* #generate-migration-test-data */}

```bash
./scripts/generate-migration-test-data.sh
```

Ce script génère des bases de données de test pour plusieurs versions historiques de l'application. Il :

1. **Arrête et supprime** tout conteneur Docker existant
2. **Pour chaque Version** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21) :
   - Supprime les Fichiers de base de données existants
   - Crée un fichier de balise de version
   - Démarre un conteneur Docker avec la version spécifique
   - Attend que le conteneur soit prêt
   - Génère des données de test en utilisant `pnpm generate-test-data`
   - Prend une capture d'écran de l'interface utilisateur avec les données de test
   - Arrête et supprime le conteneur
   - Vide les fichiers WAL et enregistre le schéma de base de données
   - Copie le fichier de base de données vers `scripts/migration_test_data/`

**Prérequis :**
- Docker doit être installé et configuré
- Chromium (via Playwright) doit être installé
- Accès root/sudo pour les opérations Docker
- Le volume Docker `duplistatus_data` doit exister

**Sortie :**
- Fichiers de base de données : `scripts/migration_test_data/backups_<VERSION>.db`
- Fichiers de schéma : `scripts/migration_test_data/backups_<VERSION>.schema`
- Captures d'écran : `scripts/migration_test_data/duplistatus_test_data_<VERSION>.png`

**Configuration :**
- Nombre de Serveurs : Défini via la variable `SERVERS` (Par défaut : 3)
- Répertoire de données : `/var/lib/docker/volumes/duplistatus_data/_data`
- Port : 9666 (Port du conteneur Docker)

>[!CAUTION]
> Ce script nécessite Docker et arrêtera/supprimera les conteneurs existants. Il nécessite également un accès sudo pour les opérations Docker et l'accès au système de fichiers. Exécutez `pnpm take-screenshots:install` d'abord pour installer le navigateur Playwright Chromium si ce n'est pas déjà fait.

>[!IMPORTANT]
> Ce script ne devait être exécuté qu'une seule fois, car pour les nouvelles versions, le développeur peut Copier le fichier de base de données et les captures d'écran directement dans le répertoire `scripts/migration_test_data/`. Pendant le développement, exécutez simplement le script `./scripts/test-migrations.sh` pour Tester les migrations.

### Tester les migrations de base de données {/* #test-database-migrations */}

```bash
./scripts/test-migrations.sh
```

Ce script teste les migrations de base de données des anciennes versions vers la Version actuelle (4.0). Il :

1. **Pour chaque version** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21) :
   - Crée une copie temporaire de la base de données de test
   - Exécute le processus de migration en utilisant `test-migration.ts`
   - Valide la structure de la base de données migrée
   - Vérifie la présence des tables et colonnes requises
   - Vérifie que la Version de la base de données est 4.0
   - Nettoie les Fichiers temporaires

**Prérequis :**
- Les bases de données de test doivent exister dans `scripts/migration_test_data/`
- Générées en exécutant `generate-migration-test-data.sh` d'abord

**Sortie :**
- Résultats de test codés par couleur (vert pour succès, rouge pour Échec)
- Résumé des versions réussies et en Échec
- Messages d'Erreur détaillés pour les migrations en Échec
- Code de sortie 0 si Tout les tests réussissent, 1 si l'un d'entre eux est en Échec

**Ce qu'il valide :**
- La Version de la base de données est 4.0 après la migration
- Tout les tables requises existent : `servers`, `backups`, `configurations`, `users`, `sessions`, `audit_log`, `db_version`
- Les colonnes requises existent dans chaque table
- La structure de la base de données est correcte

**Exemple de sortie :**

```
==========================================
Database Migration Test Suite
==========================================

Testing migrations from old versions to version 4.0
Test data directory: /path/to/migration_test_data
Temporary directory: /path/to/migration_test_data/.tmp

----------------------------------------
Testing version: v0.4.0
----------------------------------------
  Copying database file to temporary location...
  Running migration test...
✅ Version v0.4.0: Migration test PASSED

==========================================
Test Summary
==========================================

✅ Passed versions (5):
  ✓ v0.4.0
  ✓ v0.5.0
  ✓ v0.6.1
  ✓ 0.7.27
  ✓ 0.8.21

All migration tests passed!
```

**Utilisations :**

```bash
# Run all migration tests
./scripts/test-migrations.sh

# Check exit code
echo $?  # 0 = all passed, 1 = some failed
```

>[!NOTE]
> Ce script utilise en interne le script de test de migration TypeScript (`test-migration.ts`). Le script de test valide la structure de la base de données après la migration et garantit l'intégrité des données.

## SMTP et E-mail (développement) {/* #smtp-and-email-development */}

Configurer SMTP sous **Paramètres → E-mail** et utilisez les flux de test et de notification E-mail intégrés à l'application. Les anciens scripts d'assistance `pnpm set-smtp-test-config` et `pnpm test-smtp-connections` ont été supprimés du dépôt.

## Tester le script de point d'entrée Docker {/* #test-docker-entrypoint-script */}

```bash
pnpm test-entrypoint
```

Ce script fournit un wrapper de test pour `docker-entrypoint.sh` en développement local. Il configure l'environnement pour tester la fonctionnalité de journalisation du point d'entrée et garantit que les journaux sont écrits dans `data/logs/` afin que l'application puisse y accéder.

**Ce qu'il fait :**

1. **Construit toujours une nouvelle Version** : Exécute automatiquement `pnpm build-local` pour créer une nouvelle build avant le test (pas besoin de construire manuellement au préalable)
2. **Construit le service cron** : Garantit que le service cron est construit (`dist/cron-service.cjs`)
3. **Configure une structure de type Docker** : Crée les liens symboliques et la structure de répertoire nécessaires pour imiter l'environnement Docker
4. **Exécute le script de point d'entrée** : Exécute `docker-entrypoint.sh` avec les variables d'environnement appropriées
5. **Nettoie** : Supprime automatiquement les Fichiers temporaires à la sortie

**Utilisations :**

```bash
# Run the test (builds fresh version automatically)
pnpm test-entrypoint
```

**Variables d'environnement :**
- `PORT=8666` - Port pour le serveur Next.js (correspond à `start-local`)
- `CRON_PORT=8667` - Port pour le service cron
- `VERSION` - Défini automatiquement au format `test-YYYYMMDD-HHMMSS`

**Sortie :**
- Les journaux sont écrits dans `data/logs/application.log` (accessibles par l'application)
- La sortie de la console affiche l'exécution du script de point d'entrée
- Appuyez sur Ctrl+C pour arrêter et Tester le vidage des journaux

**Prérequis :**
- Le script doit être exécuté depuis le répertoire racine du dépôt (pnpm gère cela automatiquement)
- Le script gère automatiquement Tout les prérequis (build, service cron, etc.)

**Cas d'utilisation :**
- Tester les modifications du script de point d'entrée localement avant le déploiement Docker
- Vérifier la rotation des journaux et la fonctionnalité de journalisation
- Tester l'arrêt progressif et la gestion des signaux
- Débogage du comportement du script de point d'entrée dans un environnement local

## Validation du Résumé quotidien {/* #daily-summary-validation */}

```bash
pnpm validate-daily-summary
```

Exécute des vérifications déterministes pour la planification du Résumé quotidien (y compris l'heure d'été), l'agrégation des instantanés (uniquement pour les dernières Tâches de Sauvegarde), le nettoyage des paramètres de notification obsolètes, les lignes de Sauvegarde/serveur orphelines, la désinfection du Markdown, l'alignement des colonnes de tableaux en texte brut, les réclamations du registre de livraison et la migration du schéma 4.1 → 4.2 avec des Modèles personnalisés. N'envoie pas d'E-mail ni de NTFY.
