# Administration {/* #administration */}

## Collecter les sauvegardes - `/api/backups/collect` {/* #collect-backups---apibackupscollect */}
- **Endpoint** : `/api/backups/collect`
- **Method** : POST
- **Description** : Collecte les données de sauvegarde directement depuis un serveur duplicati via son API. Cet endpoint détecte automatiquement le meilleur protocole de connexion (HTTPS avec validation SSL, HTTPS avec certificats auto-signés, ou HTTP en secours) et se connecte au serveur duplicati pour récupérer les Informations de sauvegarde et les traiter dans la base de données locale.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "downloadJson": false
  }
  ```

- **Réponse** :

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "serverAlias": "My Server",
    "stats": {
      "processed": 5,
      "skipped": 2,
      "errors": 0
    },
    "backupSettings": {
      "added": 2,
      "total": 7
    }
  }
  ```

- **Error Responses**:
  - `400`: Paramètres de requête invalides ou Échec de la connexion
  - `500`: Erreur serveur lors de la collecte des sauvegardes
- **Notes**: 
  - Le point de terminaison détecte automatiquement le protocole de connexion optimal (HTTPS → HTTPS avec auto-signé → HTTP)
  - Les tentatives de détection de protocole sont effectuées par ordre de préférence de sécurité
  - Les délais d'expiration de connexion sont configurables via des variables d'environnement
  - Journalise les données collectées en mode développement pour le débogage
  - Garantit que les Paramètres de sauvegarde sont complets pour Tous les serveurs et Toutes les sauvegardes
  - Utilise le Port Par défaut 8200 si non spécifié
  - Le protocole détecté et l'URL du serveur sont automatiquement stockés dans la base de données
  - `serverAlias` est récupéré depuis la base de données et peut être vide si aucun Alias n'est défini
  - L'interface doit utiliser `serverAlias || serverName` à des fins d'affichage
  - Prend en charge à la fois le Téléchargement JSON et les méthodes de collecte API directes

## Cleanup Backups - `/api/backups/cleanup` {/* #cleanup-backups---apibackupscleanup */}
- **Endpoint**: `/api/backups/cleanup`
- **Method**: POST
- **Description**: Supprime les anciennes données de sauvegarde en fonction de la période de rétention. Ce point de terminaison aide à gérer la Taille de la base de données en supprimant les enregistrements de sauvegarde obsolètes tout en préservant les données récentes et importantes.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "retentionPeriod": "6 months"
  }
  ```

- **Retention Periods**: `"6 months"`, `"1 year"`, `"2 years"`, `"Delete all data"`
- **Response**:

  ```json
  {
    "message": "Successfully deleted 15 old backups",
    "status": 200
  }
  ```

Pour l'option "Supprimer toutes les données" :

  ```json
  {
    "message": "Successfully deleted all 15 backups and 3 servers, and cleared configuration settings",
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: Non autorisé - Session ou jeton CSRF invalide
  - `400`: Période de rétention spécifiée invalide
  - `500`: Erreur serveur lors de l'opération de nettoyage avec des Erreurs : détaillées
- **Notes**: 
  - L'opération de nettoyage est irréversible
  - Les données de sauvegarde sont définitivement supprimées de la base de données
  - Les enregistrements de machine sont préservés même si Toutes les sauvegardes sont supprimées
  - Quand "Supprimer toutes les données" est sélectionné, toutes les machines et sauvegardes sont supprimées et la configuration est effacée
  - Le rapport d'Erreur : amélioré inclut des Détails et une trace de pile en mode développement
  - Prend en charge à la fois la rétention basée sur le Temps et la suppression complète des données

## Supprimer la tâche de sauvegarde - `/api/backups/delete-job` {/* #delete-backup-job---apibackupsdelete-job */}
- **Endpoint** : `/api/backups/delete-job`
- **Method** : DELETE
- **Description** : Supprime tout enregistrement de sauvegarde pour une combinaison serveur-sauvegarde spécifique. Cet endpoint est uniquement disponible en mode développement.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "serverId": "server-id",
    "backupName": "Backup Name"
  }
  ```

- **Réponse** :

  ```json
  {
    "message": "Successfully deleted 5 backup record(s) for \"Files\" from server \"My Server\"",
    "status": 200,
    "deletedCount": 5,
    "serverName": "My Server",
    "backupName": "Files"
  }
  ```

- **Error Responses**:
  - `401`: Non autorisé - Session ou jeton CSRF invalide
  - `403`: La suppression de la tâche de sauvegarde n'est disponible qu'en mode développement
  - `400`: L'ID du serveur et le Nom de la sauvegarde sont requis
  - `404`: Aucune sauvegarde trouvée à supprimer
  - `500`: Erreur serveur lors de la suppression avec des Erreurs : détaillées
- **Notes**: 
  - Cette opération n'est disponible qu'en mode développement
  - Cette opération est irréversible
  - Tous les enregistrements de sauvegarde pour la combinaison Serveur-Sauvegarde spécifiée seront définitivement supprimés
  - Renvoie le nombre de sauvegardes supprimées et les Informations de sauvegarde du serveur
  - Utilise l'Alias du serveur pour l'affichage si disponible, sinon revient au Nom du serveur

## Sync Backup Schedules - `/api/backups/sync-schedule` {/* #sync-backup-schedules---apibackupssync-schedule */}
- **Endpoint**: `/api/backups/sync-schedule`
- **Method**: POST
- **Description**: Synchronise les informations de planification de sauvegarde depuis un serveur duplicati. Ce point de terminaison se connecte au serveur, récupère les informations de planification pour Toutes les sauvegardes, et met à jour les Paramètres de sauvegarde locaux avec les Détails de la planification, y compris les intervalles de répétition, les jours de la semaine autorisés et les Heure de planification.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "serverId": "optional-server-id"
  }
  ```

