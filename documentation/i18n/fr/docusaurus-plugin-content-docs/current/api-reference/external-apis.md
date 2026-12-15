# API externes {/* #external-apis */}

Ces points de terminaison sont conçus pour être utilisés par d'autres applications et intégrations, par exemple [Homepage](../user-guide/homepage-integration.md). Ils sont exemptés de CSRF et n'utilisent pas de cookies de session.

L'authentification est facultative et désactivée par défaut. Bien que les clés soient facultatives, les clients peuvent omettre la clé ou en envoyer une : une clé valide avec une Portée correspondante est acceptée et enregistrée ; une clé incorrecte est ignorée et la requête se poursuit. Une clé de Lecture valide limitée à un Groupe de serveurs reste limitée à ce groupe même lorsque les clés sont facultatives. Les requêtes sans clé peuvent toujours lire tous les serveurs tant que **Require API keys** n'est pas activé. Lorsqu'il est activé dans [Clés API](../user-guide/settings/api-keys-settings.md), envoyez la clé sous la forme `?api_key=`, `X-Api-Key` ou `Authorization: Bearer`. Les clés de Téléverser fonctionnent uniquement sur `POST /api/upload`. Les clés de Lecture fonctionnent uniquement sur `/api/summary` et `/api/lastbackup*`. Une nouvelle clé de Téléverser ou de Lecture peut être limitée à Un groupe, et cette limite reste en place même lorsque les clés sont facultatives. Une clé de Lecture avec une Portée de groupe compte et renvoie uniquement les serveurs de ce groupe. Une clé de Téléverser avec une Portée de groupe accepte uniquement les serveurs de ce groupe, et un serveur qu'elle signale pour la première fois est créé dans ce groupe. Un serveur en dehors du groupe utilise la même réponse « non trouvé » qu'un serveur manquant. Les clés dans la chaîne de requête apparaissent dans les journaux d'accès du proxy inverse.

Une [Liste blanche IP](../user-guide/settings/ip-allowlist-settings.md) peut également restreindre ces routes. `/api/health` et `/api/ping` restent publics tant que les deux listes sont désactivées ; lorsque l'une ou l'autre liste est activée, ils acceptent le loopback et les CIDR de la liste d'Administration ou externe, et les clients non-loopback sont limités en débit.

## Obtenir le résumé global - `/api/summary` {/* #get-overall-summary---apisummary */}
- **Endpoint**: `/api/summary`
- **Méthode**: GET
- **Description**: Récupère un résumé des opérations de Sauvegarde. Une clé de Lecture sans restriction, ou une requête sans clé lorsque les clés sont facultatives, inclut tous les serveurs. Une clé de Lecture avec une Portée de groupe inclut uniquement les serveurs de ce groupe. Les totaux sont calculés après ce filtre.
- **Réponse** :

  ```json
  {
    "totalServers": 3,
    "totalBackupsRuns": 9,
    "totalBackups": 9,
    "totalUploadedSize": 2397229507,
    "totalStorageUsed": 43346796938,
    "totalBackupSize": 126089687807,
    "overdueBackupsCount": 2,
    "secondsSinceLastBackup": 7200
  }
  ```

- **Réponses d'erreur**:
  - `401`: Clé API manquante ou invalide alors que les clés sont requises
  - `403`: La Portée de la clé n'est pas `read`, ou l'IP du client n'est pas sur la liste blanche externe
  - `429`: Limite de débit de l'API de Lecture dépassée
  - `500`: Erreur interne du serveur lors de la récupération des données de résumé
- **Notes**:
  - Dans la Version 0.5.x, le champ `totalBackupedSize` a été remplacé par `totalBackupSize`
  - Dans la Version 0.7.x, le champ `totalMachines` a été remplacé par `totalServers`
  - Le champ `overdueBackupsCount` affiche le Nombre de sauvegardes actuellement en retard
  - Le champ `secondsSinceLastBackup` affiche l'Heure en secondes depuis la Dernière sauvegarde sur tous les serveurs
  - Renvoie une réponse de secours avec des zéros si la récupération des données échoue
  - **Note**: Pour une utilisation sur le tableau de bord interne, envisagez d'utiliser `/api/dashboard` qui inclut ces données ainsi que des informations supplémentaires

