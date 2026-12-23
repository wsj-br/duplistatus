# Schéma de base de données {/* #database-schema */}

Ce document décrit le schéma de base de données SQLite utilisé par duplistatus pour stocker les données des opérations de sauvegarde.

## Emplacement de la base de données {/* #database-location */}

La base de données est stockée dans le répertoire de données de l'application :
- **Emplacement par défaut** : `/app/data/backups.db`
- **Volume Docker** : `duplistatus_data:/app/data`
- **Nom de fichier** : `backups.db`

Le répertoire de données contient également `.duplistatus.key`, qui est nécessaire pour restaurer les paramètres chiffrés. Voir [Database Backup](../user-guide/settings/database-maintenance.md#database-backup).

## Système de migration de base de données {/* #database-migration-system */}

duplistatus utilise un système de migration automatisé pour gérer les changements de schéma de base de données entre les versions.

### Historique des versions de migration {/* #migration-version-history */}

Voici les versions de migration historiques qui ont amené la base de données à son état actuel :

- **Schéma v1.0** (Application v0.6.x et versions antérieures) : Schéma de base de données initial avec les tables machines et backups
- **Schéma v2.0** (Application v0.7.x) : Ajout des colonnes manquantes et de la table configurations
- **Schéma v3.0** (Application v0.7.x) : Renommage de la table machines en serveurs, ajout de la colonne server_url
- **Schéma v3.1** (Application v0.8.x) : Amélioration des champs de données de sauvegarde, ajout de la colonne server_password
- **Schéma v4.0** (Application v0.9.x / v1.0.x) : Ajout du contrôle d'accès utilisateur (tables users, sessions, audit_log)
- **Schéma v4.1** (Application v1.5.x) : Ajout de `api_keys` et des clés de configuration par défaut pour l'authentification par clé API optionnelle, les listes d'autorisation IP et les limites de téléversement
- **Schéma v4.2** (Application v1.5.x) : Ajout du registre `daily_summary_deliveries` et de la configuration `daily_summary` par défaut pour les notifications de résumé quotidien optionnelles
- **Schéma v4.3** (Application v1.5.x) : Ajout de `users.access_all_servers` et `user_servers` pour l'accès serveur par utilisateur
- **Schema v4.4** (Application v1.6.0) : Ajout de `server_groups`, `servers.group_id`, `users.access_group_id`, regroupement des rapports de Daily Summary, et lignes de livraison par destinataire
- **Schema v4.5** (Application v1.6.0) : Ajout de `server_groups.notification_recipients_json` pour les Backup email recipients et `api_keys.group_id` pour un groupe optionnel sur une clé de Read ou de Upload

Version 1.6.0 Uses **Schema v4.5**.

### Processus de migration {/* #migration-process */}

1. **Sauvegarde automatique** : Crée une sauvegarde avant la migration
2. **Mise à jour du schéma** : Met à jour la structure de la base de données
3. **Migration des données** : Préserve les données existantes
4. **Vérification** : Confirme la réussite de la migration

## Tables {/* #tables */}

### Table Serveurs {/* #servers-table */}

Stocke les informations sur les serveurs Duplicati surveillés.

#### Champs {/* #fields */}

| Champ             | Type             | Description                        |
|-------------------|------------------|------------------------------------|
| `id`              | TEXT PRIMARY KEY | Identifiant de serveur unique           |
| `name`            | TEXT NOT NULL    | Nom du serveur depuis Duplicati         |
| `server_url`      | TEXT             | URL du serveur duplicati               |
| `alias`           | TEXT             | Nom convivial défini par l'utilisateur         |
| `note`            | TEXT             | Notes/Description définie par l'utilisateur     |
| `server_password` | TEXT             | Mot de passe du serveur pour l'authentification |
| `group_id`        | TEXT             | Groupe de serveurs optionnel ; null signifie Non groupé. La suppression du groupe efface cette valeur |
| `created_at`      | DATETIME         | Horodatage de création du serveur          |

### Table Sauvegarde {/* #backups-table */}

Stocke les données d'opération de sauvegarde reçues des serveurs duplicati.

#### Champs clés {/* #key-fields */}

| Field              | Type              | Description                                    |
|--------------------|-------------------|------------------------------------------------|
| `id`               | TEXT PRIMARY KEY  | Identifiant de sauvegarde unique                       |
| `server_id`        | TEXT NOT NULL     | Référence à la table Serveurs                     |
| `backup_name`      | TEXT NOT NULL     | Nom de la tâche de sauvegarde                                |
| `backup_id`        | TEXT NOT NULL     | ID de sauvegarde depuis duplicati                       |
| `date`             | DATETIME NOT NULL | Heure d'exécution de la sauvegarde                          |
| `status`           | TEXT NOT NULL     | État de la sauvegarde (Succès, Avertissement, Erreur, Fatal) |
| `duration_seconds` | INTEGER NOT NULL  | Durée en secondes                            |
| `size`             | INTEGER           | Taille des fichiers source                           |
| `uploaded_size`    | INTEGER           | Taille des données envoyées                          |
| `examined_files`   | INTEGER           | Nombre de fichiers examinés                       |
| `warnings`         | INTEGER           | Nombre d'avertissements                             |
| `errors`           | INTEGER           | Nombre d'erreurs                               |
| `created_at`       | DATETIME          | Horodatage de création de l'enregistrement                      |

#### Tableaux de messages (Stockage JSON) {/* #message-arrays-json-storage */}

| Champ               | Type | Description                             |
|---------------------|------|-----------------------------------------|
| `messages_array`    | TEXT | Tableau JSON de messages de journalisation              |
| `warnings_array`    | TEXT | Tableau JSON de messages d'Avertissement          |
| `errors_array`      | TEXT | Tableau JSON de messages d'Erreur            |
| `available_backups` | TEXT | Tableau JSON de Versions de sauvegarde disponibles |

#### Champs d'opération de fichier {/* #file-operation-fields */}

| Champ                 | Type    | Description                  |
|-----------------------|---------|------------------------------|
| `examined_files`      | INTEGER | Fichiers examinés pendant la Sauvegarde |
| `opened_files`        | INTEGER | Fichiers ouverts pour la Sauvegarde      |
| `added_files`         | INTEGER | Nouveaux fichiers ajoutés à la Sauvegarde    |
| `modified_files`      | INTEGER | Fichiers modifiés dans la Sauvegarde     |
| `deleted_files`       | INTEGER | Fichiers supprimés de la Sauvegarde    |
| `deleted_folders`     | INTEGER | Dossiers supprimés de la Sauvegarde  |
| `added_folders`       | INTEGER | Dossiers ajoutés à la Sauvegarde      |
| `modified_folders`    | INTEGER | Dossiers modifiés dans la Sauvegarde   |
| `not_processed_files` | INTEGER | Fichiers non traités          |
| `too_large_files`     | INTEGER | Fichiers trop volumineux pour être traités   |
| `files_with_error`    | INTEGER | Fichiers avec des Erreurs            |
| `added_symlinks`      | INTEGER | Liens symboliques ajoutés         |
| `modified_symlinks`   | INTEGER | Liens symboliques modifiés      |
| `deleted_symlinks`    | INTEGER | Liens symboliques supprimés       |

#### Champs Taille du fichier {/* #file-size-fields */}

| Field                    | Type    | Description                          |
|--------------------------|---------|--------------------------------------|
| `size_of_examined_files` | INTEGER | Taille des fichiers examinés durant la Sauvegarde |
| `size_of_opened_files`   | INTEGER | Taille des fichiers ouverts pour la Sauvegarde      |
| `size_of_added_files`    | INTEGER | Taille des nouveaux fichiers ajoutés à la Sauvegarde    |
| `size_of_modified_files` | INTEGER | Taille des fichiers modifiés dans la Sauvegarde     |

#### Champs État de l'opération {/* #operation-status-fields */}

| Field                    | Type              | Description                    |
|--------------------------|-------------------|--------------------------------|
| `parsed_result`          | TEXT NOT NULL     | Résultat de l'opération analysé        |
| `main_operation`         | TEXT NOT NULL     | Type d'opération principal            |
| `interrupted`            | BOOLEAN           | Si la Sauvegarde a été interrompue |
| `partial_backup`         | BOOLEAN           | Si la Sauvegarde était de type Partiel     |
| `dryrun`                 | BOOLEAN           | Si la Sauvegarde était une simulation   |
| `version`                | TEXT              | Version de duplicati utilisée         |
| `begin_time`             | DATETIME NOT NULL | Heure de début de la Sauvegarde              |
| `end_time`               | DATETIME NOT NULL | Heure de fin de la Sauvegarde                |
| `warnings_actual_length` | INTEGER           | Nombre réel d'Avertissements          |
| `errors_actual_length`   | INTEGER           | Nombre réel d'Erreurs            |
| `messages_actual_length` | INTEGER           | Nombre réel de Messages          |

#### Champs Statistiques du backend {/* #backend-statistics-fields */}

| Champ                            | Type     | Description                       |
|----------------------------------|----------|-----------------------------------|
| `bytes_downloaded`               | INTEGER  | Octets téléchargés depuis la destination |
| `known_file_size`                | INTEGER  | Taille du fichier connue sur la destination    |
| `last_backup_date`               | DATETIME | Date de la dernière sauvegarde sur la destination   |
| `backup_list_count`              | INTEGER  | Nombre de versions de sauvegarde         |
| `reported_quota_error`           | BOOLEAN  | Erreur de quota signalée              |
| `reported_quota_warning`         | BOOLEAN  | Avertissement de quota signalé            |
| `backend_main_operation`         | TEXT     | Opération principale du backend            |
| `backend_parsed_result`          | TEXT     | Résultat analysé du backend             |
| `backend_interrupted`            | BOOLEAN  | Opération du backend interrompue     |
| `backend_version`                | TEXT     | Version du backend                   |
| `backend_begin_time`             | DATETIME | Heure de début de l'opération du backend      |
| `backend_duration`               | TEXT     | Durée de l'opération du backend        |
| `backend_warnings_actual_length` | INTEGER  | Nombre d'avertissements du backend            |
| `backend_errors_actual_length`   | INTEGER  | Nombre d'erreurs du backend              |

### Table des configurations {/* #configurations-table */}

Stocke les paramètres de configuration de l'application.

#### Champs {/* #fields-1 */}

| Champ   | Type                      | Description                |
|---------|---------------------------|----------------------------|
| `key`   | TEXT PRIMARY KEY NOT NULL | Clé de configuration          |
| `value` | TEXT                      | Valeur de configuration (JSON) |

#### Clés de configuration courantes {/* #common-configuration-keys */}

- `email_config` : Paramètres de notification par E-mail
- `ntfy_config` : Paramètres de notification NTFY
- `overdue_tolerance` : Paramètres de tolérance pour les Sauvegarde en retard
- `notification_templates` : Modèles de message de notification
- `daily_summary` : mode Résumé quotidien, planification, fuseau horaire, URL du tableau de bord public facultative et remplacement du Destinataire SMTP facultatif (`smtpRecipient` ; vide utilise les Paramètres e-mail ; une liste séparée par des virgules remplace ce destinataire et chaque adresse reçoit le même résumé)
- `cron_service` : planifications de tâches cron, incluant `daily-summary-dispatch` (`minute hour * * *` depuis `daily_summary.utcTime`)
- `audit_retention_days` : période de Rétention des journaux d'audit (Par défaut : 90 jours)
- `user.<userId>` : préférences d'affichage et de Langue par Utilisateur (JSON). Créées quand l'Utilisateur enregistre ou importe ses préférences pour la première fois. Supprimées avec le compte Utilisateur.

### Table de Version de base de données {/* #database-version-table */}

Suit la version du schéma de base de données à des fins de migration.

#### Champs {/* #fields-2 */}

| Champ        | Type             | Description                |
|--------------|------------------|----------------------------|
| `version`    | TEXT PRIMARY KEY | Version de la base de données           |
| `applied_at` | DATETIME         | Quand la migration a été appliquée |

### Table Utilisateurs {/* #users-table */}

Stocke les informations de compte Utilisateur pour l'authentification et le contrôle d'accès.

#### Champs {/* #fields-3 */}

| Champ                   | Type                 | Description                         |
|-------------------------|----------------------|-------------------------------------|
| `id`                    | TEXT PRIMARY KEY     | Identifiant unique de l'utilisateur              |
| `username`              | TEXT UNIQUE NOT NULL | Nom d'utilisateur pour la connexion                  |
| `password_hash`         | TEXT NOT NULL        | Mot de passe haché Bcrypt              |
| `is_admin`              | BOOLEAN NOT NULL     | Si l'utilisateur dispose des privilèges d'Administration   |
| `access_all_servers`    | INTEGER NOT NULL     | `1` quand l'utilisateur voit chaque Serveur Actuel et futur. Les administrateurs restent à `1` |
| `access_group_id`       | TEXT                 | Quand `access_all_servers` est `0`, le groupe unique que cet utilisateur peut voir. Null sans lignes `user_servers` signifie Aucun serveur. La suppression du groupe efface cette valeur et ne restaure pas l'accès à tous les serveurs |
| `must_change_password`  | BOOLEAN              | Si un changement de Mot de passe est requis |
| `created_at`            | DATETIME             | Horodatage de création du compte          |
| `updated_at`       | DATETIME         | Horodatage de Dernière mise à jour                                                       |
| `last_login_at`         | DATETIME             | Horodatage de la Dernière connexion réussie     |
| `last_login_ip`         | TEXT                 | Adresse IP de la dernière connexion            |
| `failed_login_attempts` | INTEGER              | Nombre de tentatives de connexion en Échec      |
| `locked_until`          | DATETIME             | Expiration du verrouillage du compte (si Verrouillé) |

### Table Sessions {/* #sessions-table */}

Stocke les données de session utilisateur pour l'authentification et la sécurité.

#### Champs {/* #fields-4 */}

| Field             | Type              | Description                                                      |
|-------------------|-------------------|------------------------------------------------------------------|
| `id`              | TEXT PRIMARY KEY  | Identifiant de session                                               |
| `user_id`         | TEXT              | Référence à la table Utilisateurs (nullable pour les sessions non authentifiées) |
| `created_at`      | DATETIME          | Horodatage de création de la session                                       |
| `last_accessed`   | DATETIME          | Horodatage du Dernier accès                                            |
| `expires_at`      | DATETIME NOT NULL | Horodatage d'expiration de la session                                     |
| `ip_address`      | TEXT              | Adresse IP d'origine de la session                                     |
| `user_agent`    | TEXT                              | Chaîne de l'Agent utilisateur                                     |
| `csrf_token`      | TEXT              | Jeton CSRF pour la session                                       |
| `csrf_expires_at` | DATETIME          | Expiration du jeton CSRF                                            |

### Table Journal d'audit {/* #audit-log-table */}

Stocke la piste d'audit des Actions utilisateur et des événements Système.

#### Champs {/* #fields-5 */}

| Field           | Type                              | Description                                                       |
|-----------------|-----------------------------------|-------------------------------------------------------------------|
| `id`            | INTEGER PRIMARY KEY AUTOINCREMENT | Identifiant unique de l'entrée du Journal d'audit                                 |
| `timestamp`     | DATETIME                          | Horodatage de l'événement                                                   |
| `user_id`       | TEXT                              | Référence à la table Utilisateurs (nullable)                      |
| `username`      | TEXT                              | Nom d'utilisateur au moment de l'Action                           |
| `action`        | TEXT NOT NULL                     | Action effectuée                                                  |
| `category`      | TEXT NOT NULL                     | Catégorie de l'action (par ex. 'authentication', 'settings', 'backup') |
| `target_type`   | TEXT                              | Type de Cible (par ex. 'server', 'backup', 'user')                |
| `target_id`     | TEXT                              | Identifiant de la Cible                                           |
| `details`       | TEXT                              | Détails supplémentaires (JSON)                                    |
| `ip_address`    | TEXT                              | Adresse IP du demandeur                                           |
| `user_agent`    | TEXT                              | Chaîne de l'Agent utilisateur                                     |
| `status`        | TEXT NOT NULL                     | Statut de l'action ('success', 'failure', 'error')                |
| `error_message` | TEXT                              | Message d'erreur si l'action a subi un Échec                      |

### Table des Clés API {/* #api-keys-table */}

Stocke les clés API hachées pour les API HTTP externes. Le secret en texte clair est affiché une seule fois lors de la création et n'est Jamais stocké.

#### Champs {/* #fields-6 */}

| Field          | Type             | Description                                              |
|----------------|------------------|----------------------------------------------------------|
| `id`           | TEXT PRIMARY KEY | Identifiant unique de clé                                |
| `name`         | TEXT NOT NULL    | Nom d'affichage                                          |
| `key_hash`     | TEXT UNIQUE      | Hachage SHA-256 du secret                                |
| `key_prefix`   | TEXT             | Quatre premiers caractères du secret (pour les empreintes) |
| `key_suffix`   | TEXT             | Dernier quatre caractères du secret (pour les empreintes)  |
| `scope`        | TEXT NOT NULL    | `upload` ou `read`                                       |
| `description`  | TEXT             | Description facultative                                     |
| `enabled`      | INTEGER          | `1` quand la clé est active                               |
| `created_at`   | DATETIME         | Horodatage de création                                       |
| `created_by`   | TEXT             | ID utilisateur de l'administrateur ayant créé la clé         |
| `expires_at`   | DATETIME         | Expiration facultative                                          |
| `last_used_at` | DATETIME         | Dernier succès de lecture                                      |
| `usage_count`  | INTEGER          | Nombre de succès de lecture                                     |
| `group_id`     | TEXT             | Groupe facultatif pour une clé de Lecture ou de Téléverser. Null signifie Tous les serveurs. La suppression du groupe désactive la clé et conserve cette valeur |

Clés de configuration associées dans la table `configurations` : `external_api_require_api_key`, `ip_trusted_proxies`, `admin_ip_allowlist`, `external_api_ip_allowlist`, `upload_limits`.

### Table des livraisons de Résumé quotidien {/* #daily-summary-deliveries-table */}

Registre par Canal pour la livraison par E-mail du Résumé quotidien. Les lignes héritées peuvent inclure un canal `ntfy` des versions précédentes. Chaque occurrence planifiée (ou envoi manuel unique) possède au plus une ligne par canal. Les charges utiles rendues sont stockées avant l'Envoi en cours afin que les tentatives conservent le même instantané. Les lignes de plus de 30 jours sont supprimées.

Si le processus s'arrête après qu'un fournisseur a accepté un message mais avant que le Succès ne soit enregistré, ce canal peut faire l'objet d'une nouvelle tentative (au moins une fois).

#### Champs {/* #fields-7 */}

| Champ              | Type             | Description                                                                 |
|--------------------|------------------|-----------------------------------------------------------------------------|
| `id`               | TEXT PRIMARY KEY | Identifiant de livraison unique                                                  |
| `occurrence_key`   | TEXT NOT NULL    | Clé planifiée `scheduled:UTC:{date}:{HH:mm}` ou `manual:{uuid}`             |
| `channel`          | TEXT NOT NULL    | `email` ou `ntfy`                                                           |
| `trigger`          | TEXT NOT NULL    | `scheduled`, `manual` et `retry`                                           |
| `summary_date`     | TEXT NOT NULL    | Date du calendrier local pour l'instantané                                        |
| `time_zone`        | TEXT NOT NULL    | Fuseau horaire IANA enregistré                                                         |
| `payload_json`     | TEXT             | Objet rendu, HTML, texte et champs NTFY                               |
| `state`            | TEXT NOT NULL    | `pending`, `sending`, `sent` et `failed`                                   |
| `attempt_count`    | INTEGER          | Tentatives de livraison                                                           |
| `next_retry_at`    | DATETIME         | Quand un Canal en échec peut être réclamé à nouveau                                  |
| `lease_expires_at` | DATETIME         | Bail de réclamation ; un bail obsolète peut être récupéré                                 |
| `error`            | TEXT             | Dernière Erreur, le cas échéant                                                          |
| `created_at`       | DATETIME         | Horodatage de création de la ligne                                                      |
| `updated_at`       | DATETIME         | Horodatage de Dernière mise à jour                                                       |
| `sent_at`          | DATETIME         | Horodatage de Succès                                                           |
| `report_kind`      | TEXT NOT NULL    | `full` pour le résumé administrateur, `group` pour un Résumé de groupe          |
| `group_report_id`  | TEXT             | Rapport de groupe ayant généré une ligne de groupe                                     |
| `group_id`         | TEXT             | ID de groupe capturé lors de la création de la ligne de groupe                           |
| `group_name`       | TEXT             | Nom du groupe capturé lors de la création de la ligne de groupe                         |
| `scope_json`       | TEXT             | ID de Serveur inclus dans un instantané de groupe                                    |
| `audience_fingerprint` | TEXT         | Hachage de ces ID de serveur et Destinataires. Une nouvelle tentative s'arrête lorsqu'il ne correspond plus |
| `retry_blocked`    | INTEGER NOT NULL | `1` quand une nouvelle tentative de groupe En attente ne doit pas être envoyée                            |

Un index unique sur `(occurrence_key, channel)` empêche les envois en double de la même occurrence sur le même Canal. Les clés d'occurrence de groupe ajoutent `:group:{reportId}`, afin qu'un rapport de groupe ne remplace pas la ligne de résumé complet pour la même minute.

`server_groups` stocke l'ID de groupe, le nom unique et `notification_recipients_json` pour la Sauvegarde et l'E-mail en retard. Cette liste est distincte des Destinataires du Résumé quotidien. `daily_summary_group_reports` stocke un rapport par groupe (`recipients_json`, indicateur Activé et le dernier résultat). `daily_summary_delivery_recipients` stocke chaque résultat de destinataire pour une livraison de groupe. La suppression d'un groupe efface les références au serveur et à l'Utilisateur, désactive les Clés API de Lecture et de Téléverser qui stockaient l'ID de groupe, et supprime la ligne de rapport. Les lignes de livraison sont conservées.

## Gestion de session {/* #session-management */}

### Stockage de session basé sur la base de données {/* #database-backed-session-storage */}

Les sessions sont stockées dans la base de données avec une solution de repli en mémoire :
- **Stockage principal** : table de sessions basée sur la base de données
- **Solution de repli** : stockage en mémoire (support hérité ou cas d'Erreur)
- **ID de session** : chaîne aléatoire sécurisée cryptographiquement
- **Expiration** : 90 jours à compter de la création de la session ; la connexion démarre une nouvelle session. Le démarrage en production et la Database Restore effacent les sessions existantes.
- **Protection CSRF** : Protection contre la falsification de requête intersite
- **Nettoyage automatique** : Les sessions Expired sont automatiquement supprimées

### Points de terminaison de l'API de session {/* #session-api-endpoints */}

- `POST /api/session` : créer une nouvelle session
- `GET /api/session` : valider une session existante
- `DELETE /api/session` : détruire une session
- `GET /api/csrf` : obtenir un jeton CSRF

## Index {/* #indexes */}

La base de données inclut plusieurs index pour une performance de requête optimale :

- **Clés primaires** : toutes les tables possèdent des index de clé primaire
- **Clés étrangères** : références de Serveur dans la table des sauvegardes, références d'Utilisateur dans les sessions et le Journal d'audit
- **Optimisation des requêtes** : index sur les champs fréquemment interrogés
- **Index de date** : index sur les champs de date pour les requêtes basées sur le temps
- **Index d'utilisateur** : index de Nom d'utilisateur pour des recherches rapides d'utilisateurs
- **Index de session** : index d'expiration et d'user_id pour la gestion des sessions
- **Index d'audit** : index d'Horodatage, d'user_id, d'Action, de Catégorie et de statut pour les requêtes d'audit
- **Index de clés API** : hachage unique, plus recherches sur Activé/Portée pour l'authentification

## Relations {/* #relationships */}

- **Serveurs → Sauvegarde** : relation un-à-plusieurs
- **Utilisateurs → Sessions** : relation un-à-plusieurs (les sessions peuvent exister sans utilisateurs)
- **Utilisateurs → Journal d'audit** : relation un-à-plusieurs (les entrées d'audit peuvent exister sans utilisateurs)
- **Utilisateurs → Clés API** : relation un-à-plusieurs via `created_by` (les clés subsistent après la suppression de l'utilisateur)
- **Sauvegarde → Messages** : tableaux JSON intégrés
- **Configurations** : stockage clé-valeur

## Types de données {/* #data-types */}

- **TEXT** : données de chaîne, tableaux JSON
- **INTEGER** : données numériques, nombres de fichiers, tailles
- **REAL** : nombres à virgule flottante, durées
- **DATETIME** : données d'Horodatage
- **BOOLEAN** : valeurs vrai/faux

## Valeurs de statut de sauvegarde {/* #backup-status-values */}

- **Succès** : Sauvegarde terminée avec succès
- **Avertissement** : Sauvegarde terminée avec des Avertissements
- **Erreur** : Sauvegarde terminée avec des Erreurs
- **Fatal** : Échec fatal de la sauvegarde

## Requêtes courantes {/* #common-queries */}

### Obtenir la dernière sauvegarde pour un Serveur {/* #get-latest-backup-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC 
LIMIT 1;
```

### Obtenir Toutes les sauvegardes pour un Serveur {/* #get-all-backups-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC;
```

### Obtenir le résumé du Serveur {/* #get-server-summary */}

```sql
SELECT 
  s.name,
  s.alias,
  COUNT(b.id) as backup_count,
  MAX(b.date) as last_backup,
  b.status as last_status
FROM servers s
LEFT JOIN backups b ON s.id = b.server_id
GROUP BY s.id;
```

### Obtenir le résumé global {/* #get-overall-summary */}

```sql
SELECT 
  COUNT(DISTINCT s.id) as total_servers,
  COUNT(b.id) as total_backups_runs,
  COUNT(DISTINCT s.id || ':' || b.backup_name) as total_backups,
  COALESCE(SUM(b.uploaded_size), 0) as total_uploaded_size,
  (
    SELECT COALESCE(SUM(b2.known_file_size), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_storage_used,
  (
    SELECT COALESCE(SUM(b2.size_of_examined_files), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_backuped_size
FROM servers s
LEFT JOIN backups b ON b.server_id = s.id;
```

### Nettoyage de la base de données {/* #database-cleanup */}

```sql
-- Delete old backups (older than 30 days)
DELETE FROM backups 
WHERE date < datetime('now', '-30 days');

-- Delete servers with no backups
DELETE FROM servers 
WHERE id NOT IN (SELECT DISTINCT server_id FROM backups);
```

## Mappage JSON vers base de données {/* #json-to-database-mapping */}

### Mappage du corps de la requête API vers les colonnes de la base de données {/* #api-request-body-to-database-columns-mapping */}

Quand duplicati envoie des données de sauvegarde via HTTP POST, la structure JSON est mappée aux colonnes de la base de données :

```json
{
  "Data": {
    "ExaminedFiles": 15399,           // → examined_files
    "OpenedFiles": 1861,              // → opened_files
    "AddedFiles": 1861,               // → added_files
    "SizeOfExaminedFiles": 11086692615, // → size_of_examined_files
    "SizeOfOpenedFiles": 13450481,    // → size_of_opened_files
    "SizeOfAddedFiles": 13450481,     // → size_of_added_files
    "SizeOfModifiedFiles": 0,         // → size_of_modified_files
    "ParsedResult": "Success",        // → status
    "BeginTime": "2025-04-21T23:45:46.9712217Z", // → begin_time and date
    "Duration": "00:00:51.3856057",   // → duration_seconds (calculated)
    "WarningsActualLength": 0,        // → warnings_actual_length
    "ErrorsActualLength": 0           // → errors_actual_length
  },
  "Extra": {
    "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", // → server_id
    "machine-name": "WSJ-SER5",       // → server name
    "backup-name": "WSJ-SER5 Local files", // → backup_name
    "backup-id": "DB-2"               // → backup_id
  }
}
```

**Note** : Le champ `size` dans la table des sauvegardes stocke `SizeOfExaminedFiles` et `uploaded_size` stocke la taille réelle téléversée/transférée de l'opération de sauvegarde.