Ou avec uniquement l'ID du serveur (utilise le Mot de passe stocké) :

  ```json
  {
    "serverId": "server-id"
  }
  ```

Ou avec l'ID du serveur et les identifiants mis à jour :

  ```json
  {
    "serverId": "server-id",
    "hostname": "new-hostname.local",
    "port": 8200,
    "password": "new-password"
  }
  ```

- **Réponse** :

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 5,
      "errors": 0
    }
  }
  ```

Avec des Erreurs :

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 3,
      "errors": 2
    },
    "errors": [
      "Backup Name 1: Error message",
      "Backup Name 2: Error message"
    ]
  }
  ```

- **Réponses d'erreur** :
  - `400` : Paramètres de requête invalides, nom d'hôte/mot de passe manquant lorsque serverId n'est pas fourni, ou Échec de la connexion
  - `404` : Serveur introuvable (lorsque serverId est fourni) ou aucun mot de passe stocké pour le serveur
  - `500` : Erreur serveur lors de la synchronisation du planning
- **Notes** : 
  - Le point de terminaison détecte automatiquement le protocole de connexion optimal (HTTPS → HTTPS avec auto-signé → HTTP)
  - Peut être appelé avec uniquement serverId pour utiliser les identifiants de serveur stockés
  - Peut être appelé avec serverId et de nouveaux identifiants pour mettre à jour les détails de connexion au serveur
  - Peut être appelé avec nom d'hôte/port/mot de passe sans serverId pour les nouveaux serveurs
  - Met à jour les paramètres de Sauvegarde avec les informations de planning incluant :
    - `expectedInterval` : L'intervalle de répétition (par ex., "Quotidien", "Hebdomadaire", "Mensuel")
    - `allowedWeekDays` : Tableau des jours de la semaine autorisés (0=Dimanche, 1=Lundi, etc.)
    - `time` : L'Heure planifiée pour la Sauvegarde
  - Traite Toutes les sauvegardes trouvées sur le serveur
  - Renvoie des Statistiques sur les sauvegardes traitées et toutes les Erreurs rencontrées
  - Enregistre les événements d'audit pour les opérations de synchronisation réussies et en Échec
  - Utilise le port Par défaut 8200 s'il n'est pas spécifié

