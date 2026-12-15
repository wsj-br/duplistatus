# Changements d'API incompatibles avec les versions précédentes {/* #backward-incompatible-api-changes */}

Ce document décrit les changements majeurs apportés aux points de terminaison d'API externes à travers les différentes versions de duplistatus. Les points de terminaison d'API externes sont ceux conçus pour être utilisés par d'autres applications et Intégrations (par exemple, l'intégration Homepage).

## Aperçu {/* #overview */}

Ce document couvre les changements majeurs apportés aux points de terminaison d'API externes qui affectent les intégrations, les scripts et les applications utilisant ces points de terminaison. Pour les points de terminaison d'API internes utilisés par l'interface web, les changements sont gérés automatiquement et ne nécessitent pas de mises à jour manuelles.

:::note
Les points de terminaison d'API externes sont maintenus pour assurer la compatibilité avec les versions précédentes lorsque cela est possible. Les changements majeurs ne sont introduits que lorsque cela est nécessaire pour des raisons de cohérence, de sécurité ou d'amélioration des fonctionnalités.
:::

## Changements spécifiques à la Version {/* #version-specific-changes */}

### Version 1.3.0 {/* #version-130 */}

**Aucun changement majeur sur les points de terminaison d'API externes**

### Version 1.2.1 {/* #version-121 */}

**Aucun changement majeur sur les points de terminaison d'API externes**

### Version 1.1.x {/* #version-11x */}

**Aucun changement majeur sur les points de terminaison d'API externes**

### Version 1.0.x {/* #version-10x */}

**Aucun changement majeur sur les points de terminaison d'API externes**

### Version 0.9.x {/* #version-09x */}

**Aucun changement majeur sur les points de terminaison d'API externes**

La version 0.9.x introduit l'authentification et exige que Tout les Utilisateurs effectuent une Connexion. Lors de la mise à niveau depuis la version 0.8.x :

1. **Authentification requise** : Tout les pages et points de terminaison d'API internes nécessitent désormais une authentification
2. **Compte Administration Par défaut** : Un compte Administration Par défaut est créé automatiquement :
   - Nom d'utilisateur : `admin`
   - Mot de passe : `Duplistatus09` (doit être modifié lors de la première Connexion)
3. **Invalidation de session** : Tout les sessions existantes sont invalidées
4. **Accès à l'API externe** : Les points de terminaison d'API externes (`/api/summary`, `/api/lastbackup`, `/api/lastbackups`, `/api/upload`) restent sans authentification pour la compatibilité avec les intégrations et duplicati

### Version 0.8.x {/* #version-08x */}

**Aucun changement majeur sur les points de terminaison d'API externes**

La version 0.8.x n'introduit aucun changement majeur sur les points de terminaison d'API externes. Les points de terminaison suivants restent inchangés :

- `/api/summary` - Structure de réponse inchangée
- `/api/lastbackup/{serverId}` - Structure de réponse inchangée
- `/api/lastbackups/{serverId}` - Structure de réponse inchangée
- `/api/upload` - Format de requête/réponse inchangé

#### Améliorations de sécurité {/* #security-enhancements */}

Bien qu'aucun changement majeur n'ait été apporté aux points de terminaison des API externes, la version 0.8.x inclut des améliorations de sécurité :

- **Protection CSRF** : La validation des jetons CSRF est appliquée pour les requêtes API modifiant l'état, mais les API externes restent compatibles
- **Sécurité des mots de passe** : Les points de terminaison de Mot de passe sont restreints à l'interface Utilisateur pour des raisons de sécurité

:::note
Ces améliorations de sécurité n'affectent pas les points de terminaison des API externes utilisés pour la lecture des données de Sauvegarde. Si vous utilisez des scripts Personnalisé avec des points de terminaison internes, ils pourraient nécessiter la gestion des jetons CSRF.
:::

### Version 0.7.x {/* #version-07x */}

La Version 0.7.x introduit plusieurs changements majeurs aux points de terminaison des API externes qui nécessitent des mises à jour des Intégrations externes.

#### Changements majeurs {/* #breaking-changes */}

##### Renommage de champs {/* #field-renaming */}

- `totalMachines` → `totalServers` dans le point de terminaison `/api/summary`
- `machine` → `server` dans les objets de réponse d'API
- `backup_types_count` → `backup_jobs_count` dans le point de terminaison `/api/lastbackups/{serverId}`

##### Changements de chemin de point de terminaison {/* #endpoint-path-changes */}

- Tout les points de terminaison d'API utilisant précédemment `/api/machines/...` utilisent désormais `/api/servers/...`
- Les noms de paramètres ont été modifiés de `machine_id` à `server_id` (l'encodage d'URL fonctionne toujours avec les deux)

#### Changements de structure de réponse {/* #response-structure-changes */}

La structure de réponse pour plusieurs points de terminaison a été mise à jour pour plus de cohérence :

