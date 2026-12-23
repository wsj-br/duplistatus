# Gestion de la configuration {/* #configuration-management */}

## Obtenir la configuration E-mail - `/api/configuration/email` {/* #get-email-configuration---apiconfigurationemail */}
- **Endpoint** : `/api/configuration/email`
- **Méthode** : GET
- **Description** : Récupère la configuration actuelle des Notifications par e-mail et indique si les Notifications par e-mail sont Activé ou non configuré.
- **Authentification** : Nécessite une session valide et un jeton CSRF
- **Réponse** (configuré) :

  ```json
  {
    "configured": true,
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "message": "Email is configured and ready to use."
  }
  ```

- **Réponse** (non configuré) :

  ```json
  {
    "configured": false,
    "config": null,
    "message": "Email is not configured. Please configure SMTP settings."
  }
  ```

- **Erreurs** :
  - `400` : La clé maîtresse est invalide - Tout les mots de passe et paramètres chiffrés doivent être reconfigurés
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Échec lors de la récupération de la configuration e-mail
- **Notes** :
  - Renvoie la configuration sans le Mot de passe pour des raisons de sécurité
  - Inclut le champ `hasPassword` pour indiquer si le Mot de passe est défini
  - Inclut les champs `connectionType` (plain|starttls|ssl), `senderName`, `fromAddress` et `requireAuth`
  - Indique si les Notifications par e-mail sont disponibles pour une utilisation de test et de production
  - Gère les Erreurs de validation de la clé maîtresse avec élégance

## Mettre à jour la configuration E-mail - `/api/configuration/email` {/* #update-email-configuration---apiconfigurationemail */}
- **Endpoint** : `/api/configuration/email`
- **Méthode** : POST
- **Description** : Met à jour la configuration des Notifications par e-mail SMTP.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "host": "smtp.example.com",
    "port": 465,
    "secure": true,
    "username": "user@example.com",
    "password": "password",
    "mailto": "admin@example.com"
  }
  ```

- **Réponse** :

  ```json
  {
    "success": true,
    "message": "SMTP configuration saved successfully"
  }
  ```

- **Erreurs** :
  - `400` : Champs requis manquants ou Nombre de Port invalide
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Échec lors de l'enregistrement de la configuration SMTP
- **Notes** :
  - Tous les champs (Serveur, Port, Nom d'utilisateur, Mot de passe, mailto) sont requis
  - Le Port doit être un Nombre valide compris entre 1 et 65535
  - Le champ sécurisé est booléen (true pour SSL/TLS)
  - Le Mot de passe est géré séparément via l'endpoint de mot de passe

## Supprimer la configuration E-mail - `/api/configuration/email` {/* #delete-email-configuration---apiconfigurationemail */}
- **Endpoint** : `/api/configuration/email`
- **Méthode** : DELETE
- **Description** : Supprime la configuration des Notifications par e-mail SMTP.
- **Authentication** : Nécessite une session valide et un jeton CSRF
- **Response** :

  ```json
  {
    "success": true,
    "message": "SMTP configuration deleted successfully"
  }
  ```

- **Erreurs** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `404` : Aucune configuration SMTP trouvée à Supprimer
  - `500` : Échec lors de la suppression de la configuration SMTP
- **Notes** :
  - Cette opération supprime définitivement la configuration SMTP
  - Renvoie 404 si aucune configuration n'existe à Supprimer
  - Renvoie 400 quand le mode Résumé quotidien est Activé, car ce mode nécessite SMTP

## Mettre à jour le mot de passe e-mail - `/api/configuration/email/password` {/* #update-email-password---apiconfigurationemailpassword */}
- **Endpoint** : `/api/configuration/email/password`
- **Méthode** : PATCH
- **Description** : Met à jour le Mot de passe e-mail pour l'authentification SMTP.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "password": "new-password",
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "secure": true,
      "username": "user@example.com",
      "mailto": "admin@example.com"
    }
  }
  ```

- **Réponse** :

  ```json
  {
    "message": "Email password updated successfully"
  }
  ```

