# Système de notifications {/* #notification-system */}

## Test Notification - `/api/notifications/test` {/* #test-notification---apinotificationstest */}
- **Endpoint**: `/api/notifications/test`
- **Method**: POST
- **Description**: Envoie des notifications de test (simples, basées sur des modèles ou par e-mail) pour vérifier la configuration des notifications.
- **Authentication**: Nécessite une session administrateur et un jeton CSRF
- **Request Body**:
  Pour un test simple :

    ```json
    {
      "type": "simple",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      }
    }
    ```

Pour un test de modèle :

    ```json
    {
      "type": "template",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      },
      "template": {
        "title": "Test Title",
        "message": "Test message with {variable}",
        "priority": "default",
        "tags": "test"
      }
    }
    ```

Pour un test d'e-mail :

    ```json
    {
      "type": "email"
    }
    ```

- **Response**:
  Pour un test simple :

  ```json
  {
    "message": "Test notification sent successfully"
  }
  ```

Pour un test de modèle :

  ```json
  {
    "success": true,
    "message": "Test notifications sent successfully via NTFY and Email",
    "channels": ["NTFY", "Email"]
  }
  ```

Pour un test d'e-mail :

  ```json
  {
    "message": "Test email sent successfully"
  }
  ```

Le contenu de l'e-mail de test affiche :
  - Nom d'hôte du serveur SMTP et Port
  - Type de connexion (SMTP standard, STARTTLS ou SSL/TLS direct)
  - Statut de l'exigence d'authentification SMTP
  - Nom d'utilisateur (affiché uniquement lorsque l'authentification est requise)
  - E-mail du destinataire
  - Adresse de l'expéditeur et nom de l'expéditeur utilisés pour l'e-mail
  - Horodatage du test
- **Error Responses**:
  - `401`: Non autorisé - Session ou jeton CSRF invalide
  - `400`: Configuration NTFY requise, configuration invalide ou E-mail non configuré
  - `500`: Échec de l'envoi de la notification de test avec les détails de l'erreur
- **Notes**:
  - Prend en charge les messages de test simples, les notifications basées sur des modèles et les tests d'e-mail
  - Le test de modèle utilise des exemples de données pour remplacer les variables de modèle
  - Inclut un Horodatage dans le message de test
  - Les tests NTFY utilisent la Configuration NTFY stockée ; une URL NTFY fournie par le client n'est pas utilisée
  - Utilise le champ `accessToken` pour l'authentification lorsqu'il est stocké
  - Pour les tests de modèle, envoie des notifications à la fois via NTFY et par e-mail (si configuré)
  - Les tests d'e-mail nécessitent que la configuration SMTP soit définie
  - L'endpoint d'e-mail de test vide le cache de requête avant de lire la configuration SMTP, garantissant que les scripts externes peuvent mettre à jour la configuration et qu'elle soit immédiatement reflétée dans les e-mails de test
  - Les tests de modèle et l'envoi immédiat du Résumé quotidien contournent la suppression par sauvegarde

## Aperçu du modèle de notification - `/api/notifications/preview` {/* #preview-notification-template---apinotificationspreview */}
- **Endpoint**: `/api/notifications/preview`
- **Method**: POST
- **Description**: Effectue le rendu d'un modèle de notification avec le moteur de rendu Markdown de production sans l'envoyer. Le corps inclut `kind` (`success`, `warning`, `overdueBackup` ou `dailySummaryEmail`) et le modèle en cours d'édition. Les aperçus du Résumé quotidien utilisent l'instantané réel actuel ; les autres types utilisent des valeurs d'exemple déterministes. Le HTML de l'e-mail est destiné à une iframe isolée. Succès, Avertissement/Erreur et Sauvegarde en retard renvoient également la charge utile NTFY (`ntfyMessage`) ; tout en-tête de tableau GFM est omis et les lignes du corps sont en Texte brut.
- **Authentification** : Nécessite une session valide et un jeton CSRF

