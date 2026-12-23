# Gestion de session {/* #session-management */}

## Créer une session - `/api/session` {/* #create-session---apisession */}
- **Endpoint** : `/api/session`
- **Méthode** : POST
- **Description** : Crée une session non authentifiée. Utilisez [le flux de connexion](authentication-security.md#session-management) pour authentifier un utilisateur.
- **Réponse** :

  ```json
  {
    "sessionId": "session-id-string",
    "message": "Session created successfully"
  }
  ```

- **Réponses en cas d'erreur** :
  - `500` : Échec de la création de la session
- **Notes** :
  - Définit le cookie hérité HTTP-only `session` avec un Âge maximum de 90 jours
  - N'accorde pas l'accès aux endpoints qui nécessitent un utilisateur connecté

## Valider une session - `/api/session` {/* #validate-session---apisession */}
- **Endpoint** : `/api/session`
- **Méthode** : GET
- **Description** : Valide une session existante. Cela ne permet pas de Vérifier si un utilisateur est connecté ; utilisez `GET /api/auth/me` pour cela.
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

## Supprimer une session - `/api/session` {/* #delete-session---apisession */}
- **Endpoint** : `/api/session`
- **Méthode** : DELETE
- **Description** : Invalide la session Actuel. Pour une Déconnexion de compte normale, utilisez [`POST /api/auth/logout`](authentication-security.md#logout---apiauthlogout).
- **Réponse** :

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **Réponses en cas d'erreur** :
  - `500` : Échec de la suppression de la session
- **Notes** :
  - Efface la session du Serveur et du client
  - Efface le cookie hérité `session`

## Obtenir un jeton CSRF - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint** : `/api/csrf`
- **Méthode** : GET
- **Description** : Obtient un jeton CSRF pour la session Actuel. Si aucun cookie de session n'est présent, cet endpoint crée une session de pré-connexion.
- **Réponse** :

  ```json
  {
    "token": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **Réponses en cas d'erreur** :
  - `500` : Échec de la génération du jeton CSRF
- **Notes** :
  - Ne nécessite pas d'Utilisateur connecté
  - Le jeton est lié à la session Actuel. Demandez-en un autre après que la connexion a créé une nouvelle session.
  - La réponse définit `sessionId` ; l'actualisation du cookie ne prolonge pas l'expiration côté Serveur d'une session existante.