- **Erreurs** :
  - `400` : Le Mot de passe doit être une chaîne de caractères ou des champs de configuration requis sont manquants
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Échec lors de la mise à jour du Mot de passe e-mail
- **Notes** :
  - Le Mot de passe peut être une chaîne vide pour Effacer le Mot de passe
  - Si aucune configuration SMTP n'existe, en crée une minimale à partir de la configuration fournie
  - Le paramètre de configuration est requis lorsqu'aucune configuration SMTP existante n'est présente
  - Le Mot de passe est stocké de manière sécurisée via chiffrement

## Obtenir le jeton CSRF du mot de passe e-mail - `/api/configuration/email/password` {/* #get-email-password-csrf-token---apiconfigurationemailpassword */}
- **Endpoint** : `/api/configuration/email/password`
- **Méthode** : GET
- **Description** : Récupère un jeton CSRF pour les opérations sur le Mot de passe e-mail.
- **Authentification** : Nécessite une session valide
- **Réponse** :

  ```json
  {
    "csrfToken": "csrf-token-string"
  }
  ```

- **Réponses d'erreur** :
  - `401` : Session invalide ou Expiré
  - `500` : Échec de la génération du jeton CSRF
- **Notes** :
  - Renvoie un jeton CSRF pour une utilisation avec les opérations de mise à jour de mot de passe
  - La session doit être valide pour générer le jeton