## Configurer le serveur - `/api/servers/setup` {/* #set-up-server---apiserverssetup */}
- **Endpoint** : `/api/servers/setup`
- **Méthode** : POST
- **Description** : Se connecte à un serveur duplicati, applique les paramètres de rapport HTTP dont duplistatus a besoin, et enregistre ou met à jour le serveur dans la base de données locale.
- **Authentification** : Nécessite une session administrateur et un jeton CSRF
- **Corps de la requête** :

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "duplistatusUrl": "http://duplistatus.local:9666/api/upload",
    "maxLogLines": 500
  }
  ```

Pour mettre à jour un serveur existant, envoyez `serverId` et omettez `password` pour réutiliser le Mot de passe duplicati stocké.
- **Réponse** :

  ```json
  {
    "success": true,
    "serverId": "duplicati-machine-id",
    "serverName": "Server Name",
    "serverAlias": "",
    "serverUrl": "http://duplicati-server.local:8200",
    "requireApiKey": false,
    "appliedSettings": {
      "--send-http-json-urls": "http://duplistatus.local:9666/api/upload",
      "--send-http-log-level": "Information",
      "--send-http-max-log-lines": "500",
      "--allow-paths-in-log-messages": "true"
    }
  }
  ```

- **Réponses d'erreur** :
  - `400` : Paramètres de requête non valides ou Mot de passe manquant
  - `401` : Authentification requise ou Échec de la connexion à duplicati
  - `403` : Accès administrateur requis
  - `404` : Serveur introuvable
  - `500` : Échec de la connexion, de la mise à jour des paramètres ou de la vérification
- **Notes** :
  - duplicati 2.0.9.106 et versions ultérieures reçoivent `--send-http-json-urls`. Les versions antérieures reçoivent `--send-http-url` et `--send-http-result-output-format=Json`.
  - `--send-http-log-level=Information` est toujours appliqué. `--allow-paths-in-log-messages=true` est appliqué sur duplicati 2.4.1.0 et versions ultérieures.
  - Les Clés API dans la chaîne de requête de l'URL du duplistatus sont masquées dans les journaux d'audit.
  - L'interface utilisateur peut Collecter les journaux de sauvegarde après la configuration avec `/api/backups/collect`.

## Tester la connexion au serveur - `/api/servers/test-connection` {/* #test-server-connection---apiserverstest-connection */}
- **Point de terminaison** : `/api/servers/test-connection`
- **Méthode** : POST
- **Description** : Teste la connexion à un serveur duplicati pour vérifier qu'il est accessible.
- **Corps de la requête** :

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Réponse** :

  ```json
  {
    "success": true,
    "message": "Connection successful"
  }
  ```

- **Réponses d'erreur** :
  - `400` : Format d'URL invalide ou URL de serveur manquante
  - `500` : Erreur serveur lors du test de connexion
- **Notes** : 
  - Le point de terminaison valide le format de l'URL et teste la connectivité
  - Renvoie un succès si le serveur répond avec un statut 401 (attendu pour le point de terminaison de connexion sans identifiants)
  - Teste la connexion au point de terminaison de connexion du serveur duplicati
  - Prend en charge les protocoles HTTP et HTTPS
  - Utilise la configuration de délai d'attente pour le test de connexion

## Obtenir l'URL du serveur - `/api/servers/:serverId/server-url` {/* #get-server-url---apiserversserveridserver-url */}
- **Point de terminaison** : `/api/servers/:serverId/server-url`
- **Méthode** : GET
- **Description** : Récupère l'URL du serveur pour un serveur spécifique.
- **Paramètres** :
  - `serverId` : l'identifiant du serveur

- **Réponse** :

  ```json
  {
    "serverId": "server-id",
    "server_url": "http://localhost:8200"
  }
  ```

- **Réponses d'erreur** :
  - `404` : Serveur introuvable
  - `500` : Erreur serveur
- **Notes** :
  - Renvoie l'URL du serveur pour un serveur spécifique
  - Utilisé pour la gestion de la connexion au serveur
  - Renvoie une chaîne vide si aucune URL de serveur n'est définie

## Mettre à jour l'URL du serveur - `/api/servers/:serverId/server-url` {/* #update-server-url---apiserversserveridserver-url */}
- **Point de terminaison** : `/api/servers/:serverId/server-url`
- **Méthode** : PATCH
- **Description** : Met à jour l'URL du serveur pour un serveur spécifique.
- **Authentification** : Nécessite une session valide et un jeton CSRF
- **Paramètres** :
  - `serverId` : l'identifiant du serveur
- **Corps de la requête** :

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Réponse** :

  ```json
  {
    "message": "Server URL updated successfully",
    "serverId": "server-id",
    "serverName": "Server Name",
    "server_url": "http://localhost:8200"
  }
  ```

- **Réponses d'erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `400` : Format d'URL invalide
  - `404` : Serveur introuvable
  - `500` : Erreur serveur lors de la mise à jour
- **Notes** : 
  - Le point de terminaison valide le format de l'URL avant la mise à jour
  - Les URL de serveur vides ou nulles sont autorisées
  - Prend en charge les protocoles HTTP et HTTPS
  - Renvoie les informations du serveur mises à jour

## Obtenir le mot de passe du serveur - `/api/servers/:serverId/password` {/* #get-server-password---apiserversserveridpassword */}
- **Point de terminaison** : `/api/servers/:serverId/password`
- **Méthode** : GET
- **Description** : Récupère un jeton CSRF pour les opérations de Mot de passe du serveur.
- **Authentification** : Nécessite une session valide
- **Paramètres** :
  - `serverId` : l'identifiant du serveur
- **Réponse** :

  ```json
  {
    "csrfToken": "csrf-token-string",
    "serverId": "server-id"
  }
  ```

- **Réponses d'erreur** :
  - `401` : Session invalide ou Expiré
  - `500` : Échec de la génération du jeton CSRF
- **Notes** :
  - Renvoie un jeton CSRF pour une utilisation avec les opérations de mise à jour de mot de passe
  - La session doit être valide pour générer le jeton

## Mettre à jour le mot de passe du serveur - `/api/servers/:serverId/password` {/* #update-server-password---apiserversserveridpassword */}
- **Point de terminaison** : `/api/servers/:serverId/password`
- **Méthode** : PATCH
- **Description** : Met à jour le Mot de passe pour un serveur spécifique.
- **Authentification** : Nécessite une session valide et un jeton CSRF
- **Paramètres** :
  - `serverId` : l'identifiant du serveur
- **Corps de la requête** :

  ```json
  {
    "password": "new-password"
  }
  ```

- **Réponse** :

  ```json
  {
    "message": "Password updated successfully",
    "serverId": "server-id"
  }
  ```

- **Réponses d'erreur** :
  - `400` : Le mot de passe doit être une chaîne de caractères
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Impossible de mettre à jour le mot de passe
- **Notes** :
  - Le Mot de passe peut être une chaîne vide pour Effacer le mot de passe
  - Le Mot de passe est stocké de manière sécurisée en utilisant le Système de gestion des secrets

## Gestion des utilisateurs {/* #user-management */}

### Groupes de serveurs - `/api/server-groups` {/* #server-groups---apiserver-groups */}
- **Endpoint** : `/api/server-groups`
- **Méthode** : GET, POST
- **Description** : GET renvoie les groupes visibles par l'utilisateur connecté, incluant le nombre de membres. POST crée un groupe. Le nom doit comporter entre 1 et 80 caractères et être unique, indépendamment de la casse. Un serveur appartient à Un groupe ou à aucun.
- **Authentication** : La liste des groupes visibles nécessite une session authentifiée. POST et les routes d'administration associées nécessitent un administrateur ; seules les requêtes modifiant l'état nécessitent un jeton CSRF.
- **Routes associées** :
  - `GET`, `PATCH` et `DELETE` `/api/server-groups/:id` lisent l'impact de la suppression, renomment ou suppriment. La suppression dissocie les Serveurs, efface l'accès au groupe de l'Utilisateur sans restaurer l'accès à tout le serveur, et retire le Résumé quotidien de ce groupe. Les Serveurs, les Sauvegarde et l'historique de livraison demeurent
  - `GET /api/server-groups/roster` renvoie chaque groupe avec ses Destinataires des e-mails de sauvegarde et chaque Serveur, y compris les serveurs Non groupé. Nécessite une session administrateur
  - `GET /api/server-groups/:id/recipients` lit les Adresses e-mail de sauvegarde du groupe. `PUT` les remplace en utilisant une chaîne `recipients`. Les adresses sont séparées par des virgules, des points-virgules ou des retours à la ligne ; une chaîne vide efface la liste. Ces Destinataires sont ajoutés aux e-mails de Sauvegarde et en retard éligibles et sont distincts du Résumé quotidien
  - `POST /api/server-groups/moves/preview` avec `{ "serverIds", "groupId" }` prévisualise un déplacement en masse. `groupId` peut être nul pour Non groupé. Les Serveurs déjà dans la Cible sont omis. La réponse inclut un `revision` de l'appartenance Actuel
  - `POST /api/server-groups/moves` avec `{ "serverIds", "groupId", "revision" }` valide cet Aperçu en une seule transaction. Un `revision` obsolète renvoie `409` et n'écrit rien
  - `POST /api/server-groups/impact` avec `{ "serverId", "groupId" }` prévisualise qui obtient ou perd l'Accès serveur
  - `PATCH /api/servers/:serverId/group` avec `{ "groupId" }` (ou `null` pour non groupé) déplace un Serveur. Ceci est distinct de la mise à jour des métadonnées du serveur, qui efface toujours les champs URL, Alias et Note omis
  - La suppression d'un groupe désactive également les Clés API de Lecture et de Téléverser qui lui sont associées. Leur identifiant de groupe stocké est conservé, ils ne peuvent donc pas être réactivés en tant que clés sans restriction
  - La fusion de serveurs échoue lorsque la Cible et les sources appartiennent à plus d'un groupe nommé

### Liste des utilisateurs - `/api/users` {/* #list-users---apiusers */}
- **Endpoint** : `/api/users`
- **Méthode** : GET
- **Description** : Liste tous les utilisateurs avec pagination et filtrage de recherche (facultatif). Renvoie les informations de l'utilisateur, y compris l'historique de connexion et le statut du compte.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Paramètres de requête** :
  - `page` (facultatif) : Numéro de Page (Par défaut : 1)
  - `limit` (facultatif) : Nombre d'éléments par page (Par défaut : 50)
  - `search` (facultatif) : Terme de recherche pour Filtrer par nom d'utilisateur
- **Réponse** :

  ```json
  {
    "users": [
      {
        "id": "user-id",
        "username": "admin",
        "isAdmin": true,
        "accessAllServers": true,
        "accessMode": "all",
        "accessGroupId": null,
        "serverIds": [],
        "mustChangePassword": false,
        "createdAt": "2024-01-01T00:00:00Z",
        "lastLoginAt": "2024-01-15T10:30:00Z",
        "lastLoginIp": "192.168.1.100",
        "failedLoginAttempts": 0,
        "lockedUntil": null,
        "isLocked": false
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 5,
      "totalPages": 1
    }
  }
  ```

- **Réponses d'Erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Interdit - Privilèges d'Administration requis
  - `500` : Erreur interne du serveur
- **Notes** :
  - Accessible uniquement aux utilisateurs Administration
  - Prend en charge la pagination et le filtrage de recherche
  - Renvoie le statut du compte utilisateur, y compris le statut de verrouillage

### Créer l'utilisateur - `/api/users` {/* #create-user---apiusers */}
- **Endpoint** : `/api/users`
- **Méthode** : POST
- **Description** : Crée un nouveau compte utilisateur. Peut générer un Mot de passe temporaire ou utiliser un mot de passe fourni.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Corps de la requête** :

  ```json
  {
    "username": "newuser",
    "password": "optional-password",
    "isAdmin": false,
    "requirePasswordChange": true,
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- `username` : Requis, doit comporter entre 3 et 50 caractères, unique
  - `password` : (facultatif), si non fourni, un Mot de passe temporaire sécurisé est généré
  - `isAdmin` : (facultatif), Par défaut faux. Les utilisateurs Administration reçoivent toujours chaque Serveur
  - `requirePasswordChange` : (facultatif), Par défaut Activé
  - `accessAllServers` : (facultatif), Par défaut Activé. Quand faux, `serverIds` est le seul ensemble de serveurs que cet utilisateur peut voir. Omettez `accessMode` pour conserver ce comportement hérité
  - `accessMode` : (facultatif) `all`, `servers` ou `group`. Les modes sont mutuellement exclusifs. Les administrateurs sont toujours stockés en tant que `all`
  - `accessGroupId` : Requis quand `accessMode` est `group`. Les groupes Inconnu sont rejetés. L'accès au groupe ne stocke aucun `serverIds` et suit l'appartenance Actuel à chaque requête
  - `serverIds` : Tableau (facultatif) d'ids de serveurs existants. Les ids Inconnu sont rejetés. Ignoré lorsque l'utilisateur est un Administration ou que l'accès est `all`. Rejeté conjointement avec un groupe
- **Réponse** :

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "newuser",
      "isAdmin": false,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "generated-password-123"
  }
  ```

- `temporaryPassword` est inclus uniquement si un mot de passe a été généré automatiquement
- **Erreurs** :
  - `400` : Format de nom d'utilisateur invalide, violation de la politique de mot de passe ou erreurs de validation
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Interdit - Privilèges d'Administration requis
  - `409` : Le nom d'utilisateur existe déjà
  - `500` : Erreur interne du serveur
- **Notes** :
  - Accessible uniquement aux utilisateurs Administration
  - Le nom d'utilisateur n'est pas sensible à la casse et est stocké en minuscules
  - Si aucun mot de passe n'est fourni, un mot de passe sécurisé de 12 caractères est généré
  - Les mots de passe temporaires générés ne sont renvoyés qu'une seule fois dans la réponse
  - La création d'un utilisateur est consignée dans le Journal d'audit

### Mettre à jour l'utilisateur - `/api/users/:id` {/* #update-user---apiusersid */}
- **Point de terminaison** : `/api/users/:id`
- **Méthode** : PATCH
- **Description** : Met à jour les informations de l'utilisateur, y compris le nom d'utilisateur, le statut d'Administration, l'exigence de changement de mot de passe et la réinitialisation du mot de passe.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Paramètres** :
  - `id` : ID de l'utilisateur à mettre à jour
- **Corps de la requête** :

  ```json
  {
    "username": "updated-username",
    "isAdmin": true,
    "requirePasswordChange": false,
    "resetPassword": true,
    "password": "optional-custom-password",
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- Tous les champs sont facultatifs
  - `accessAllServers`, `accessMode`, `accessGroupId` et `serverIds` : Mêmes règles que pour la création. Promouvoir un utilisateur au rang d'Administration accorde l'accès à Tous les serveurs. Rétrograder un administrateur réinitialise l'accès à Tous les serveurs, sauf si une liste Personnalisé ou un groupe est envoyé dans la même requête. Supprimer un groupe efface `accessGroupId` et laisse cet utilisateur sans accès à aucun serveur
  - `resetPassword` : Si vrai, définit un Nouveau mot de passe. `password`, lorsqu'il est fourni, est utilisé après les vérifications de politique. Quand `password` est omis, un Mot de passe temporaire est généré
  - `requirePasswordChange` : Avec `resetPassword`, la valeur par défaut est vrai. Envoyez `false` pour effacer l'indicateur de changement de mot de passe obligatoire
- **Réponse** (avec Réinitialiser le mot de passe) :

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "new-temp-password-456"
  }
  ```

- **Réponse** (sans Réinitialiser le mot de passe) :

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": false,
      "accessAllServers": true,
      "serverIds": []
    }
  }
  ```

- **Erreurs** :
  - `400` : Entrée invalide ou erreurs de validation
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Interdit - Privilèges d'Administration requis
  - `404` : Utilisateur introuvable
  - `409` : Le nom d'utilisateur existe déjà (en cas de modification du nom d'utilisateur)
  - `500` : Erreur interne du serveur
