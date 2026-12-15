# Intégration Homepage (facultatif) {/* #homepage-integration-optional */}

[Homepage](https://gethomepage.dev/) est une application de tableau de bord personnalisable. Pour intégrer **duplistatus** à Homepage, ajoutez un widget à votre fichier `services.yaml` en utilisant le [type de widget API personnalisé](https://gethomepage.dev/widgets/services/customapi/).

## Widget de résumé {/* #summary-widget */}

Ce widget affiche les statistiques de sauvegarde globales sur votre tableau de bord Homepage.

```yaml
- Dashboard:
    icon: mdi-cloud-upload
    href: http://your-server:9666/
    widget:
      type: customapi
      url: http://your-server:9666/api/summary?api_key=YOUR_READ_KEY
      display: list
      refreshInterval: 60000
      mappings:
        - field: totalServers
          label: Servers
        - field: totalBackups
          label: Backups received
        - field: secondsSinceLastBackup
          label: Last backup
          format: duration
        - field: totalBackupSize
          label: Backed up size
          format: number
          scale: 0.000000001
          suffix: GB
        - field: totalStorageUsed
          label: Storage used
          format: number
          scale: 0.000000001
          suffix: GB
        - field: totalUploadedSize
          label: Uploaded size
          format: number
          scale: 0.000000001
          suffix: GB
```

**Affichage du widget :**

![Widget de résumé Homepage](/img/homepage-summary.png)

## Widget Informations de sauvegarde {/* #last-backup-information-widget */}

Ce widget affiche les informations de la dernière sauvegarde pour une machine spécifique.

```yaml
- Test Machine 1:
    icon: mdi-test-tube
    widget:
      type: customapi
      url: http://your-server:9666/api/lastbackup/Test%20Machine%201?api_key=YOUR_READ_KEY
      display: list
      refreshInterval: 60000
      mappings:
        - field: latest_backup.name
          label: Backup name
        - field: latest_backup.status
          label: Result
        - field: latest_backup.date
          label: Date
          format: relativeDate
        - field: latest_backup.duration
          label: Duration
        - field: latest_backup.uploadedSize
          label: Bytes Uploaded
          format: number
          scale: 0.000001
          suffix: MB
        - field: latest_backup.backup_list_count
          label: Versions
```

**Affichage du widget :**

![Widget Dernière sauvegarde Homepage](/img/homepage-lastbackup.png)

## Notes de configuration {/* #configuration-notes */}

- Remplacez `your-server` par l'adresse IP ou le nom d'hôte de votre serveur.
- Ajustez le `refreshInterval` selon vos besoins (en millisecondes).
- Remplacez les espaces dans les noms de machines par `%20` dans l'URL (par exemple, `Test Machine 1` devient `Test%20Machine%201`).
- Les valeurs `scale` convertissent les octets en unités plus lisibles (Go, Mo).
- Utilisez une clé API avec une portée de **lecture** lorsque des [Clés API](settings/api-keys-settings.md) sont requises. Omettez `?api_key=` lorsque les clés sont facultatives. Une clé de lecture limitée à un seul groupe de serveurs ne comptabilise que les serveurs de ce groupe. Une URL de dernière sauvegarde pour un serveur hors du groupe apparaît de la même manière qu'un serveur manquant.
- Si la [liste blanche IP de l'API externe](settings/ip-allowlist-settings.md) est activée, incluez l'hôte Homepage.