## Obtenir la configuration unifiée - `/api/configuration/unified` {/* #get-unified-configuration---apiconfigurationunified */}
- **Endpoint** : `/api/configuration/unified`
- **Méthode** : GET
- **Description** : Récupère un objet de configuration unifié contenant toutes les données de configuration, y compris les paramètres cron, la fréquence des Notifications et les Serveurs avec sauvegardes.
- **Authentication** : Nécessite une session valide et un jeton CSRF
- **Response** :

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": ""
    },
    "templates": {
      "language": "en-GB",
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      },
      "warning": {
        "title": "⚠️ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date}.",
        "priority": "high",
        "tags": "duplicati, duplistatus, warning, error"
      },
      "overdueBackup": {
        "title": "🕑 Overdue - {backup_name} @ {server_name}",
        "message": "The backup {backup_name} is overdue on {server_name}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, overdue"
      },
      "dailySummary": {
        "email": {
          "title": "Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal",
          "message": "## Daily backup summary"
        }
      }
    },
    "email": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "overdue_tolerance": "2h",
    "backup_settings": {
      "server1:backup1": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours",
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    },
    "serverAddresses": [
      {
        "id": "server1",
        "name": "Server 1",
        "server_url": "http://localhost:8200"
      }
    ],
    "cronConfig": {
      "cronExpression": "*/10 * * * *",
      "enabled": true
    },
    "notificationFrequency": "every_day",
    "serversWithBackups": [
      {
        "id": "server1",
        "name": "Server 1",
        "backupName": "backup1",
        "server_url": "http://localhost:8200",
        "alias": "My Server",
        "note": "Primary backup server",
        "hasPassword": true,
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    ]
  }
  ```

- **Erreurs** :
  - `500` : Erreur du Système lors de la récupération de la configuration unifiée
- **Notes** :
  - Renvoie toutes les données de configuration en une seule réponse
  - Inclut les paramètres cron, la fréquence des Notifications et les Serveurs avec sauvegardes
  - La configuration e-mail inclut le champ `hasPassword` mais pas le Mot de passe réel
  - Récupère toutes les données en parallèle pour de meilleures performances

## Obtenir la Configuration NTFY - `/api/configuration/ntfy` {/* #get-ntfy-configuration---apiconfigurationntfy */}
- **Endpoint** : `/api/configuration/ntfy`
- **Méthode** : GET
- **Description** : Récupère les Paramètres de la Configuration NTFY actuelle.
- **Authentication** : Nécessite une session valide et un jeton CSRF
- **Response** :

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

- **Erreurs** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Échec lors de la récupération de la Configuration NTFY
- **Notes** :
  - Renvoie les Paramètres de la Configuration NTFY actuelle
  - Utilisé pour la gestion du Système de Notifications
  - Nécessite une authentification pour accéder aux données de configuration

## Obtenir la configuration des notifications - `/api/configuration/notifications` {/* #get-notification-configuration---apiconfigurationnotifications */}
- **Endpoint** : `/api/configuration/notifications`
- **Méthode** : GET
- **Description** : Récupère la configuration actuelle de la fréquence des notifications.
- **Authentication** : Nécessite une session valide et un jeton CSRF
- **Response** :

  ```json
  {
    "value": "every_day"
  }
  ```

- **Réponses d'erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `500` : Échec de la récupération de la configuration
- **Notes** :
  - Récupère la configuration actuelle de la fréquence des notifications
  - Utilisé pour la gestion des notifications de Sauvegarde en retard
  - Renvoie l'une des valeurs suivantes : `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`

## Mettre à jour la configuration des notifications - `/api/configuration/notifications` {/* #update-notification-configuration---apiconfigurationnotifications */}
- **Endpoint** : `/api/configuration/notifications`
- **Méthode** : POST
- **Description** : Met à jour la configuration des notifications (paramètres NTFY ou fréquence des notifications).
- **Authentification** : Nécessite une session valide et un jeton CSRF
- **Corps de la requête** :
  Pour la Configuration NTFY :

  ```json
  {
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

Pour la fréquence des notifications :

  ```json
  {
    "value": "every_week"
  }
  ```

- **Réponse** :
  Pour la Configuration NTFY :

  ```json
  {
    "message": "Notification config updated successfully",
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

Pour la fréquence des notifications :

  ```json
  {
    "value": "every_week"
  }
  ```

- **Valeurs disponibles** : `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`
- **Réponses d'erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `400` : La Configuration NTFY est requise ou la valeur est invalide
  - `500` : Erreur du Serveur lors de la mise à jour de la configuration des notifications
- **Notes** :
  - Prend en charge les mises à jour de la Configuration NTFY et de la fréquence des notifications
  - Met à jour uniquement la Configuration NTFY lorsque le champ ntfy est fourni
  - Met à jour la fréquence des notifications lorsque le champ value est fourni
  - Génère un sujet par défaut si aucun n'est fourni
  - Préserve les paramètres de configuration existants
  - Utilise le champ `accessToken` au lieu de champs Nom d'utilisateur/Mot de passe séparés
  - Valide la valeur de la fréquence des notifications par rapport aux options autorisées
  - Affecte la fréquence d'envoi des notifications de retard

## Mettre à jour les paramètres de sauvegarde - `/api/configuration/backup-settings` {/* #update-backup-settings---apiconfigurationbackup-settings */}
- **Endpoint** : `/api/configuration/backup-settings`
- **Méthode** : POST
- **Description** : Met à jour les paramètres de notification de sauvegarde pour des serveurs/sauvegardes spécifiques.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "backupSettings": {
      "Server Name:Backup Name": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours"
      }
    }
  }
  ```

- **Réponse** :

  ```json
  {
    "message": "Backup settings updated successfully"
  }
  ```

- **Réponses d'erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `400` : backupSettings est requis
  - `500` : Erreur du Serveur lors de la mise à jour des paramètres de sauvegarde
- **Notes** :
  - Met à jour les paramètres de notification de sauvegarde pour des serveurs/sauvegardes spécifiques
  - Nettoie les notifications de Sauvegarde en retard pour les sauvegardes Désactivé
  - Efface les notifications lorsque les paramètres de délai d'attente changent

## Mettre à jour les modèles de notification - `/api/configuration/templates` {/* #update-notification-templates---apiconfigurationtemplates */}
- **Endpoint** : `/api/configuration/templates`
- **Méthode** : POST
- **Description** : Met à jour les Modèles de notification.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "templates": {
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      }
    }
  }
  ```

- **Réponse** :

  ```json
  {
    "message": "Notification templates updated successfully"
  }
  ```

- **Réponses d'erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `400` : les modèles sont requis
  - `500` : Erreur du Serveur lors de la mise à jour des Modèles de notification
- **Notes** :
  - Met à jour les Modèles de notification pour différents états de sauvegarde
  - Préserve les paramètres de configuration existants
  - Les modèles prennent en charge les corps d'e-mail au format Markdown et la substitution `{placeholder}`
  - Un modèle d'E-mail `dailySummary` (Objet et corps Markdown) est requis

## Résumé quotidien - `/api/configuration/daily-summary` {/* #daily-summary---apiconfigurationdaily-summary */}
- **Endpoint** : `/api/configuration/daily-summary`
- **Méthode** : GET, POST
- **Description** : Lit ou met à jour le mode Résumé quotidien. GET renvoie les paramètres nettoyés, l'état du répartiteur, la prochaine occurrence et l'État de l'envoi des e-mails. POST enregistre `enabled`, `utcTime` (`HH:mm` UTC), `timeZone` (fuseau horaire IANA du navigateur depuis la dernière sauvegarde), `publicUrl` optionnel, et `smtpRecipient` optionnel (vide utilise le Destinataire SMTP des Paramètres e-mail ; une liste séparée par des virgules remplace ce destinataire et chaque adresse reçoit le même résumé). L'activation nécessite un SMTP valide. Modifier `utcTime` met à jour `daily-summary-dispatch` vers `minute hour * * *` UTC et recharge le service cron. La modification de la planification définit la prochaine occurrence **future**.
- **Authentification** : GET nécessite une session valide et un jeton CSRF. POST nécessite une session administrateur et un jeton CSRF.
- **Réponses d'erreur** :
  - `400` : Heure/fuseau horaire invalide, URL publique invalide, Destinataire SMTP invalide ou SMTP manquant
  - `401` : Non autorisé
  - `500` : Échec de la lecture ou de la mise à jour du Résumé quotidien

## Envoyer le Résumé quotidien - `/api/configuration/daily-summary/send` {/* #send-daily-summary---apiconfigurationdaily-summarysend */}
- **Endpoint** : `/api/configuration/daily-summary/send`
- **Méthode** : POST
- **Description** : Envoie immédiatement un instantané supplémentaire de l'état Actuel. Ne consomme pas la prochaine occurrence planifiée. Utilise le SMTP enregistré. Envoie aux `daily_summary.smtpRecipient` lorsqu'ils sont définis (une liste séparée par des virgules remplace le destinataire des Paramètres e-mail ; chaque adresse reçoit le même résumé), sinon au destinataire des Paramètres e-mail. N'accepte pas d'adresses de destinataires dans la requête. Enregistre `daily_summary_sent` dans le Journal d'audit (système).
- **Authentification** : Nécessite une session Administration et un jeton CSRF

## Réessayer le Résumé quotidien - `/api/configuration/daily-summary/retry` {/* #retry-daily-summary---apiconfigurationdaily-summaryretry */}
- **Endpoint** : `/api/configuration/daily-summary/retry`
- **Méthode** : POST
- **Description** : Réessaie les canaux en Échec à partir de la charge utile persistante. Corps optionnel `{ "occurrenceKey": "..." }` ; sinon, réessaie la dernière livraison d'e-mail en Échec.
- **Authentification** : Nécessite une session Administration et un jeton CSRF

## Résumés de groupe - `/api/configuration/daily-summary/group-reports` {/* #group-summaries---apiconfigurationdaily-summarygroup-reports */}
- **Endpoint** : `/api/configuration/daily-summary/group-reports`
- **Méthode** : GET, POST
- **Description** : Liste ou crée un rapport de Résumé quotidien par Groupe de serveurs. Le corps de la requête POST est `{ "groupId", "enabled", "recipients" }`. `recipients` est une liste d'Adresses e-mail séparées par une virgule, un point-virgule ou un saut de ligne. Chaque adresse est validée. Le rapport utilise l'Heure d'envoi UTC du résumé complet, inclut uniquement les Tâches de ce groupe, et peut être exécuté alors que le résumé complet est Désactivé. Il ne met pas en pause l'e-mail par tâche.
- **Authentification** : Nécessite une session Administration et un jeton CSRF
- **Routes associées** :
  - `PATCH` et `DELETE` `/api/configuration/daily-summary/group-reports/:id` mettent à jour les destinataires et l'indicateur Activé, ou retirent le rapport
  - `POST` `.../:id/preview` génère l'Aperçu du groupe actuel sans envoi
  - `POST` `.../:id/send` envoie une Copie à chaque destinataire Enregistré
  - `POST` `.../:id/retry` renvoie la charge utile stockée aux destinataires qui n'ont pas été servis. Une modification de l'appartenance au groupe, une modification de la liste des destinataires, ou un rapport Désactivé ou supprimé bloque ce nouvel essai

## Aperçu du Résumé quotidien - `/api/configuration/daily-summary/preview` {/* #preview-daily-summary---apiconfigurationdaily-summarypreview */}
- **Endpoint** : `/api/configuration/daily-summary/preview`
- **Méthode** : POST
- **Description** : Génère l'instantané Actuel sans envoi et sans écrire de lignes dans le registre de livraison.
- **Authentification** : Nécessite une session valide et un jeton CSRF

## Obtenir la tolérance pour les éléments en retard - `/api/configuration/overdue-tolerance` {/* #get-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint** : `/api/configuration/overdue-tolerance`
- **Méthode** : GET
- **Description** : Récupère le paramètre de tolérance pour les éléments en retard actuel.
- **Réponse** :

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Réponses d'Erreur** :
  - `500` : Échec de l'obtention de la tolérance pour les éléments en retard
- **Notes** :
  - Renvoie le paramètre de tolérance pour les éléments en retard actuel
  - Utilisé pour afficher la configuration actuelle

## Mettre à jour la tolérance pour les éléments en retard - `/api/configuration/overdue-tolerance` {/* #update-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint** : `/api/configuration/overdue-tolerance`
- **Méthode** : POST
- **Description** : Met à jour le paramètre de tolérance pour les éléments en retard.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Réponse** :

  ```json
  {
    "message": "Overdue tolerance updated successfully"
  }
  ```

- **Réponses d'Erreur** :
  - `401` : Non autorisé - Session ou jeton CSRF invalide
  - `400` : overdue_tolerance est requis
  - `500` : Erreur de Serveur lors de la mise à jour de la tolérance pour les éléments en retard
- **Notes** :
  - Met à jour le paramètre de tolérance pour les éléments en retard (accepte un format de chaîne comme `"1h"`, `"2h"`, etc. ; la valeur Par défaut pour les nouvelles installations est `2h`)
  - Affecte le moment où les sauvegardes sont considérées comme en retard
  - Utilisé par le vérificateur de Sauvegarde en retard

## Sécurité des API externes - `/api/configuration/external-api-security` {/* #external-api-security---apiconfigurationexternal-api-security */}
- **Endpoint** : `/api/configuration/external-api-security`
- **Méthodes** : GET, PATCH
- **Description** : Lit ou met à jour si les API externes nécessitent une clé, ainsi que la Taille `/api/upload` et les limites de débit.
- **Authentification** : Nécessite des privilèges Administration, une session valide et un jeton CSRF
- **Corps de la requête PATCH** :

  ```json
  {
    "requireApiKey": false,
    "uploadLimits": {
      "enabled": true,
      "maxBytes": 5242880,
      "perMinute": 20,
      "perHour": 200
    }
  }
  ```

## Liste blanche IP - `/api/configuration/ip-allowlist` {/* #ip-allowlist---apiconfigurationip-allowlist */}
- **Endpoint** : `/api/configuration/ip-allowlist`
- **Méthodes** : GET, PATCH
- **Description** : Lit ou met à jour les Proxys de confiance et les listes blanches CIDR pour l'Administration / les API externes. L'activation de la liste Administration échoue à moins que l'IP du client actuel ne soit déjà listée (le loopback est exempté).
- **Authentification** : Nécessite des privilèges d'Administration, une session valide et un jeton CSRF