- **Notes** :
  - Accessible uniquement aux utilisateurs Administration
  - Les changements de nom d'utilisateur sont validés pour leur unicité
  - L'omission de Réinitialiser le mot de passe génère un Mot de passe temporaire sécurisé de 12 caractères, renvoyé une seule fois
  - Un mot de passe de réinitialisation fourni doit respecter la politique de mot de passe et n'est pas renvoyé
  - Toutes les modifications sont consignées dans le Journal d'audit

### Supprimer l'utilisateur - `/api/users/:id` {/* #delete-user---apiusersid */}
- **Point de terminaison** : `/api/users/:id`
- **Méthode** : DELETE
- **Description** : Supprime un compte utilisateur. Empêche de vous supprimer vous-même ou le dernier compte administrateur.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Paramètres** :
  - `id` : ID de l'utilisateur à Supprimer
- **Réponse** :

  ```json
  {
    "success": true,
    "message": "User deleted successfully"
  }
  ```

- **Erreurs** :
  - `400` : Impossible de supprimer votre propre compte ou le dernier compte administrateur
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Interdit - Privilèges d'Administration requis
  - `404` : Utilisateur introuvable
  - `500` : Erreur interne du serveur
- **Notes** :
  - Accessible uniquement aux utilisateurs Administration
  - Impossible de supprimer votre propre compte
  - Impossible de supprimer le dernier compte administrateur (au moins un administrateur doit rester)
  - La suppression d'un utilisateur est consignée dans le Journal d'audit
  - Les sessions associées sont automatiquement supprimées (en cascade)