## Vérifier les Sauvegardes en retard - `/api/notifications/check-overdue` {/* #check-overdue-backups---apinotificationscheck-overdue */}
- **Endpoint**: `/api/notifications/check-overdue`
- **Method**: POST
- **Description**: Déclenche manuellement la vérification des Sauvegardes en retard et envoie les notifications.
- **Authentication** : Nécessite une session valide et un jeton CSRF
- **Response** :

  ```json
  {
    "message": "Overdue backup check completed",
    "statistics": {
      "totalBackupConfigs": 5,
      "checkedBackups": 5,
      "overdueBackupsFound": 2,
      "notificationsSent": 2
    }
  }
  ```

- **Error Responses**:
  - `500`: Échec de la vérification des Sauvegardes en retard
- **Notes**:
  - Déclenche manuellement la vérification des Sauvegardes en retard
  - Renvoie des Statistiques sur le processus de vérification
  - Envoie des notifications pour les Sauvegardes en retard trouvées

## Alertes du Canal de notification - `/api/notification-channel-alerts` {/* #notification-channel-alerts---apinotification-channel-alerts */}

- **Endpoint**: `/api/notification-channel-alerts`
- **Method**: GET, POST
- **Description**: Liste les Échecs de distribution d'e-mails et NTFY ouverts pour l'administrateur connecté, ou efface les canaux listés jusqu'à ce qu'un échec plus récent soit enregistré.
- **Authentication**: Nécessite une session administrateur. POST nécessite également un jeton CSRF dans l'en-tête `X-CSRF-Token`.
- **Request Body** (POST):

  ```json
  {
    "channels": ["email", "ntfy"]
  }
  ```

`channels` doit contenir l'un ou les deux éléments suivants : `email` et `ntfy`.
- **Réponse** :

  ```json
  {
    "alerts": [
      {
        "channel": "email",
        "error": "SMTP authentication failed",
        "latestTimestamp": "2026-09-23 22:10:00",
        "failureCount": 3,
        "settingsTab": "email",
        "host": "smtp.gmail.com"
      }
    ]
  }
  ```

Chaque alerte inclut `channel`, `error` (500 caractères maximum), `latestTimestamp`, `failureCount` et `settingsTab` (`email` ou `ntfy`). Les alertes par e-mail peuvent inclure `host`. Les alertes NTFY peuvent inclure `topic`.
- **Réponses en cas d'erreur** :
  - `400` `INVALID_CONFIGURATION` : le corps de la requête POST est manquant, ou `channels` est vide ou contient une valeur inconnue
  - `500` `INTERNAL_ERROR` : échec de la lecture ou de l'effacement des alertes
- **Notes** :
  - GET renvoie les canaux qui sont toujours en échec pour cet administrateur
  - POST enregistre un effacement par administrateur pour chaque canal listé qui est actuellement ouvert, puis renvoie les alertes restantes
  - Un échec ultérieur affiche à nouveau le canal, même si le texte de l'erreur est inchangé
  - Une livraison réussie ultérieure pour ce canal le maintient masqué
  - Le marqueur d'effacement est stocké dans la configuration et n'inclut pas de secrets

## Effacer les horodatages de Sauvegarde en retard - `/api/notifications/clear-overdue-timestamps` {/* #clear-overdue-timestamps---apinotificationsclear-overdue-timestamps */}
- **Point de terminaison** : `/api/notifications/clear-overdue-timestamps`
- **Méthode** : POST
- **Description** : Efface tous les horodatages de notification de Sauvegarde en retard, permettant aux notifications d'être envoyées à nouveau.
- **Authentication** : Nécessite une session valide et un jeton CSRF
- **Response** :

  ```json
  {
    "message": "Overdue backup notification timestamps cleared successfully"
  }
  ```

- **Réponses en cas d'erreur** :
  - `500` : Échec de l'effacement des horodatages de Sauvegarde en retard
- **Notes** :
  - Efface tous les horodatages de notification de Sauvegarde en retard
  - Permet aux notifications d'être envoyées à nouveau
  - Utile pour tester le Système de notifications
