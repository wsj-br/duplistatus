# Gestion de session {/* #session-management */}

## Créer une session - `/api/session` {/* #create-session---apisession */}
- **Endpoint** : `/api/session`
- **Méthode** : POST
- **Description** : Crée une nouvelle session pour l'utilisateur.
- **Réponse** :

  ```json
  {
    "sessionId": "session-id-string",
    "message": "Session created successfully"
  }
  ```

- **Réponses d'erreur** :
  - `500` : Échec de la création de la session
- **Notes** :
  - Crée une nouvelle session avec une expiration de 24 heures
  - Définit un cookie de session HTTP-only
  - Requis pour accéder aux points de terminaison protégés

## Valider une session - `/api/session` {/* #validate-session---apisession */}
- **Endpoint** : `/api/session`
- **Méthode** : GET
- **Description** : Valide une session existante.
- **Réponse** (valide) :

  ```json
  {
    "valid": true,
    "sessionId": "session-id-string"
  }
  ```

- **Réponse** (invalide) :

  ```json
  {
    "valid": false,
    "error": "No session cookie"
  }
  ```

- **Réponses d'erreur** :
  - `401` : Aucun cookie de session ou ID de session
  - `500` : Échec de la validation de la session
- **Notes** :
  - Vérifie si le cookie de session existe et est valide
  - Renvoie l'ID de session si valide

## Supprimer la session - `/api/session` {/* #delete-session---apisession */}
- **Endpoint** : `/api/session`
- **Method** : DELETE
- **Description** : Supprime la session Actuel (Déconnexion).
- **Réponse** :

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **Réponses d'erreur** :
  - `500` : Échec de la suppression de la session
- **Notes** :
  - Supprime la session du serveur et du client
  - Supprime le cookie de session

## Obtenir le jeton CSRF - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint** : `/api/csrf`
- **Méthode** : GET
- **Description** : Génère un jeton CSRF pour la session Actuel.
- **Réponse** :

  ```json
  {
    "csrfToken": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **Réponses d'erreur** :
  - `401` : Aucune session trouvée ou session invalide/expirée
  - `500` : Échec de la génération du jeton CSRF
- **Notes** :
  - Nécessite une session valide
  - Un jeton CSRF est requis pour tout changement d'état
  - Le jeton est lié à la session actuel