## Gestion du Journal d'audit {/* #audit-log-management */}

### Lister le Journal d'audit - `/api/audit-log` {/* #list-audit-logs---apiaudit-log */}
- **Point de terminaison** : `/api/audit-log`
- **Méthode** : GET
- **Description** : Récupère les entrées du Journal d'audit avec des capacités de filtrage, de pagination et de Rechercher. Prend en charge la pagination basée sur la Page et sur le décalage.
- **Authentification** : Nécessite une session valide et un jeton CSRF (utilisateur connecté requis)
- **Paramètres de requête** :
  - `page` (facultatif) : Numéro de page pour la pagination basée sur les pages
  - `offset` (facultatif) : Décalage pour la pagination basée sur le décalage (prioritaire sur la page)
  - `limit` (facultatif) : Éléments par page (Par défaut : 50)
  - `startDate` (facultatif) : Filtrer les journaux à partir de cette date (format ISO)
  - `endDate` (facultatif) : Filtrer les journaux jusqu'à cette date (format ISO)
  - `userId` (facultatif) : Filtrer par ID d'utilisateur
  - `username` (facultatif) : Filtrer par Nom d'utilisateur
  - `action` (facultatif) : Filtrer par nom d'action
  - `category` (facultatif) : Filtrer par Catégorie (`auth`, `user_management`, `config`, `backup`, `server`)
  - `status` (facultatif) : Filtrer par statut (`success`, `failure`, `error`)
- **Réponse** :

  ```json
  {
    "logs": [
      {
        "id": 1,
        "timestamp": "2024-01-15T10:30:00Z",
        "userId": "user-id",
        "username": "admin",
        "action": "login",
        "category": "auth",
        "targetType": "user",
        "targetId": "user-id",
        "status": "success",
        "ipAddress": "192.168.1.100",
        "userAgent": "Mozilla/5.0...",
        "details": {
          "is_admin": true
        },
        "errorMessage": null
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 150,
      "totalPages": 3
    }
  }
  ```

- **Réponses d'erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Erreur interne du serveur
- **Remarques** :
  - Prend en charge la pagination basée sur les pages (`page`) et sur le décalage (`offset`)
  - Le champ `details` contient du JSON analysé avec un contexte supplémentaire
  - Toutes les requêtes du Journal d'audit sont enregistrées

### Obtenir les valeurs de filtre du Journal d'audit - `/api/audit-log/filters` {/* #get-audit-log-filter-values---apiaudit-logfilters */}
- **Point de terminaison** : `/api/audit-log/filters`
- **Méthode** : GET
- **Description** : Récupère les valeurs de filtre uniques disponibles pour filtrer les journaux d'audit. Renvoie toutes les Actions, Catégories et statuts distincts qui existent dans la base de données du Journal d'audit. Utile pour remplir les menus déroulants de filtre dans l'interface utilisateur.
- **Authentification** : Nécessite une session valide et un jeton CSRF (utilisateur connecté requis)
- **Réponse** :

  ```json
  {
    "actions": [
      "login",
      "logout",
      "user_created",
      "user_updated",
      "config_updated"
    ],
    "categories": [
      "auth",
      "user_management",
      "config",
      "backup",
      "server"
    ],
    "statuses": [
      "success",
      "failure",
      "error"
    ]
  }
  ```

