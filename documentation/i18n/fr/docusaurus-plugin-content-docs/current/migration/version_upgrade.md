# Guide de migration {/* #migration-guide */}

Ce guide explique comment effectuer une mise à niveau entre les versions de duplistatus. Les migrations sont automatiques : le schéma de la base de données se met à jour lui-même au démarrage d'une nouvelle version.

Des étapes manuelles ne sont requises que si vous avez personnalisé des modèles de notification (la version 0.8.x a modifié les variables de modèle) ou si vous utilisez des intégrations d'API externes qui doivent être mises à jour (la version 0.7.x a modifié les noms des champs d'API, la version 0.9.x nécessite une authentification d'authentification NTFY.).

## Aperçu {/* #overview */}

duplistatus migre automatiquement le schéma de votre base de données lors de la mise à niveau. Le système :

1. Crée une Sauvegarde de votre base de données avant d'effectuer des modifications
2. Met à jour le schéma de la base de données vers la Dernière version
3. Préserve Tout les données existantes (Serveurs, Sauvegarde, Paramètres)
4. Vérifie que la migration s'est terminée avec succès

## Sauvegarde de votre base de données avant la migration {/* #backing-up-your-database-before-migration */}

Avant de passer à une nouvelle version, il est recommandé de créer une Sauvegarde de votre base de données. Cela garantit que vous pouvez restaurer vos données si un problème survient pendant le processus de migration.

### Si vous utilisez la version 1.2.1 ou ultérieure {/* #if-youre-running-version-121-or-later */}

Utilisez la fonction de Sauvegarde de la base de données intégrée :

1. Accédez à [Paramètres → Maintenance de la base de données](../user-guide/settings/database-maintenance.md) dans l'interface web
2. Dans la section **Sauvegarde de la base de données**, sélectionnez un Format de sauvegarde :
   - **Fichier de base de données (.db)** : Format binaire - sauvegarde la plus rapide, préserve exactement toute la structure de la base de données
   - **Dump SQL (.sql)** : Format texte - instructions SQL lisibles par l'homme
3. Cliquez sur **Télécharger la sauvegarde**
4. Le fichier de sauvegarde sera téléchargé sur votre ordinateur avec un nom de fichier horodaté

