# Homepage-Integration (optional) {/* #homepage-integration-optional */}

[Homepage](https://gethomepage.dev/) ist eine anpassbare Dashboard-Anwendung. Um **duplistatus** in Homepage zu integrieren, fügen Sie Ihrer `services.yaml`-Datei ein Widget unter Verwendung des [Custom API widget type](https://gethomepage.dev/widgets/services/customapi/) hinzu.

## Zusammenfassungs-Widget {/* #summary-widget */}

Dieses Widget zeigt allgemeine Backup-Statistiken auf Ihrem Homepage-Dashboard an.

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

**Widget-Anzeige:**

![Homepage-Zusammenfassungs-Widget](/img/homepage-summary.png)

## Widget für Backup-Informationen {/* #last-backup-information-widget */}

Dieses Widget zeigt die letzten Backup-Informationen für einen bestimmten Computer an.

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

**Widget-Anzeige:**

![Homepage-Widget für das letzte Backup](/img/homepage-lastbackup.png)

## Konfigurationshinweise {/* #configuration-notes */}

- Ersetzen Sie `your-server` durch die IP-Adresse oder den Hostname Ihres Servers.
- Passen Sie `refreshInterval` nach Bedarf an (in Millisekunden).
- Ersetzen Sie Leerzeichen in Computernamen durch `%20` in der URL (z. B. wird `Test Machine 1` zu `Test%20Machine%201`).
- Die `scale`-Werte konvertieren Bytes in lesbarere Einheiten (GB, MB).
- Verwenden Sie einen API-Schlüssel mit **Lesen**-Bereich, wenn [API-Schlüssel](settings/api-keys-settings.md) erforderlich sind. Lassen Sie `?api_key=` weg, wenn Schlüssel optional sind. Ein auf eine Servergruppe beschränkter Leseschlüssel zählt nur die Server dieser Gruppe. Eine URL für das letzte Backup eines Servers außerhalb der Gruppe sieht genauso aus wie ein fehlender Server.
- Wenn die [IP-Zulassungsliste](settings/ip-allowlist-settings.md) für externe APIs aktiviert ist, fügen Sie den Homepage-Host hinzu.
