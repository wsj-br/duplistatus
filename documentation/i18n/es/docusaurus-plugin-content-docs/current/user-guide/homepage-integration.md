# Integración con Homepage (opcional) {/* #homepage-integration-optional */}

[Homepage](https://gethomepage.dev/) es una aplicación de panel personalizable. Para integrar **duplistatus** con Homepage, añada un widget a su archivo `services.yaml` utilizando el [tipo de widget de API personalizada](https://gethomepage.dev/widgets/services/customapi/).

## Widget de resumen {/* #summary-widget */}

Este widget muestra las estadísticas de la copia de seguridad generales en su panel de Homepage.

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

**Visualización del widget:**

![Widget de resumen de Homepage](/img/homepage-summary.png)

## Widget de Información de la copia de seguridad {/* #last-backup-information-widget */}

Este widget muestra la información de la última copia de seguridad de una máquina específica.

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

**Visualización del widget:**

![Widget de última copia de seguridad de Homepage](/img/homepage-lastbackup.png)

## Notas de configuración {/* #configuration-notes */}

- Sustituya `your-server` por la dirección IP o el nombre de host de su servidor.
- Ajuste el `refreshInterval` según sea necesario (en milisegundos).
- Sustituya los espacios en los nombres de las máquinas por `%20` en la URL (por ejemplo, `Test Machine 1` se convierte en `Test%20Machine%201`).
- Los valores de `scale` convierten los bytes a unidades más legibles (GB, MB).
- Utilice una clave API con ámbito de **lectura** cuando se requieran [Claves API](settings/api-keys-settings.md). Omita `?api_key=` cuando las claves sean opcionales. Una clave de lectura limitada a un grupo de servidores solo contabiliza los servidores de ese grupo. Una URL de última copia de seguridad para un servidor fuera del grupo tiene el mismo aspecto que un servidor inexistente.
- Si la [Lista blanca de IP de API externa](settings/ip-allowlist-settings.md) está habilitada, incluya el host de Homepage.
