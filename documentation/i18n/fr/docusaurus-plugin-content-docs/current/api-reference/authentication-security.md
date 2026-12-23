# Authentification et sécurité {/* #authentication--security */}

Les API de l'application utilisent une authentification basée sur les sessions et protègent les écritures authentifiées avec des jetons CSRF. Les API externes utilisées par duplicati et Homepage n'utilisent ni sessions ni jetons CSRF. Elles peuvent nécessiter une clé d'API étendue, une Liste blanche IP, ou les deux. Aucune n'est requise Par défaut. `/api/upload` dispose également d'une limite de taille de corps et d'une limitation de débit configurables.

## Authentification basée sur les sessions {/* #session-based-authentication */}

Les requêtes GET protégées nécessitent un cookie de session authentifié, mais pas de jeton CSRF. Les écritures protégées nécessitent également un jeton CSRF. Une session authentifiée Expire 90 jours après la Connexion. L'activité et les rafraîchissements CSRF ne prolongent pas l'expiration côté Serveur. Le démarrage de la production et la Restaurer la base de données effacent les sessions existantes. La case à cocher **Se souvenir de moi** stocke uniquement le Nom d'utilisateur dans le navigateur.

### Session Management {/* #session-management */}
1. **Start a session**: GET `/api/csrf` pour obtenir un jeton et un cookie de session de pré-connexion.
2. **Log in**: POST les identifiants vers `/api/auth/login` avec le cookie et l'en-tête `X-CSRF-Token`. Conservez le nouveau cookie `sessionId` renvoyé par la Connexion.
3. **Use protected APIs**: Envoyez le nouveau cookie. Pour les écritures, récupérez un jeton depuis `/api/csrf` après la Connexion et incluez-le dans `X-CSRF-Token`.
4. **Check or end the session**: GET `/api/auth/me` pour l'Utilisateur authentifié, ou POST vers `/api/auth/logout` avec le cookie et le jeton pour se déconnecter.

### CSRF Protection {/* #csrf-protection */}
Pour les écritures protégées, passez le jeton pour la session Actuel dans l'en-tête `X-CSRF-Token`. Demandez un nouveau jeton après la Connexion car la Connexion remplace la session de pré-connexion.

### Protected Endpoints {/* #protected-endpoints */}
Exemples de routes d'API d'application authentifiées :