- **Réponses d'erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Erreur interne du serveur
- **Remarques** :
  - Renvoie des tableaux de valeurs uniques depuis la base de données du Journal d'audit
  - Les valeurs sont triées par ordre alphabétique
  - Des tableaux vides sont renvoyés si aucune donnée n'existe ou en cas d'erreur
  - Utilisé par la Visionneuse de journal d'audit pour remplir dynamiquement les menus déroulants de filtre

### Télécharger les journaux d'audit - `/api/audit-log/download` {/* #download-audit-logs---apiaudit-logdownload */}
- **Point de terminaison** : `/api/audit-log/download`
- **Méthode** : GET
- **Description** : Télécharge les journaux d'audit au format CSV ou JSON avec filtrage facultatif. Utile pour l'analyse externe et le reporting.
- **Authentification** : Nécessite une session valide et un jeton CSRF (utilisateur connecté requis)
- **Paramètres de requête** :
  - `format` (facultatif) : Format d'exportation - `csv` ou `json` (Par défaut : `csv`)
  - `startDate` (facultatif) : Filtrer les journaux à partir de cette date (format ISO)
  - `endDate` (facultatif) : Filtrer les journaux jusqu'à cette date (format ISO)
  - `userId` (facultatif) : Filtrer par ID d'utilisateur
  - `username` (facultatif) : Filtrer par Nom d'utilisateur
  - `action` (facultatif) : Filtrer par nom d'action
  - `category` (facultatif) : Filtrer par Catégorie
  - `status` (facultatif) : Filtrer par statut
- **Réponse** (CSV) :
  - Content-Type : `text/csv`
  - Content-Disposition : `attachment; filename="audit-log-YYYY-MM-DD.csv"`
  - Fichier CSV avec en-têtes : ID, Horodatage, ID d'utilisateur, Nom d'utilisateur, Action, Catégorie, Type de cible, ID de cible, Statut, Adresse IP, Agent utilisateur, Détails, Message d'erreur
- **Réponse** (JSON) :
  - Content-Type : `application/json`
  - Content-Disposition : `attachment; filename="audit-log-YYYY-MM-DD.json"`
  - Tableau JSON des entrées du Journal d'audit
- **Réponses d'erreur** :
  - `400` : Aucun journal à exporter
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Erreur interne du serveur
- **Remarques** :
  - La limite d'exportation est de 10 000 enregistrements
  - Le format CSV échappe correctement les caractères spéciaux
  - Le champ Détails dans le CSV est sérialisé en JSON
  - Le nom du fichier inclut la Date actuelle

### Nettoyer les journaux d'audit - `/api/audit-log/cleanup` {/* #cleanup-audit-logs---apiaudit-logcleanup */}
- **Point de terminaison** : `/api/audit-log/cleanup`
- **Méthode** : POST
- **Description** : Déclenche manuellement le nettoyage des anciens journaux d'audit en fonction de la période de rétention. Prend en charge le mode simulation (dry-run) pour prévisualiser ce qui serait supprimé.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Corps de la requête** :

  ```json
  {
    "retentionDays": 90,
    "dryRun": false
  }
  ```

- `retentionDays` (facultatif) : Remplacer les jours de rétention (30-365), sinon utilise la valeur configurée
  - `dryRun` (facultatif) : Si vrai, renvoie uniquement ce qui serait supprimé sans effectuer la suppression
- **Réponse** (simulation) :

  ```json
  {
    "dryRun": true,
    "wouldDeleteCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90,
    "cutoffDate": "2024-01-01"
  }
  ```

- **Réponse** (nettoyage réel) :

  ```json
  {
    "success": true,
    "deletedCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90
  }
  ```

- **Réponses d'erreur** :
  - `400` : Nombre de jours de rétention invalide (doit être compris entre 30 et 365)
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Interdit - Privilèges d'Administration requis
  - `500` : Erreur interne du serveur
- **Notes** :
  - Accessible uniquement aux utilisateurs Administration
  - La rétention Par défaut est de 90 jours si non configuré
  - L'opération de nettoyage est enregistrée dans le Journal d'audit
  - Le mode simulation est utile pour prévisualiser l'impact du nettoyage

### Obtenir la Rétention des journaux d'audit - `/api/audit-log/retention` {/* #get-audit-log-retention---apiaudit-logretention */}
- **Point de terminaison** : `/api/audit-log/retention`
- **Méthode** : GET
- **Description** : Récupère la configuration Actuel de rétention du Journal d'audit en jours.
- **Authentification** : Nécessite une session valide et un jeton CSRF (aucun utilisateur connecté requis)
- **Réponse** :

  ```json
  {
    "retentionDays": 90
  }
  ```

- **Réponses d'erreur** :
  - `500` : Erreur interne du serveur
- **Notes** :
  - La rétention Par défaut est de 90 jours si non configuré
  - Peut être consulté sans authentification (lecture seule)

### Mettre à jour la Rétention des journaux d'audit - `/api/audit-log/retention` {/* #update-audit-log-retention---apiaudit-logretention */}
- **Point de terminaison** : `/api/audit-log/retention`
- **Méthode** : PATCH
- **Description** : Met à jour la période de rétention du Journal d'audit en jours. Ce paramètre détermine combien de temps les journaux d'audit sont conservés avant le nettoyage automatique.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Corps de la requête** :

  ```json
  {
    "retentionDays": 120
  }
  ```

- `retentionDays` : Requis, doit être compris entre 30 et 365 jours
- **Réponse** :

  ```json
  {
    "success": true,
    "retentionDays": 120
  }
  ```

- **Réponses d'erreur** :
  - `400` : Nombre de jours de rétention invalide (doit être compris entre 30 et 365)
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Interdit - Privilèges d'Administration requis
  - `500` : Erreur interne du serveur
