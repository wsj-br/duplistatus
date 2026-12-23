# Gestion du service Cron {/* #cron-service-management */}

## Obtenir la configuration Cron - `/api/cron-config` {/* #get-cron-configuration---apicron-config */}
- **Endpoint** : `/api/cron-config`
- **Méthode** : GET
- **Description** : Récupère la configuration actuelle du service cron.
- **Authentication** : Nécessite une session valide et un jeton CSRF
- **Response** :

  ```json
  {
    "cronExpression": "*/10 * * * *",
    "enabled": true
  }
  ```

- **Réponses en cas d'Erreur** :
  - `500` : Échec de récupération de la configuration cron
- **Notes** :
  - Renvoie la configuration actuelle du service cron
  - Inclut l'expression cron et le statut Activé
  - Utilisé pour la gestion du service cron

## Mettre à jour la configuration Cron - `/api/cron-config` {/* #update-cron-configuration---apicron-config */}
- **Endpoint** : `/api/cron-config`
- **Méthode** : POST
- **Description** : Met à jour la configuration du service cron.
- **Authentication**: Nécessite une session valide et un jeton CSRF
- **Request Body**:

  ```json
  {
    "interval": "10min"
  }
  ```

- **Réponse** :

  ```json
  {
    "success": true
  }
  ```

- **Intervalles disponibles** : `"disabled"`, `"1min"`, `"5min"`, `"10min"`, `"15min"`, `"20min"`, `"30min"`, `"1hour"`, `"2hours"`
- **Réponses en cas d'Erreur** :
  - `400` : L'intervalle est requis
  - `500` : Échec de la mise à jour de la configuration cron
- **Notes** :
  - Met à jour la configuration du service cron
  - Valide l'intervalle par rapport aux options autorisées
  - Affecte la fréquence de Vérifier Sauvegarde en retard

## Proxy du service Cron - `/api/cron/*` {/* #cron-service-proxy---apicron */}
- **Endpoint** : `/api/cron/*`
- **Méthode** : GET, POST
- **Description** : Proxy pour les requêtes vers le service cron. Cet endpoint transfère Tout les requêtes vers le service cron s'exécutant sur un Port séparé.
- **Authentification** : Nécessite une session valide et un jeton CSRF. GET est autorisé pour les Utilisateurs authentifiés ; POST (démarrer/arrêter/déclencher/recharger) nécessite un administrateur.
- **Paramètres** :
  - `*` : Tout chemin qui sera transféré au service cron
- **Réponse** : Dépend de l'endpoint du service cron accédé
- **Réponse en cas d'Erreur** (503) :

  ```json
  {
    "error": "Cron service is not running",
    "message": "The cron service is not available. Please start it with: npm run cron:start"
  }
  ```

- **Notes** :
  - Transmet les requêtes au service cron sur `127.0.0.1`
  - Transfère `CRON_SERVICE_SECRET` en tant que `X-Cron-Service-Secret` lorsqu'il est défini
  - Renvoie 503 si le service cron n'est pas disponible
  - Prend en charge les méthodes GET et POST
  - Utilisé pour la gestion du service cron depuis l'interface web
  - `POST /trigger/daily-summary-dispatch` est rejeté par le service cron ; utilisez `/api/configuration/daily-summary/send` à la place
  - `POST /trigger/database-compact` exécute immédiatement le compactage hebdomadaire (sauvegardes/serveurs orphelins, paramètres de notification et lignes de préférences utilisateur restantes, plus SQLite `VACUUM`)
