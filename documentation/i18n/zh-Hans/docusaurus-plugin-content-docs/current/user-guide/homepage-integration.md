# 主页集成（可选） {/* #homepage-integration-optional */}

[Homepage](https://gethomepage.dev/) 是一款可自定义的仪表板应用程序。要将 **duplistatus** 与 Homepage 集成，请使用 [Custom API widget type](https://gethomepage.dev/widgets/services/customapi/) 将小部件添加到您的 `services.yaml` 文件中。

## 摘要小部件 {/* #summary-widget */}

此小部件可在您的 Homepage 仪表板上显示整体备份统计信息。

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

**小部件显示：**

![Homepage 摘要小部件](/img/homepage-summary.png)

## 上次备份信息小部件 {/* #last-backup-information-widget */}

此小部件显示特定机器的上次备份信息。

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

**小部件显示：**

![Homepage 上次备份小部件](/img/homepage-lastbackup.png)

## 配置说明 {/* #configuration-notes */}

- 将 `your-server` 替换为您服务器的 IP 地址或主机名。
- 根据需要调整 `refreshInterval`（以毫秒为单位）。
- 将 URL 中机器名称的空格替换为 `%20`（例如，`Test Machine 1` 变为 `Test%20Machine%201`）。
- `scale` 值会将字节转换为更易读的单位（GB、MB）。
- 当需要 [API 密钥](settings/api-keys-settings.md) 时，请使用 **read** 范围的 API 密钥。当密钥为可选时，请删除 `?api_key=`。仅限于一个服务器组的读取密钥仅统计该组的服务器。组外服务器的上次备份 URL 与缺失服务器的显示相同。
- 如果启用了 [外部 API IP 白名单](settings/ip-allowlist-settings.md)，请包含 Homepage 主机。