Pour plus de Détails, consultez la documentation sur la [Maintenance de la base de données](../user-guide/settings/database-maintenance.md#database-backup).

Pour une restauration complète sur une autre instance, conservez également le fichier `/app/data/.duplistatus.key` correspondant. L'exportation de la base de données ne l'inclut pas. Gardez la clé privée et conservez ses permissions `0400`. Sans cette clé, vous devrez saisir à nouveau les paramètres chiffrés tels que les mots de passe SMTP et du serveur duplicati.

### Si vous utilisez une version antérieure à 1.2.1 {/* #if-youre-running-a-version-before-121 */}

#### Sauvegarde {/* #backup */}

Vous devez sauvegarder manuellement la base de données avant de continuer. Le fichier de base de données est situé à `/app/data/backups.db` à l'intérieur du conteneur.

##### Pour les utilisateurs Linux {/* #for-linux-users */}
Si vous êtes sous Linux, ne vous souciez pas de lancer des conteneurs auxiliaires. Vous pouvez utiliser la commande native `cp` pour extraire la base de données directement du conteneur en cours d'exécution vers votre hôte.

###### Utilisation de Docker ou Podman : {/* #using-docker-or-podman */}

```bash
# Replace 'duplistatus' with your actual container name if different
docker cp duplistatus:/app/data/backups.db ./duplistatus-backup-$(date +%Y%m%d).db
```

(Si vous utilisez Podman, remplacez simplement `docker` par `podman` dans la commande ci-dessus.)

##### Pour les utilisateurs Windows {/* #for-windows-users */}
Si vous exécutez Docker Desktop sous Windows, vous disposez de deux moyens simples pour gérer cela sans utiliser la ligne de commande :

###### Option A : Utiliser Docker Desktop (le plus simple) {/* #option-a-use-docker-desktop-easiest */}
1. Ouvrez le tableau de bord Docker Desktop.
2. Allez dans l'onglet Containers et cliquez sur votre conteneur duplistatus.
3. Cliquez sur l'onglet Fichiers.
4. Accédez à `/app/data/`.
5. Faites un clic droit sur `backups.db` et sélectionnez **Enregistrer sous...** pour le télécharger dans vos dossiers Windows.

###### Option B : Utiliser PowerShell {/* #option-b-use-powershell */}
Si vous préférez le terminal, vous pouvez utiliser PowerShell pour copier le fichier sur votre bureau :

```powershell
docker cp duplistatus:/app/data/backups.db $HOME\Desktop\duplistatus-backup.db
```

##### Si vous utilisez des montages liés (bind mounts) {/* #if-you-use-bind-mounts */}
Si vous avez initialement configuré votre conteneur à l'aide d'un montage lié (par exemple, vous avez mappé un dossier local comme `/opt/duplistatus` vers le conteneur), vous n'avez pas besoin de commandes Docker. Copiez simplement le fichier à l'aide de votre gestionnaire de fichiers :
- Linux : `cp /path/to/your/folder/backups.db ~/backups.db`
- Windows : Copiez simplement le fichier dans l'**Explorateur de fichiers** depuis le dossier que vous avez désigné lors de la configuration.

#### Restauration de vos données {/* #restoring-your-data */}
Si vous devez restaurer votre base de données à partir d'une sauvegarde précédente, suivez les étapes ci-dessous en fonction de votre système d'exploitation.

:::info[IMPORTANT] 
Arrêtez le conteneur avant de restaurer la base de données pour éviter toute corruption de fichier.
:::

##### Pour les utilisateurs Linux {/* #for-linux-users-1 */}
Le moyen le plus simple de restaurer consiste à « pousser » le fichier de sauvegarde vers le chemin de stockage interne du conteneur.

###### Utilisation de Docker ou Podman : {/* #using-docker-or-podman-1 */}

```bash
# stop the container
docker stop duplistatus

# Replace 'duplistatus-backup.db' with your actual backup filename
docker cp ./duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### Pour les utilisateurs Windows {/* #for-windows-users-1 */}
Si vous utilisez Docker Desktop, vous pouvez effectuer la restauration via l'interface graphique ou PowerShell.

###### Option A : Utiliser Docker Desktop (GUI) {/* #option-a-use-docker-desktop-gui */}
1. Assurez-vous que le conteneur duplistatus est en cours d'exécution (Docker Desktop nécessite que le conteneur soit actif pour téléverser des fichiers via l'interface graphique).
2. Accédez à l'onglet Fichiers dans vos Paramètres de conteneur.
3. Accédez à `/app/data/`.
4. Faites un clic droit sur le fichier backups.db existant et sélectionnez Supprimer.
5. Cliquez sur le bouton Importer (ou faites un clic droit dans la zone du dossier) et sélectionnez votre fichier de sauvegarde depuis votre ordinateur.

Renommez le fichier importé exactement en backups.db s'il contient un Horodatage dans son nom.

Redémarrez le conteneur.

###### Option B : Utiliser PowerShell {/* #option-b-use-powershell-1 */}

```powershell
# Copy the file from your Desktop back into the container
docker cp $HOME\Desktop\duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### Si vous utilisez des montages liés (bind mounts) {/* #if-you-use-bind-mounts-1 */}
Si vous utilisez un dossier local mappé vers le conteneur, vous n'avez besoin d'aucune commande spéciale.

1. Arrêtez le conteneur.
2. Copiez manuellement votre fichier de sauvegarde dans votre dossier mappé (par exemple, `/opt/duplistatus` ou `C:\duplistatus_data`).
3. Assurez-vous que le fichier est nommé exactement `backups.db`.
4. Démarrez le conteneur.

:::note
Si vous restaurez la base de données manuellement, vous pourriez rencontrer des Erreurs de permission.

Vérifier les journaux du conteneur et ajustez les permissions si nécessaire. Voir la section [Dépannage](#troubleshooting-your-restore--rollback) ci-dessous pour plus d'informations.
::: 

## Processus de migration automatique {/* #automatic-migration-process */}

Quand vous démarrez une nouvelle Version, les migrations s'exécutent automatiquement :

1. **Création de sauvegarde** : Une sauvegarde avec Horodatage est créée dans votre répertoire de données
2. **Mise à jour du schéma** : Les tables et les champs de la base de données sont mis à jour si nécessaire
3. **Migration des données** : Tout les données existantes sont préservées et migrées
4. **Vérification** : Le Succès de la migration est consigné

### Surveillance de la migration {/* #monitoring-migration */}

Vérifier les journaux Docker pour surveiller la progression de la migration :

```bash
docker logs <container-name>
```

Recherchez des messages tels que :
- `"Found X pending migrations"`
- `"Running consolidated migration X.0..."`
- `"Migration X.0 completed successfully"`
- `"Database backup created: /path/to/backups-copy-YYYY-MM-DDTHH-MM-SS.db"`
- `"All migrations completed successfully"`

## Notes de migration spécifiques à la Version {/* #version-specific-migration-notes */}

### Mise à niveau vers la Version 1.6.0 (Schéma v4.5) {/* #upgrading-to-version-160-schema-v45 */}

- Les migrations 4.4 et 4.5 s'exécutent automatiquement au démarrage. Les serveurs existants démarrent non groupés ; l'historique des sauvegardes, l'accès utilisateur et les portées des clés API sont préservés. Aucun regroupement ni remplacement de clé n'est requis.
- Si vous utilisez des [clés de téléversement à portée de groupe](../user-guide/settings/api-keys-settings.md), déplacez les serveurs déjà enregistrés dans le groupe correspondant avant de les basculer vers ces clés. Un nouveau serveur rejoint le groupe de la clé lors de son premier téléversement ; un serveur déjà enregistré par **Collecter les journaux de sauvegarde** n'est pas déplacé par un téléversement.
- Le démarrage en production efface les sessions existantes. Connectez-vous à nouveau après la mise à niveau. Les nouvelles sessions authentifiées expirent après 90 jours, sauf si elles sont invalidées plus tôt.
- Après la prochaine connexion, les valeurs de navigateur existantes pour la langue, le thème, la locale de formatage et les autres paramètres d'affichage sont importées une seule fois sur le compte connecté.
- L'intervalle de vérification des retards déjà enregistré reste inchangé. Les nouvelles installations vérifient la présence de sauvegardes en retard toutes les 10 minutes.
- Les modèles de notification enregistrés et non modifiés sont mis à jour automatiquement pour inclure `{server_group}`. Si vous avez personnalisé un modèle, ajoutez `{server_group}` vous-même, ou réinitialisez ce modèle ou tous les modèles par défaut dans [Paramètres → Modèles](../user-guide/settings/notification-templates.md).

Consultez les [notes de version](../release-notes.md) pour connaître les changements.

### Mise à niveau vers la Version 0.9.x ou ultérieure (Schéma v4.0) {/* #upgrading-to-version-09x-or-later-schema-v40 */}

:::warning
**L'authentification est désormais requise.** Tout les utilisateurs doivent effectuer une Connexion après la mise à niveau.
:::

#### Ce qui change automatiquement {/* #what-changes-automatically */}

- Le schéma de base de données migre de v3.1 vers v4.0
- Nouvelles tables créées : `users`, `sessions`, `audit_log`
- Compte Administration par défaut créé automatiquement
- Toutes les sessions existantes invalidées

#### Ce que vous devez faire {/* #what-you-must-do */}

1. **Connexion** avec les identifiants d'administration par défaut :
   - Nom d'utilisateur : `admin`
   - Mot de passe : `Duplistatus09`
2. **Changez le mot de passe** quand vous y êtes invité (requis lors de la première connexion)
3. **Créer l'utilisateur** pour les autres utilisateurs (Paramètres → Utilisateurs)
4. **Mettez à jour les intégrations** API externes pour inclure l'authentification (voir [Backward-incompatible API changes](api-changes.md))
5. **Configurer la rétention des journaux d'audit** si nécessaire (Paramètres → Journal d'audit)

#### Si vous êtes verrouillé {/* #if-youre-locked-out */}

Utilisez l'outil de récupération de l'Administration :

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

Consultez le [Guide de récupération de l'Administration](../user-guide/admin-recovery.md) pour plus de détails.

### Mise à niveau vers la Version 0.8.x {/* #upgrading-to-version-08x */}

#### Ce qui change automatiquement {/* #what-changes-automatically-1 */}

- Schéma de base de données mis à jour vers la v3.1
- Clé maîtresse générée pour le chiffrement (stockée dans `.duplistatus.key`)
- Sessions invalidées (nouvelles sessions protégées contre les CSRF créées)
- Mots de passe chiffrés à l'aide du nouveau Système

#### Ce que vous devez faire {/* #what-you-must-do-1 */}

1. **Mettez à jour les modèles de notification** si vous les avez personnalisés :
   - Remplacez `{backup_interval_value}` et `{backup_interval_type}` par `{backup_interval}`
   - Les modèles Par défaut sont mis à jour automatiquement

#### Notes de sécurité {/* #security-notes */}

- Assurez-vous que le fichier `.duplistatus.key` est sauvegardé (possède les permissions 0400)
- Les sessions expirent après 24 heures

### Mise à niveau vers la Version 0.7.x {/* #upgrading-to-version-07x */}

#### Ce qui change automatiquement {/* #what-changes-automatically-2 */}

- La table `machines` est renommée en `servers`
- Les champs `machine_id` sont renommés en `server_id`
- Nouveaux champs ajoutés : `alias`, `notes`, `created_at`, `updated_at`

#### Ce que vous devez faire {/* #what-you-must-do-2 */}

1. **Mettre à jour les intégrations API externes** :
   - Modifier `totalMachines` → `totalServers` dans `/api/summary`
   - Modifier `machine` → `server` dans les objets de réponse API
   - Modifier `backup_types_count` → `backup_jobs_count` dans `/api/lastbackups/{serverId}`
   - Mettre à jour les chemins de point de terminaison de `/api/machines/...` vers `/api/servers/...`
2. **Mettre à jour les modèles de notification** :
   - Remplacer `{machine_name}` par `{server_name}`

Consultez [Modifications API incompatibles avec les versions précédentes](api-changes.md) pour les étapes détaillées de migration de l'API.

## Liste de contrôle post-migration {/* #post-migration-checklist */}

Après la mise à niveau, vérifiez :

- [ ] Tous les serveurs apparaissent correctement dans le tableau de bord
- [ ] L'historique des sauvegardes est complet et accessible
- [ ] Les notifications fonctionnent (tester NTFY/e-mail)
- [ ] Les intégrations API externes fonctionnent (le cas échéant)
- [ ] Les paramètres sont accessibles et corrects
- [ ] La surveillance des sauvegardes fonctionne correctement
- [ ] Connexion réussie (0.9.x+)
- [ ] Mot de passe admin par défaut modifié (0.9.x+)
- [ ] Comptes utilisateur créés pour les autres utilisateurs (0.9.x+)
- [ ] Intégrations API externes mises à jour avec authentification (0.9.x+)

## Dépannage {/* #troubleshooting */}

### Échecs de migration {/* #migration-fails */}

1. Vérifier l'espace disque (la sauvegarde nécessite de l'espace)
2. Vérifier les autorisations d'écriture sur le répertoire de données
3. Examiner les journaux du conteneur pour des erreurs spécifiques
4. Restaurer à partir d'une sauvegarde si nécessaire (voir Annulation ci-dessous)

### Données manquantes après la migration {/* #data-missing-after-migration */}

1. Vérifier que la sauvegarde a été créée (vérifier le répertoire de données)
2. Examiner les journaux du conteneur pour les messages de création de sauvegarde
3. Vérifier l'intégrité du fichier de base de données

### Problèmes d'authentification (0.9.x+) {/* #authentication-issues-09x */}

1. Vérifier que le compte administration par défaut existe (vérifier les journaux)
2. Essayer les identifiants par défaut : `admin` / `Duplistatus09`
3. Utiliser l'outil de récupération administration si verrouillé
4. Vérifier que la table `users` existe dans la base de données

### Erreurs API {/* #api-errors */}

1. Examiner [Modifications API incompatibles avec les versions précédentes](api-changes.md) pour les mises à jour des points de terminaison
2. Mettre à jour les intégrations externes avec les nouveaux noms de champs
3. Ajouter l'authentification aux requêtes API (0.9.x+)
4. Tester les points de terminaison API après la migration

### Problèmes de clé maîtresse (0.8.x+) {/* #master-key-issues-08x */}

1. Assurez-vous que le fichier `.duplistatus.key` est accessible
2. Vérifier que les permissions du fichier sont 0400
3. Vérifier les journaux du conteneur pour des Erreurs de génération de clé

### Configuration DNS de Podman {/* #podman-dns-configuration */}

Si vous utilisez Podman et rencontrez des problèmes de connectivité réseau après une mise à niveau, vous devrez peut-être configurer les Paramètres DNS de votre conteneur. Voir la [section de configuration DNS](../installation/installation.md#configuring-dns-for-podman-containers) dans le guide d'installation pour plus de Détails.

## Procédure de restauration {/* #rollback-procedure */}

Si vous devez revenir à une Version précédente :

1. **Arrêtez le conteneur** : `docker stop <container-name>` (ou `podman stop <container-name>`)
2. **Recherchez votre Sauvegarde** : 
   - Si vous avez créé une sauvegarde via l'interface web (Version 1.2.1+), utilisez ce fichier de sauvegarde téléchargé
   - Si vous avez créé une sauvegarde manuelle de volume, extrayez-la d'abord
   - Les sauvegardes de migration automatique se trouvent dans le répertoire de données (fichiers `.db` horodatés)
3. **Restaurez la base de données** : 
   - **Pour les sauvegardes via l'interface web (Version 1.2.1+)** : Utilisez la fonction de restauration dans **Paramètres → Maintenance de la base de données** (voir [Maintenance de la base de données](../user-guide/settings/database-maintenance.md#database-restore))
   - **Pour les sauvegardes manuelles** : Remplacez `backups.db` dans votre répertoire/volume de données par le fichier de sauvegarde
4. **Utilisez la Version précédente de l'image** : Récupérez et exécutez l'image de conteneur précédente
5. **Démarrer le conteneur** : Démarrez avec la Version précédente

:::warning
La restauration peut entraîner une perte de données si le schéma plus récent est incompatible avec l'ancienne Version. Assurez-vous toujours d'avoir une Sauvegarde récente avant de tenter une restauration.
:::

### Dépannage de votre restauration / retour en arrière {/* #troubleshooting-your-restore--rollback */}

Si l'application ne démarre pas ou si vos données n'apparaissent pas après une restauration ou un retour en arrière, Vérifier les problèmes courants suivants :

#### 1. Permissions du fichier de base de données (Linux/Podman) {/* #1-database-file-permissions-linuxpodman */}

Si vous avez restauré le fichier en tant qu'Utilisateur `root`, l'application à l'intérieur du conteneur pourrait ne pas avoir la permission de Lecture ou d'écriture sur celui-ci.

* **Le symptôme :** Les journaux affichent "Permission Denied" ou "Read-only database."
* **La solution :** Réinitialiser les permissions du fichier à l'intérieur du conteneur pour s'assurer qu'il est accessible.

```bash
# Set ownership (usually UID 1000 or the app user)
docker exec -u 0 duplistatus chown 1000:1000 /app/data/backups.db
# Set read/write permissions
docker exec -u 0 duplistatus chmod 664 /app/data/backups.db
```

#### 2. Nom de fichier incorrect {/* #2-incorrect-filename */}

L'application recherche spécifiquement un fichier nommé `backups.db`.

* **Le symptôme :** L'application démarre mais semble "vide" (comme une nouvelle installation).
* **La solution :** Vérifier le répertoire `/app/data/`. Si votre fichier est nommé `duplistatus-backup-2024.db` ou possède une extension `.sqlite`, l'application l'ignorera. Utilisez la commande `mv` ou l'interface graphique de Docker Desktop pour le Renommer exactement en `backups.db`.

#### 3. Conteneur non redémarré {/* #3-container-not-restarted */}

Sur certains systèmes, l'utilisation de `docker cp` pendant que le conteneur est en cours d'exécution peut ne pas "Actualiser" immédiatement la connexion de l'application à la base de données.

* **La solution :** Effectuez toujours un redémarrage complet après une restauration :

```bash
docker restart duplistatus
```

#### 4. Incompatibilité de Version de base de données {/* #4-database-version-mismatch */}

Si vous restaurez une Sauvegarde depuis une Version beaucoup plus récente de duplistatus vers une version plus ancienne de l'application, le schéma de base de données pourrait être incompatible.

* **La solution :** Assurez-vous toujours d'exécuter la même Version (ou une version plus récente) de l'image duplistatus que celle qui a créé la Sauvegarde. Vérifier votre version avec :

```bash
docker inspect duplistatus --format '{{.Config.Image}}'
```

## Versions du schéma de base de données {/* #database-schema-versions */}

| Version de l'application   | Version du schéma | Changements clés                                   |
|----------------------------|----------------|----------------------------------------------------|
| 0.6.x et antérieur         | v1.0           | Schéma initial                                     |
| 0.7.x                      | v2.0, v3.0     | Ajout de configurations, renommage de machines → Serveurs |
| 0.8.x                      | v3.1           | Champs de Sauvegarde améliorés, prise en charge du chiffrement |
| 0.9.x–1.4.x                | v4.0           | Contrôle d'accès Utilisateur, authentification, journalisation d'audit |
| 1.5.x                      | v4.1–v4.3      | Clés API, Résumé quotidien, et Accès serveur par utilisateur |
| 1.6.0                      | v4.4, v4.5     | Groupes de serveurs, Résumé quotidien et Destinataires des e-mails de sauvegarde de groupe, et Clés API à portée de groupe |

## Obtenir de l'Aide {/* #getting-help */}

- **Documentation** : [Guide de l'utilisateur](../user-guide/overview.md)
- **Référence API** : [Documentation de l'API](../api-reference/overview.md)
- **Modifications de l'API** : [Modifications de l'API incompatibles avec les versions précédentes](api-changes.md)
- **Notes de version** : Vérifier les [notes de version](../release-notes.md) pour obtenir des détails sur les changements
- **Communauté** : [GitHub Discussions](https://github.com/wsj-br/duplistatus/discussions)
- **Problèmes** : [GitHub Issues](https://github.com/wsj-br/duplistatus/issues)
