# Surveillance et santé {/* #monitoring--health */}

## Vérifier l'état - `/api/health` {/* #health-check---apihealth */}
- **Point de terminaison** : `/api/health`
- **Méthode** : GET
- **Description** : Vérification de disponibilité légère pour l'application et la connexion SQLite. Le `HEALTHCHECK` Docker et la boucle d'attente du point d'entrée utilisent cette URL sur localhost.
- **Réponse** (sain) :

  ```json
  {
    "status": "healthy",
    "database": "connected",
    "basicConnection": true,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": true,
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Réponse** (dégradé) :

  ```json
  {
    "status": "degraded",
    "database": "unavailable",
    "basicConnection": false,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": false,
    "connectionHealthError": "Database connection test failed",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Réponse d'erreur** (503) :

  ```json
  {
    "status": "unhealthy",
    "error": "Database connection failed",
    "message": "Connection timeout",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Notes** :
  - Renvoie 200 lorsque l'initialisation est terminée et que `SELECT 1` réussit
  - Renvoie 503 lorsque l'initialisation ou la vérification de la connexion échoue
  - Ne liste pas les noms de table et n'exécute pas de requêtes de tableau de bord
  - Jamais ne nécessite de clé API
  - Quand la Liste blanche IP est Activé, l'IP du client doit être une adresse de bouclage ou figurer sur la liste CIDR d'Administration ou externe (`403` `IP_NOT_ALLOWED` sinon)
  - Les clients hors bouclage sont limités en débit (`429` `PROBE_RATE_LIMITED`, 30/minute et 120/heure). Le bouclage (`127.0.0.1`, `::1`) n'est jamais limité

## Sonde de connectivité - `/api/ping` {/* #connectivity-probe---apiping */}
- **Point de terminaison** : `/api/ping`
- **Méthode** : GET
- **Description** : Réponse `{ "ok": true }` minuscule utilisée par la vérification de connectivité du tableau de bord (toutes les 30 secondes).
- **Réponse** :

  ```json
  {
    "ok": true
  }
  ```

- **Notes** :
  - Jamais ne nécessite de clé API ou de cookie de session
  - Même union de liste blanche et règles de bouclage que `/api/health`
  - Les clients hors bouclage sont limités en débit (`429` `PROBE_RATE_LIMITED`, 60/minute et 600/heure)