##### `/api/summary` {/* #apisummary */}

**Avant (0.6.x et versions antérieures) :**

```json
{
  "totalMachines": 3,
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

**Après (0.7.x+) :**

```json
{
  "totalServers": 3,  // Changed from "totalMachines"
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

##### `/api/lastbackup/{serverId}` {/* #apilastbackupserverid */}

**Avant (0.6.x et versions antérieures) :**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

**Après (0.7.x+) :**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

##### `/api/lastbackups/{serverId}` {/* #apilastbackupsserverid */}

**Avant (0.6.x et versions antérieures) :**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_types_count": 2,  // Changed to "backup_jobs_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

**Après (0.7.x+) :**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_jobs_count": 2,  // Changed from "backup_types_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

## Étapes de migration {/* #migration-steps */}

Si vous effectuez une mise à niveau depuis une version antérieure à 0.7.x, suivez ces étapes :

1. **Mettre à jour les références de champ** : Remplacez toutes les références aux anciens noms de champ par les nouveaux
   - `totalMachines` → `totalServers`
   - `backup_types_count` → `backup_jobs_count`

2. **Mettre à jour les clés d'objet** : Remplacez `machine` par `server` dans l'analyse des réponses
   - Mettez à jour tout code accédant à `response.machine` vers `response.server`

3. **Mettre à jour les chemins de point de terminaison** : Changez tout point de terminaison utilisant `/api/machines/...` par `/api/servers/...`
   - Remarque : Les paramètres peuvent toujours accepter les anciens identifiants ; les chemins doivent être mis à jour

4. **Tester l'intégration** : Vérifiez que votre intégration fonctionne avec la nouvelle structure d'API
   - Tout tester les points de terminaison utilisés par votre application
   - Vérifiez que l'analyse des réponses gère correctement les nouveaux noms de champ

5. **Mettre à jour la documentation** : Mettez à jour toute documentation interne faisant référence à l'ancienne API
   - Mettez à jour les exemples d'API et les références aux noms de champ

## Compatibilité {/* #compatibility */}

### Compatibilité ascendante {/* #backward-compatibility */}

- **Version 1.2.1** : Entièrement compatible avec la structure d'API 1.1.x
- **Version 1.1.x** : Entièrement compatible avec la structure d'API 1.0.x
- **Version 1.0.x** : Entièrement compatible avec la structure d'API 0.9.x
- **Version 0.9.x** : Entièrement compatible avec la structure d'API 0.8.x
- **Version 0.8.x** : Entièrement compatible avec la structure d'API 0.7.x
- **Version 0.7.x** : Non compatible avec les versions antérieures à 0.7.x
  - Les anciens noms de champ ne fonctionneront pas
  - Les anciens chemins de point de terminaison ne fonctionneront pas

### Support futur {/* #future-support */}

- Les anciens noms de champ des versions antérieures à 0.7.x ne sont pas pris en charge
- Les anciens chemins de point de terminaison des versions antérieures à 0.7.x ne sont pas pris en charge
- Les versions futures conserveront la structure d'API Actuel sauf si des changements cassants sont nécessaires

## Résumé des points de terminaison d'API externes {/* #summary-of-external-api-endpoints */}

Les points de terminaison d'API externes suivants sont maintenus pour la compatibilité ascendante et restent non authentifiés :

| Point de terminaison | Méthode | Description | Changements cassants |
|----------|--------|-------------|------------------|
| `/api/summary` | GET | Résumé global sur les opérations de Sauvegarde | 0.7.x : `totalMachines` → `totalServers` |
| `/api/lastbackup/{serverId}` | GET | Dernière Sauvegarde pour un Serveur | 0.7.x : `machine` → `server` |
| `/api/lastbackups/{serverId}` | GET | Dernières sauvegardes pour Tout les Tâches de sauvegarde | 0.7.x : `machine` → `server`, `backup_types_count` → `backup_jobs_count` |
| `/api/upload` | POST | Téléverser les données de sauvegarde depuis duplicati | Aucun changement cassant |

## Besoin d'Aide ? {/* #need-help */}

Si vous avez besoin d'assistance pour mettre à jour votre intégration :

- **Référence de l'API** : Vérifier la [Référence de l'API](../api-reference/overview.md) pour la documentation actuelle des points de terminaison
- **API externes** : Voir [API externes](../api-reference/external-apis.md) pour une documentation détaillée des points de terminaison
- **Guide de migration** : Consulter le [Guide de migration](version_upgrade.md) pour des informations générales sur la migration
- **Notes de version** : Consulter les [Notes de version](../release-notes/0.8.x.md) spécifiques à la version pour un contexte supplémentaire
- **Support** : Ouvrir un ticket sur [GitHub](https://github.com/wsj-br/duplistatus/issues) pour obtenir de l'aide
