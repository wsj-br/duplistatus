# Données du graphique {/* #chart-data */}

## Obtenir les données agrégées du graphique - `/api/chart-data/aggregated` {/* #get-aggregated-chart-data---apichart-dataaggregated */}
- **Endpoint** : `/api/chart-data/aggregated`
- **Méthode** : GET
- **Description** : Récupère les données agrégées du graphique avec un filtrage par plage de dates (facultatif).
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
  - Quand startDate et endDate sont omis, les 3 derniers mois sont renvoyés (la plage la plus large du graphique du tableau de bord)
  - Valide le format de date avant le traitement
  - Renvoie les données agrégées pour Tous les serveurs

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