## Obtenir la dernière sauvegarde - `/api/lastbackup/:serverId` {/* #get-latest-backup---apilastbackupserverid */}
- **Endpoint**: `/api/lastbackup/:serverId`
- **Méthode**: GET
- **Description**: Récupère les Informations de sauvegarde les plus récentes pour un Serveur spécifique. Une clé de Lecture avec une Portée de groupe reçoit la même réponse « non trouvé » pour un serveur en dehors de son groupe que pour un serveur qui n'existe pas.
- **Paramètres**:
  - `serverId`: l'identifiant du serveur (ID ou nom)

:::note
L'identifiant du serveur doit être encodé en URL.
:::

- **Réponse** :

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Backup Name",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backup": {
      "id": "backup-id",
      "server_id": "unique-server-id",
      "name": "Backup Name",
      "date": "2024-03-20T10:00:00Z",
      "status": "Success",
      "warnings": 0,
      "errors": 0,
      "messages": 150,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "uploadedSize": 331318892,
      "duration": "00:38:31",
      "duration_seconds": 2311.6018052,
      "durationInMinutes": 38.52669675333333,
      "knownFileSize": 27203688543,
      "backup_list_count": 10,
      "messages_array": ["message1", "message2"],
      "warnings_array": ["warning1"],
      "errors_array": [],
      "available_backups": ["v1", "v2", "v3"]
    },
    "status": 200
  }
  ```

- **Réponses d'erreur**:
  - `401`: Clé API manquante ou invalide alors que les clés sont requises
  - `403`: La Portée de la clé n'est pas `read`, ou l'IP du client n'est pas sur la liste blanche externe
  - `404`: Serveur non trouvé
  - `429`: Limite de débit de l'API de Lecture dépassée
  - `500`: Erreur interne du serveur
- **Notes**:
  - Dans la Version 0.7.x, la clé de l'objet de réponse a changé de `machine` à `server`
  - L'identifiant du serveur peut être soit un ID, soit un nom
  - Renvoie null pour latest_backup si aucune sauvegarde n'existe
  - Inclut des en-têtes de contrôle de cache pour empêcher la mise en cache

## Obtenir les dernières sauvegardes - `/api/lastbackups/:serverId` {/* #get-latest-backups---apilastbackupsserverid */}
- **Endpoint**: `/api/lastbackups/:serverId`
- **Méthode**: GET
- **Description**: Récupère les Informations de sauvegarde les plus récentes pour toutes les sauvegardes configurées (par exemple, 'Fichiers', 'Bases de données') sur un Serveur spécifique. Une clé de Lecture avec une Portée de groupe reçoit la même réponse « non trouvé » pour un serveur en dehors de son groupe que pour un serveur qui n'existe pas.
- **Paramètres**:
  - `serverId`: l'identifiant du serveur (ID ou nom)

:::note
L'identifiant du serveur doit être encodé en URL.
:::

- **Réponse** :

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Default Backup",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backups": [
      {
        "id": "backup1",
        "server_id": "unique-server-id",
        "name": "Files",
        "date": "2024-03-20T10:00:00Z",
        "status": "Success",
        "warnings": 0,
        "errors": 0,
        "messages": 150,
        "fileCount": 249426,
        "fileSize": 113395849938,
        "uploadedSize": 331318892,
        "duration": "00:38:31",
        "duration_seconds": 2311.6018052,
        "durationInMinutes": 38.52669675333333,
        "knownFileSize": 27203688543,
        "backup_list_count": 10,
        "messages_array": "[\"message1\", \"message2\"]",
        "warnings_array": "[\"warning1\"]",
        "errors_array": "[]",
        "available_backups": ["v1", "v2", "v3"]
      },
      {
        "id": "backup2",
        "server_id": "unique-server-id",
        "name": "Databases",
        "date": "2024-03-20T11:00:00Z",
        "status": "Success",
        "warnings": 1,
        "errors": 0,
        "messages": 75,
        "fileCount": 125000,
        "fileSize": 56789012345,
        "uploadedSize": 123456789,
        "duration": "00:25:15",
        "duration_seconds": 1515.1234567,
        "durationInMinutes": 25.25205761166667,
        "knownFileSize": 12345678901,
        "backup_list_count": 5,
        "messages_array": ["message1"],
        "warnings_array": ["warning1"],
        "errors_array": [],
        "available_backups": ["v1", "v2"]
      }
    ],
    "backup_jobs_count": 2,
    "backup_names": ["Files", "Databases"],
    "status": 200
  }
  ```

