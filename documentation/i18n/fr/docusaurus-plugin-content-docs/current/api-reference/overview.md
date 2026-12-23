# Aperçu de l'API {/* #api-overview */}

Ce document décrit tous les points de terminaison d'API disponibles pour l'application duplistatus. L'API suit les principes RESTful et fournit des capacités complètes de Surveillance des sauvegardes, de gestion des notifications et d'administration du Système.

## Structure de l'API {/* #api-structure */}

Pour une référence rapide de Tout les points de terminaison, voir la [Liste des points de terminaison de l'API](api-endpoint-list).

L'API est organisée en groupes logiques :
- [**API externes**](external-apis) : Données récapitulatives, dernier état de la sauvegarde et Téléverser de données de sauvegarde depuis duplicati
- [**Opérations principales**](core-operations) : Données du tableau de bord, gestion du Serveur et Informations de sauvegarde détaillées
- [**Données de graphique**](chart-data-apis) : Données chronologiques agrégées et spécifiques au serveur pour la visualisation et l'analyse
- [**Gestion de la configuration**](configuration-apis) : E-mail, notification, Paramètres de sauvegarde et configuration du Système
- [**Système de notification**](notification-apis) : Test de notification, Vérifier de Sauvegarde en retard et gestion des notifications
- [**Services Cron**](cron-service-apis) : Gestion des services Cron
- [**Surveillance et santé**](monitoring-apis) : Vérifier de santé et surveillance de l'état
- [**Administration**](administration-apis) : Maintenance de la base de données, opérations de nettoyage et gestion du Système
- [**Gestion de session**](session-management-apis) : Gestion de session et création de session
- [**Authentification et sécurité**](authentication-security) : Authentification et sécurité

Pour une référence rapide de Tout les points de terminaison, voir la [Liste des points de terminaison de l'API](api-endpoint-list).

## Format de réponse {/* #response-format */}

Toutes les réponses de l'API sont renvoyées au format JSON avec des modèles de gestion des erreurs cohérents. Les réponses réussies incluent généralement un champ `status`, tandis que les réponses d'Erreur incluent des champs `error` et `message`.

---

## Gestion des erreurs {/* #error-handling */}

Tous les points de terminaison suivent un modèle de gestion des erreurs cohérent :

- **400 Bad Request** : Données de requête non valides ou champs requis manquants
- **401 Unauthorized** : Session non valide ou manquante, session Expiré ou échec de la validation du jeton CSRF
- **403 Forbidden** : Opération non autorisée (par exemple, suppression de sauvegarde en production) ou échec de la validation du jeton CSRF
- **404 Not Found** : Ressource introuvable
- **409 Conflict** : Données en double (pour les points de terminaison de Téléverser)
- **413 Payload Too Large** : Le corps `/api/upload` dépasse la limite de Taille configurée
- **429 Too Many Requests** : Limite de débit de Téléverser, d'API de Lecture ou d'échec d'authentification dépassée
- **500 Internal server error** : Erreurs côté serveur avec des Message d'erreur détaillés
- **503 Service Unavailable** : Échec de Vérifier de santé, problèmes de connexion à la base de données ou service cron Indisponible

Les réponses d'Erreur incluent :
- `error` : Message d'erreur lisible par l'homme
- `message` : Détails techniques de l'Erreur (en mode développement)
- `stack` : Trace de la pile d'Erreur (en mode développement)
- `timestamp` : Quand l'Erreur s'est produite

## Remarques sur les types de données {/* #data-type-notes */}

### Tableaux de messages {/* #message-arrays */}
Les champs `messages_array`, `warnings_array` et `errors_array` sont stockés sous forme de chaînes JSON dans la base de données et renvoyés sous forme de tableaux dans les réponses de l'API. Ceux-ci contiennent les messages de journal réels, les Avertissements et les Erreurs des opérations de sauvegarde duplicati.

### Sauvegardes disponibles {/* #available-backups */}
Le champ `available_backups` contient les horodatages des versions de sauvegarde (au format ISO) extraits du journal pour cette exécution. Il reflète ce que duplicati a signalé à ce moment-là et ne vérifie pas si ces versions peuvent encore être restaurées. Si le rapport n'incluait pas les lignes de journal pertinentes, la liste détaillée est Indisponible.

### Champs de Durée {/* #duration-fields */}
- `duration` : Format lisible par l'humain (par ex. « 00:38:31 »)
- `duration_seconds` : Durée brute en secondes
- `durationInMinutes` : Durée convertie en minutes pour les besoins des graphiques

### Champs de Taille du fichier {/* #file-size-fields */}
Tout champ de taille du fichier est renvoyé en octets sous forme numérique, et non sous forme de chaîne formatée. Il incombe au frontend de les convertir dans des formats lisibles par l'humain (Ko, Mo, Go, etc.).

<br/>

:::caution
 N'exposez pas le Serveur **duplistatus** à l'internet public. Utilisez-le dans un réseau sécurisé 
(par exemple, un réseau local protégé par un pare-feu).

Exposer l'interface **duplistatus** à l'internet public
 sans mesures de sécurité appropriées pourrait conduire à un accès non autorisé.
:::