- **Gestion des serveurs** : `/api/servers/:id` (PATCH, DELETE), `/api/servers/:id/server-url` (PATCH), `/api/servers/:id/password` (PATCH, GET)
- **Groupes de serveurs** : `/api/server-groups` (GET, POST), plus [routes d'administration de groupe](administration-apis.md#server-groups---apiserver-groups)
- **Gestion de la configuration** : `/api/configuration/email` (GET, POST, DELETE), `/api/configuration/unified` (GET), `/api/configuration/ntfy` (GET), `/api/configuration/notifications` (GET, POST), `/api/configuration/backup-settings` (POST), `/api/configuration/templates` (POST), `/api/configuration/overdue-tolerance` (GET, POST), `/api/configuration/daily-summary` (GET, POST), `/api/configuration/daily-summary/send` (POST), `/api/configuration/daily-summary/retry` (POST), `/api/configuration/daily-summary/preview` (POST)
- **Système de notification** : `/api/notifications/test` (POST), `/api/notifications/preview` (POST), `/api/notification-channel-alerts` (GET, POST) - administrateur requis ; POST nécessite également un jeton CSRF
- **Cron Configuration**: `/api/cron-config` (GET, POST)
- **Cron Proxy**: `/api/cron/*` (GET, POST) - relaie les requêtes vers le service cron. POST nécessite un Administration. Le processus cron se lie à `127.0.0.1` Par défaut ; la modification des routes du service cron nécessite `X-Cron-Service-Secret` quand `CRON_SERVICE_SECRET` est défini.
- **Group Daily Summaries**: `/api/configuration/daily-summary/group-reports` (GET, POST), plus [group report administration routes](configuration-apis.md#group-summaries---apiconfigurationdaily-summarygroup-reports)
- **Chart Data**: `/api/chart-data/*` (GET)
- **Tableau de bord** : `/api/dashboard` (GET)
- **Détails du serveur** : `/api/servers` (GET), `/api/servers/:id` (GET), `/api/detail/:serverId` (GET)
- **Journal d'audit** : `/api/audit-log` (GET), `/api/audit-log/download` (GET), `/api/audit-log/filters` (GET), `/api/audit-log/retention` (PATCH), `/api/audit-log/cleanup` (POST) - Administration requise pour les opérations d'écriture
- **Gestion des utilisateurs** : `/api/users` (GET, POST, PATCH, DELETE) - Administration requise
- **Gestion de base de données** : `/api/database/backup` (GET), `/api/database/restore` (POST) - Administration requise
- **Journaux de l'application** : `/api/application-logs` (GET), `/api/application-logs/export` (GET) - Administration requise
- **Collection de sauvegarde** : `/api/backups/collect` (POST) - nécessite une session et un jeton CSRF
- **Configuration du serveur** : `/api/servers/setup` (POST) - nécessite une session d'administration et un jeton CSRF
- **Synchronisation du calendrier de sauvegarde** : `/api/backups/sync-schedule` (POST) - nécessite une session et un jeton CSRF
- **Vérifier en retard** : `/api/notifications/check-overdue` (POST) - nécessite une session et un jeton CSRF
- **Effacer les horodatages en retard** : `/api/notifications/clear-overdue-timestamps` (POST) - nécessite une session et un jeton CSRF

### Points de terminaison externes {/* #external-endpoints */}
Ces routes n'utilisent pas de cookies de session ni de CSRF. L'authentification est facultative et configurée dans les Paramètres :

- `/api/upload` - Téléverser des données de Sauvegarde depuis duplicati (clé avec Portée de téléversement, limites de Taille et de débit)
- `/api/lastbackup/:serverId` - État de la dernière Sauvegarde (clé avec Portée de Lecture)
- `/api/lastbackups/:serverId` - État des dernières sauvegardes (clé avec Portée de Lecture)
- `/api/summary` - Données récapitulatives globales (clé avec Portée de Lecture)
- `/api/health` - Point de terminaison de Vérifier de santé (Jamais de clé ; sonde SQLite légère ; limite de débit par IP)
- `/api/ping` - Sonde de connectivité (Jamais de clé ; limite de débit par IP)

Quand **Require API keys** est Désactivé, les quatre premières routes acceptent les requêtes avec ou sans clé : une clé valide avec la bonne Portée est enregistrée ; une clé incorrecte est ignorée. Quand l'option est Activé, elles renvoient `401` sans clé valide et `403` quand la Portée de la clé ne correspond pas. `/api/health` et `/api/ping` n'utilisent Jamais de clés. Voir [Clés API](../user-guide/settings/api-keys-settings.md) et [Liste blanche IP](../user-guide/settings/ip-allowlist-settings.md).

### Usage Example (Session + CSRF) {/* #usage-example-session--csrf */}
Pour une requête de même origine après la Connexion, le navigateur envoie automatiquement le cookie de session :

```typescript
const csrfResponse = await fetch('/api/csrf');
if (!csrfResponse.ok) throw new Error('Could not get a CSRF token');
const { token } = await csrfResponse.json();

const response = await fetch('/api/server-groups', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': token
  },
  body: JSON.stringify({ name: 'Office' })
});
if (!response.ok) throw new Error('Could not create the group');
```

## Points de terminaison d'authentification {/* #authentication-endpoints */}

### Connexion - `/api/auth/login` {/* #login---apiauthlogin */}
- **Endpoint** : `/api/auth/login`
- **Méthode** : POST
- **Description** : Authentifie un utilisateur et crée une session. Prend en charge le verrouillage du compte après des tentatives infructueuses et les exigences de changement de mot de passe.
- **Authentication**: Envoyez le cookie de session de pré-connexion et le jeton CSRF depuis `/api/csrf`. Aucun Utilisateur connecté n'est requis.
- **Request Body**:

  ```json
  {
    "username": "admin",
    "password": "password123"
  }
  ```

- **Réponse** (succès) :

  ```json
  {
    "success": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "keyChanged": false
  }
  ```

- **Réponses d'erreur** : Tout les réponses d'erreur incluent `error` (message en anglais) et `errorCode` (code stable pour la traduction côté client).
  - `400` : Nom d'utilisateur ou mot de passe manquant — `errorCode: "REQUIRED_CREDENTIALS"`
  - `401` : Nom d'utilisateur ou mot de passe incorrect — `errorCode: "INVALID_CREDENTIALS"`
  - `403` : Compte verrouillé en raison d'un trop grand nombre de tentatives de connexion ayant échoué — `errorCode: "ACCOUNT_LOCKED"` (inclut `lockedUntil`, `minutesRemaining`)
  - `500` : Erreur interne du serveur — `errorCode: "INTERNAL_ERROR"`
  - `503` : Base de données non prête — `errorCode: "DATABASE_NOT_READY"`
- **Notes** :
  - Le compte est verrouillé après 5 tentatives de connexion ayant échoué pendant 15 minutes
  - Les tentatives de connexion ayant échoué sont suivies et consignées
  - La connexion remplace la session pré-connexion et définit un nouveau cookie `sessionId` avec un Âge maximum de 90 jours
  - Si l'Utilisateur a l'indicateur `mustChangePassword` défini, il doit être redirigé vers la Page Changer le mot de passe
  - Tout les tentatives de connexion (réussies et ayant échoué) sont consignées dans le Journal d'audit

### Déconnexion - `/api/auth/logout` {/* #logout---apiauthlogout */}
- **Endpoint** : `/api/auth/logout`
- **Méthode** : POST
- **Description** : Déconnecte l'utilisateur actuel et détruit sa session.
- **Authentification** : Nécessite une session valide et un jeton CSRF
- **Réponse** (succès) :

  ```json
  {
    "success": true,
    "message": "Logged out successfully",
    "successCode": "LOGGED_OUT"
  }
  ```

- **Réponses d'erreur** : Incluent `error` et `errorCode` pour la traduction côté client.
  - `400` : Aucune session active — `errorCode: "NO_ACTIVE_SESSION"`
  - `500` : Erreur interne du serveur — `errorCode: "INTERNAL_ERROR"`
- **Notes** :
  - Le cookie de session est effacé dans la réponse
  - La déconnexion est enregistrée dans le Journal d'audit
  - La session est immédiatement invalidée

### Obtenir l'utilisateur actuel - `/api/auth/me` {/* #get-current-user---apiauthme */}
- **Endpoint** : `/api/auth/me`
- **Méthode** : GET
- **Description** : Renvoie les informations de l'utilisateur authentifié actuel, ou indique si aucun utilisateur n'est connecté.
- **Authentification** : Nécessite une session valide (mais aucun utilisateur connecté requis)
- **Réponse** (authentifié) :

  ```json
  {
    "authenticated": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "preferences": {
      "uiLocale": "en-GB",
      "theme": "system"
    }
  }
  ```

- **Réponse** (non authentifié) :

  ```json
  {
    "authenticated": false,
    "user": null
  }
  ```

- **Réponses d'erreur** : Incluez `error` et `errorCode` pour la traduction côté client.
  - `500` : Erreur interne du serveur — `errorCode: "INTERNAL_ERROR"`
- **Notes** :
  - Peut être appelé sans utilisateur connecté (renvoie `authenticated: false`)
  - Utile pour vérifier l'état de l'authentification lors du chargement de la page
  - Lorsqu'on est connecté, `preferences` est l'objet d'affichage et de langue enregistré, ou `null` si l'utilisateur n'a pas encore enregistré de préférences

### Mettre à jour les préférences de l'Utilisateur - `/api/user/preferences` {/* #update-user-preferences---apiuserpreferences */}
- **Endpoint** : `/api/user/preferences`
- **Method** : PATCH
- **Description** : Met à jour les préférences d'affichage et de Langue pour l'utilisateur connecté. Les champs Inconnu sont ignorés. Les champs connus non valides sont rejetés.
- **Authentification** : nécessite une session connectée et un jeton CSRF
- **Corps de la requête** (Partiel) :

  ```json
  {
    "uiLocale": "de",
    "theme": "dark",
    "formatLocale": "en-GB"
  }
  ```

- **Réponse** (succès) :

  ```json
  {
    "preferences": {
      "uiLocale": "de",
      "theme": "dark",
      "formatLocale": "en-GB"
    }
  }
  ```

- **Réponses d'erreur** : Incluez `error` et `errorCode` pour la traduction côté client.
  - `400` : Préférences non valides — `errorCode: "PREFERENCES_INVALID"`
  - `401` : Authentification requise
  - `500` : Erreur interne du serveur — `errorCode: "INTERNAL_ERROR"`
- **Remarques** :
  - Lit et écrit uniquement la ligne de configuration `user.<userId>` de l'Utilisateur Actuel
  - Une ligne manquante est créée à partir des valeurs par défaut et des champs fournis

### Changer le mot de passe - `/api/auth/change-password` {/* #change-password---apiauthchange-password */}
- **Endpoint** : `/api/auth/change-password`
- **Méthode** : POST
- **Description** : Change le mot de passe de l'utilisateur authentifié actuel. Si `mustChangePassword` est défini, la vérification du mot de passe actuel est ignorée.
- **Authentification** : Nécessite une session valide et un jeton CSRF (utilisateur connecté requis)
- **Corps de la requête** :

  ```json
  {
    "currentPassword": "old-password",
    "newPassword": "new-secure-password"
  }
  ```

- `currentPassword` : Optionnel si `mustChangePassword` est vrai, requis sinon
  - `newPassword` : Requis, doit répondre aux exigences de la politique de mot de passe
- **Réponse** (succès) :

  ```json
  {
    "success": true,
    "message": "Password changed successfully",
    "successCode": "PASSWORD_CHANGED"
  }
  ```

- **Réponses d'erreur** : Incluent `error` et `errorCode` pour la traduction côté client. La violation de la politique peut inclure `validationErrors` (tableau de chaînes).
  - `400` : Nouveau mot de passe manquant — `errorCode: "NEW_PASSWORD_REQUIRED"`
  - `400` : Violation de la politique de mot de passe — `errorCode: "POLICY_NOT_MET"` (peut inclure `validationErrors`)
  - `400` : Le nouveau mot de passe est identique à l'actuel — `errorCode: "NEW_PASSWORD_SAME_AS_CURRENT"`
  - `401` : Le mot de passe actuel est incorrect — `errorCode: "CURRENT_PASSWORD_INCORRECT"`
  - `404` : Utilisateur introuvable — `errorCode: "USER_NOT_FOUND"`
  - `500` : Erreur interne du serveur — `errorCode: "INTERNAL_ERROR"`
- **Notes** :
  - Le nouveau mot de passe doit répondre aux exigences de la politique de mot de passe (longueur, complexité, etc.)
  - Si l'indicateur `mustChangePassword` est défini, la vérification du mot de passe actuel est ignorée
  - Après un changement de mot de passe réussi, l'indicateur `mustChangePassword` est effacé
  - Les changements de mot de passe sont enregistrés dans le Journal d'audit
  - Le nouveau mot de passe doit être différent du mot de passe actuel

### Vérifier si l'Administration doit effectuer un Changement de mot de passe - `/api/auth/admin-must-change-password` {/* #check-admin-must-change-password---apiauthadmin-must-change-password */}
- **Endpoint** : `/api/auth/admin-must-change-password`
- **Method** : GET
- **Description** : Vérifie si l'utilisateur administrateur doit changer son mot de passe. Cet endpoint est public (aucune authentification requise) car il renvoie uniquement un indicateur booléen.
- **Réponse** :

  ```json
  {
    "mustChangePassword": false
  }
  ```

- **Réponses d'erreur** :
  - `500` : Erreur interne du serveur (renvoie `mustChangePassword: false` en cas d'erreur pour éviter d'afficher une astuce en cas de problème de base de données)
- **Notes** :
  - Point de terminaison public, aucune authentification requise
  - Renvoie `false` si l'Utilisateur administrateur n'existe pas
  - Utilisé pour déterminer si l'astuce de changement de Mot de passe doit être affichée
  - En cas d'erreur, renvoie `false` pour éviter d'afficher une astuce en cas de problème de base de données

### Obtenir la politique de mot de passe - `/api/auth/password-policy` {/* #get-password-policy---apiauthpassword-policy */}
- **Point de terminaison** : `/api/auth/password-policy`
- **Méthode** : GET
- **Description** : Renvoie la configuration Actuel de la politique de mot de passe. Ce point de terminaison est public (aucune authentification requise) car il est nécessaire pour la validation côté client.
- **Réponse** :

  ```json
  {
    "minLength": 8,
    "requireUppercase": true,
    "requireLowercase": true,
    "requireNumbers": true,
    "requireSpecialChars": false
  }
  ```

- **Réponses d'erreur** : Incluent `error` et `errorCode` pour la traduction côté client.
  - `500` : Échec de la récupération de la politique de mot de passe — `errorCode: "POLICY_RETRIEVE_FAILED"`
- **Notes** :
  - Point de terminaison public, aucune authentification requise
  - Utilisé par les composants frontend pour afficher les exigences de mot de passe et valider les mots de passe avant la soumission
  - La politique est configurée via des variables d'environnement (`PWD_ENFORCE`, `PWD_MIN_LEN`)
  - La Vérifier de mot de passe Par défaut (empêchant l'utilisation du mot de passe administrateur par défaut) est toujours appliquée indépendamment des Paramètres de politique

### Codes d'erreur et de Succès de l'API d'authentification (i18n) {/* #auth-api-error-and-success-codes-i18n */}

Les points de terminaison d'authentification renvoient un `errorCode` Stable (et, en cas de Succès, `successCode`) en plus du champ `error` ou `message` lisible par l'homme. Les valeurs `error` et `message` sont en anglais. Les clients doivent utiliser les codes pour rechercher des chaînes localisées afin que l'interface utilisateur affiche les Messages dans la Langue sélectionnée par l'utilisateur.

| Point de terminaison | Code de Succès | Codes d'Erreur |
|----------|--------------|-------------|
| `/api/auth/login` | — | `REQUIRED_CREDENTIALS`, `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `DATABASE_NOT_READY`, `INTERNAL_ERROR` |
| `/api/auth/logout` | `LOGGED_OUT` | `NO_ACTIVE_SESSION`, `INTERNAL_ERROR` |
| `/api/auth/me` | — | `INTERNAL_ERROR` |
| `/api/user/preferences` | — | `PREFERENCES_INVALID`, `INTERNAL_ERROR` |
| `/api/auth/change-password` | `PASSWORD_CHANGED` | `NEW_PASSWORD_REQUIRED`, `POLICY_NOT_MET`, `USER_NOT_FOUND`, `CURRENT_PASSWORD_INCORRECT`, `NEW_PASSWORD_SAME_AS_CURRENT`, `INTERNAL_ERROR` |
| `/api/auth/password-policy` | — | `POLICY_RETRIEVE_FAILED` |

### Réponses d'erreur {/* #error-responses */}
- `401 Unauthorized` : Session invalide ou manquante, session Expiré, ou échec de la validation du jeton CSRF
- `403 Forbidden` : Échec de la validation du jeton CSRF ou opération non autorisée

:::caution
 N'exposez pas le Serveur **duplistatus** à l'internet public. Utilisez-le dans un réseau sécurisé 
(par exemple, un réseau local protégé par un pare-feu).

Exposer l'interface **duplistatus** à l'internet public
 sans mesures de sécurité appropriées pourrait conduire à un accès non autorisé.
:::
