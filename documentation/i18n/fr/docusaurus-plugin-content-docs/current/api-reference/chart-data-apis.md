# Données du graphique {/* #chart-data */}

## Obtenir les données de graphique agrégées - `/api/chart-data/aggregated` {/* #get-aggregated-chart-data---apichart-dataaggregated */}
- **Endpoint** : `/api/chart-data/aggregated`
- **Méthode** : GET
- **Description** : Récupère les données de graphique agrégées sur l'ensemble des serveurs visibles par l'utilisateur connecté.
- **Authentification** : Nécessite une session authentifiée. Aucun jeton CSRF n'est requis pour cette requête GET.
- **Paramètres de requête** :
  - `startDate` (facultatif) : Date de début pour le filtrage (format ISO)
  - `endDate` (facultatif) : Date de fin pour le filtrage (format ISO)
  - `group` (facultatif) : Un ID de groupe de serveurs, `ungrouped`, ou `all`. Omettez-le ou utilisez `all` pour inclure tous les serveurs visibles. Un groupe demandé manquant ou inaccessible renvoie un tableau vide.
- **Réponse** :

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Réponses d'erreur** :
  - `400` : Date invalide
  - `401` : Session authentifiée manquante ou invalide
  - `500` : Erreur de serveur lors de la récupération des données de graphique
- **Notes** :
  - La date de début par défaut est il y a 90 jours ; la date de fin par défaut est maintenant.
  - Le paramètre `group` utilise les mêmes règles de visibilité que les [données du tableau de bord](core-operations.md#get-dashboard-data-consolidated---apidashboard).

## Obtenir les données du graphique du serveur - `/api/chart-data/server/:serverId` {/* #get-server-chart-data---apichart-dataserverserverid */}
- **Endpoint** : `/api/chart-data/server/:serverId`
- **Méthode** : GET
- **Description** : Récupère les données du graphique pour un Serveur spécifique avec un filtrage par plage de dates (facultatif).
- **Paramètres** :
  - `serverId` : l'identifiant du serveur
- **Paramètres de requête** :
  - `startDate` (facultatif) : Date de début pour le filtrage (format ISO)
  - `endDate` (facultatif) : Date de fin pour le filtrage (format ISO)
- **Réponse** :

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Réponses d'erreur** :
  - `400` : Date invalide
  - `500` : Erreur lors de la récupération des données du graphique sur le serveur
- **Notes** :
  - Prend en charge le filtrage par plage de dates avec les paramètres startDate et endDate
  - Valide le format de date avant le traitement
  - Renvoie les données du graphique pour un serveur spécifique

## Obtenir les données du graphique de la sauvegarde du serveur - `/api/chart-data/server/:serverId/backup/:backupName` {/* #get-server-backup-chart-data---apichart-dataserverserveridbackupbackupname */}
- **Endpoint** : `/api/chart-data/server/:serverId/backup/:backupName`
- **Méthode** : GET
- **Description** : Récupère les données du graphique pour un Serveur et une Sauvegarde spécifiques avec un filtrage par plage de dates (facultatif).
- **Paramètres** :
  - `serverId` : l'identifiant du serveur
  - `backupName` : le Nom de la sauvegarde (encodé en URL)
- **Paramètres de requête** :
  - `startDate` (facultatif) : Date de début pour le filtrage (format ISO)
  - `endDate` (facultatif) : Date de fin pour le filtrage (format ISO)
- **Réponse** :

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Réponses d'erreur** :
  - `400` : Date invalide
  - `500` : Erreur lors de la récupération des données du graphique sur le serveur
- **Notes** :
  - Prend en charge le filtrage par plage de dates avec les paramètres startDate et endDate
  - Valide le format de date avant le traitement
  - Renvoie les données du graphique pour une combinaison spécifique de serveur et de sauvegarde
  - Le Nom de la sauvegarde doit être encodé en URL