- **Notes** :
  - Accessible uniquement aux utilisateurs Administration
  - Le changement de configuration est enregistré dans le Journal d'audit
  - La période de rétention affecte les opérations de nettoyage automatique et manuel

## Clés API {/* #api-keys */}

### Lister les Clés API - `/api/api-keys` {/* #list-api-keys---apiapi-keys */}
- **Point de terminaison** : `/api/api-keys`
- **Méthode** : GET
- **Description** : Liste Tout les clés API. Les secrets ne sont jamais renvoyés ; chaque clé inclut une Empreinte (`Qk7v…3xTa`).
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Réponses d'erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Interdit - Privilèges d'Administration requis
  - `500` : Erreur interne du serveur

### Créer une clé API - `/api/api-keys` {/* #create-api-key---apiapi-keys */}
- **Point de terminaison** : `/api/api-keys`
- **Méthode** : POST
- **Description** : Crée une clé API avec une Portée. Le secret en texte clair n'est renvoyé que dans cette réponse.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Corps de la requête** :

  ```json
  {
    "name": "Duplicati uploads",
    "scope": "upload",
    "description": "Optional",
    "expiresAt": null,
    "groupId": null
  }
  ```

- `groupId` : Optionnel. Omettez-le ou envoyez `null` pour Tout Serveur. Un identifiant de groupe limite cette nouvelle clé de Lecture ou de Téléverser à ce groupe. La limite est fixée à la création.
- **Réponses d'erreur** :
  - `400` : Nom manquant, Portée invalide (`upload` ou `read`), ou `groupId` Inconnu
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Interdit - Privilèges d'Administration requis
  - `500` : Erreur interne du serveur

### Mettre à jour la clé API - `/api/api-keys/:id` {/* #update-api-key---apiapi-keysid */}
- **Point de terminaison** : `/api/api-keys/:id`
- **Méthode** : PATCH
- **Description** : Active ou désactive une clé.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF

### Supprimer la clé API - `/api/api-keys/:id` {/* #delete-api-key---apiapi-keysid */}
- **Point de terminaison** : `/api/api-keys/:id`
- **Méthode** : DELETE
- **Description** : Supprime une clé. Les clients existants utilisant ce secret perdent immédiatement l'accès.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF

## Gestion de la base de données {/* #database-management */}

### Sauvegarde de la base de données - `/api/database/backup` {/* #backup-database---apidatabasebackup */}
- **Point de terminaison** : `/api/database/backup`
- **Méthode** : GET
- **Description** : Crée une Sauvegarde de la base de données au format binaire (.db) ou SQL (.sql). Le fichier de sauvegarde est automatiquement téléchargé avec un nom de fichier horodaté.
- **Authentication** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Query Parameters** :
  - `format` (facultatif) : Backup Format - `db` (binaire) ou `sql` (vidage SQL). Par défaut : `db`
- **Response** :
  - Content-Type : `application/octet-stream` (pour .db) ou `text/plain` (pour .sql)
  - Content-Disposition : `attachment; filename="duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db"` ou `.sql`
  - Contenu de fichier binaire (pour .db) ou contenu texte SQL (pour .sql)
- **Error Responses** :
  - `400` : Format invalide (doit être "db" ou "sql")
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Accès refusé - Privilèges d'Administration requis
  - `500` : Échec de la création de la Sauvegarde de la base de données
- **Notes** :
  - Accessible uniquement aux utilisateurs avec des privilèges d'Administration
  - Le format binaire utilise la méthode de sauvegarde de SQLite pour l'intégrité
  - Le format SQL crée un vidage texte de tout le contenu de la base de données
  - L'horodatage dans le nom de fichier utilise le fuseau horaire local du Serveur
  - L'opération de Sauvegarde est consignée dans le Journal d'audit
  - Les fichiers temporaires sont automatiquement supprimés après le Téléchargement

### Restaurer la base de données - `/api/database/restore` {/* #restore-database---apidatabaserestore */}
- **Endpoint** : `/api/database/restore`
- **Method** : POST
- **Description** : Restaure la base de données à partir d'un fichier de sauvegarde (format .db ou .sql). Crée une sauvegarde de sécurité avant la restauration et efface toutes les sessions après la restauration pour des raisons de sécurité.
- **Authentication** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Request Body** : FormData avec un champ de fichier nommé `database`
  - Le fichier doit être soit `.db`, `.sqlite`, `.sqlite3` (format binaire) ou `.sql` (format SQL)
  - Taille du fichier maximale : 200 Mo
- **Response** :

  ```json
  {
    "success": true,
    "message": "Database restored successfully from DB file",
    "safetyBackupPath": "duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db",
    "requiresReauth": true
  }
  ```

- **Error Responses** :
  - `400` : Aucun fichier fourni, la Taille du fichier dépasse la limite, format de fichier invalide ou échec de la Vérifier d'intégrité de la base de données
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `403` : Accès refusé - Privilèges d'Administration requis
  - `500` : Échec de la restauration de la base de données (la base de données originale est restaurée à partir de la sauvegarde de sécurité si la restauration échoue)
- **Notes** :
  - Accessible uniquement aux utilisateurs avec des privilèges d'Administration
  - Crée automatiquement une sauvegarde de sécurité avant la restauration
  - Prend en charge les formats binaire (.db) et SQL (.sql)
  - Valide l'intégrité de la base de données après la restauration
  - Si la restauration échoue, restaure automatiquement à partir de la sauvegarde de sécurité
  - Toutes les sessions sont effacées après une restauration réussie pour des raisons de sécurité
  - Renvoie `requiresReauth: true` pour indiquer que l'Utilisateur doit se reconnecter
  - L'opération de restauration est consignée dans le Journal d'audit
  - Pour le format SQL, valide le contenu SQL avant l'exécution
  - La connexion à la base de données est réinitialisée après la restauration
  - Tous les caches sont invalidés après la restauration

## Backup Timestamps {/* #backup-timestamps */}