- **Réponses d'erreur** :
  - `401` : Clé API manquante ou invalide alors que des clés sont requises
  - `403` : La Portée de la clé n'est pas `read`, ou l'adresse IP du client n'est pas sur la liste d'autorisation externe
  - `404` : Serveur introuvable
  - `429` : Limite de débit de l'API de Lecture dépassée
  - `500` : Erreur interne du serveur
- **Notes** :
  - Dans la Version 0.7.x, la clé de l'objet de réponse a changé de `machine` à `server`, et le champ `backup_types_count` a été renommé en `backup_jobs_count`
  - L'identifiant du Serveur peut être soit un ID, soit un nom
  - Renvoie la dernière Sauvegarde pour chaque tâche de sauvegarde (backup_name) que possède le serveur
  - Contrairement à `/api/lastbackup/:serverId` qui renvoie uniquement la sauvegarde la plus récente du serveur (indépendamment de la tâche de sauvegarde)
  - Inclut des en-têtes de contrôle de cache pour empêcher la mise en cache

## Téléverser les données de Sauvegarde - `/api/upload` {/* #upload-backup-data---apiupload */}
- **Point de terminaison** : `/api/upload`
- **Méthode** : POST
- **Description** : Téléverse les données d'opération de sauvegarde pour un serveur. Prend en charge la détection des exécutions de sauvegarde en double et envoie des Notifications.
- **Corps de la requête** : JSON envoyé par duplicati avec les options suivantes :

  ```bash
  --send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
  --send-http-log-level=Information
  --send-http-max-log-lines=500
  --allow-paths-in-log-messages=true
```

Sur une version de duplicati antérieure à 2.0.9.106, utilisez `--send-http-url` avec `--send-http-result-output-format=Json`. Voir [Configuration du serveur duplicati](../installation/duplicati-server-configuration.md).

- **Réponse** :

  ```json
  {
    "success": true
  }
  ```

- **Réponses d'erreur** :
  - `400` : Champs requis manquants dans les sections Extra ou Data, ou MainOperation invalide
  - `401` : Clé API manquante ou invalide alors que des clés sont requises
  - `403` : La Portée de la clé n'est pas `upload`, ou l'adresse IP du client n'est pas sur la liste d'autorisation externe
  - `404` : La clé de téléversement est limitée à un groupe, et ce serveur appartient à un groupe différent
  - `409` : Données de sauvegarde en double (ignorées)
  - `413` : Le corps de la requête dépasse la limite de Taille de téléversement configurée (Par défaut 5 Mo)
  - `429` : Limite de débit de téléversement ou d'Échec d'authentification dépassée (`Retry-After` est défini)
  - `500` : Erreur du serveur lors du traitement des données de sauvegarde
- **Notes** :
  - Traite uniquement les opérations de sauvegarde (MainOperation doit être "Backup")
  - Valide les champs requis dans la section Extra : machine-id, machine-name, backup-name, backup-id
  - Valide les champs requis dans la section Data : ParsedResult, BeginTime, Durée
  - Détecte automatiquement les exécutions de sauvegarde en double et renvoie un statut 409
  - Envoie des Notifications après l'insertion réussie de la sauvegarde (si configuré)
  - Journalise les données de la requête dans un fichier du répertoire `data` à la racine du projet en mode développement pour le débogage
  - Utilise une transaction pour la cohérence des données