### Obtenir les horodatages de la dernière sauvegarde - `/api/backups/last-timestamps` {/* #get-last-backup-timestamps---apibackupslast-timestamps */}
- **Endpoint** : `/api/backups/last-timestamps`
- **Méthode** : GET
- **Description** : Récupère l'horodatage de la dernière sauvegarde pour chaque combinaison serveur-sauvegarde. Renvoie une table de correspondance pour une recherche facile.
- **Authentication** : Nécessite une session valide et un jeton CSRF
- **Response** :

  ```json
  {
    "timestamps": {
      "server-id-1:Backup Name 1": "2024-03-20T10:00:00Z",
      "server-id-1:Backup Name 2": "2024-03-20T11:00:00Z",
      "server-id-2:Backup Name 1": "2024-03-20T12:00:00Z"
    },
    "raw": [
      {
        "server_name": "Server Name",
        "server_id": "server-id-1",
        "backup_name": "Backup Name 1",
        "date": "2024-03-20T10:00:00Z"
      }
    ]
  }
  ```

- **Error Responses** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Échec de la récupération des derniers horodatages de sauvegarde
- **Notes** :
  - Renvoie à la fois une carte (pour une recherche facile par `server_id:backup_name`) et un format de tableau brut
  - Inclut des en-têtes de contrôle de cache pour empêcher la mise en cache
  - Utile pour suivre les dernières heures de sauvegarde sur toutes les combinaisons serveur-sauvegarde
  - Les horodatages sont au format ISO

## Gestion des Journaux de l'application {/* #application-logs-management */}

### Obtenir les journaux de l'application - `/api/application-logs` {/* #get-application-logs---apiapplication-logs */}
- **Point de terminaison** : `/api/application-logs`
- **Méthode** : GET
- **Description** : Récupère les entrées des journaux de l'application à partir des fichiers de journaux. Prend en charge la lecture des fichiers de journaux actuels et rotatés avec une fonctionnalité de suivi (tail).
- **Authentication** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Query Parameters** :
  - `file` (facultatif) : Nom du fichier journal à lire - `application.log`, `application.log.1`, `application.log.2`, etc. S'il n'est pas fourni, renvoie la liste des Fichiers disponibles
  - `tail` (facultatif) : Nombre de lignes à renvoyer depuis la fin du fichier (par défaut : 1000, min : 1, max : 10000)
- **Response** (avec paramètre de fichier) :

  ```json
  {
    "logs": "log content as string...",
    "fileSize": 1024000,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 5000,
    "currentFile": "application.log",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **Response** (sans paramètre de fichier) :

  ```json
  {
    "logs": "",
    "fileSize": 0,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 0,
    "currentFile": "",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **Réponses d'Erreur** :
  - `400` : Paramètre tail non valide (doit être compris entre 1 et 10000) ou format de paramètre de fichier non valide
  - `401` : Non autorisé - Session ou jeton CSRF non valide
  - `403` : Interdit - Privilèges d'Administration requis
  - `404` : Fichier journal introuvable
  - `500` : Échec de lecture du fichier journal
- **Notes** :
  - Accessible uniquement aux utilisateurs Administration
  - Prend en charge la lecture du fichier journal Actuel et des fichiers journaux pivotés (jusqu'à 10 fichiers pivotés)
  - Renvoie les N dernières lignes (tail) du fichier journal spécifié
  - Le nom du fichier journal est déterminé par la variable d'environnement (Par défaut : `application.log`)
  - Renvoie la liste des fichiers journaux disponibles lorsque le paramètre de fichier n'est pas fourni
  - Les noms de fichiers sont validés pour empêcher les attaques par traversée de répertoire
  - Les fichiers pivotés sont numérotés séquentiellement (`.1`, `.2`, etc.)

### Exporter les Journaux de l'application - `/api/application-logs/export` {/* #export-application-logs---apiapplication-logsexport */}
- **Point de terminaison** : `/api/application-logs/export`
- **Méthode** : GET
- **Description** : Exporte les entrées des Journaux de l'application au format texte filtré. Prend en charge le filtrage par niveau de journal et par chaîne de recherche.
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
- **Paramètres de requête** :
  - `file` (requis) : Nom du fichier journal à exporter - `application.log`, `application.log.1`, `application.log.2`, etc.
  - `logLevels` (facultatif) : Liste séparée par des virgules des niveaux de journal à inclure - `INFO`, `WARN`, `ERROR` (Par défaut : `INFO,WARN,ERROR`)
  - `search` (facultatif) : Chaîne de recherche pour filtrer les lignes de journal (insensible à la casse)
- **Réponse** :
  - Content-Type : `text/plain`
  - Content-Disposition : `attachment; filename="duplistatus-logs-YYYY-MM-DDTHH-MM-SS.txt"`
  - Contenu du journal filtré sous forme de Texte brut
- **Réponses d'Erreur** :
  - `400` : Le paramètre de fichier est requis ou le format du paramètre de fichier est non valide
  - `401` : Non autorisé - Session ou jeton CSRF non valide
  - `403` : Interdit - Privilèges d'Administration requis
  - `500` : Échec de l'exportation des journaux
- **Notes** :
  - Accessible uniquement aux utilisateurs Administration
  - Exporte les entrées de journal filtrées en fonction du niveau de journal et des critères de recherche
  - Prend en charge le filtrage par niveaux de journal : `INFO`, `WARN`, `ERROR`
  - Le filtrage par chaîne de recherche est insensible à la casse
  - Les lignes vides sont automatiquement filtrées
  - Le nom du fichier journal est déterminé par la variable d'environnement (Par défaut : `application.log`)
  - Les noms de fichiers sont validés pour empêcher les attaques par traversée de répertoire
  - Le fichier exporté inclut l'Horodatage dans le nom de fichier
  - Utile pour l'analyse externe et le dépannage
