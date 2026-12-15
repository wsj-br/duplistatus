# Integração com Homepage (opcional) {/* #homepage-integration-optional */}

[Homepage](https://gethomepage.dev/) é um aplicativo de dashboard personalizável. Para integrar o **duplistatus** ao Homepage, adicione um widget ao seu arquivo `services.yaml` usando o [tipo de widget Custom API](https://gethomepage.dev/widgets/services/customapi/).

## Widget de resumo {/* #summary-widget */}

Este widget exibe estatísticas gerais de backup no seu dashboard do Homepage.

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

**Exibição do widget:**

![Widget de resumo do Homepage](/img/homepage-summary.png)

## Widget de Informações do backup mais recente {/* #last-backup-information-widget */}

Este widget exibe as informações do backup mais recente de uma máquina específica.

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

**Exibição do widget:**

![Widget de último backup do Homepage](/img/homepage-lastbackup.png)

## Notas de configuração {/* #configuration-notes */}

- Substitua `your-server` pelo endereço IP ou nome de host do seu servidor.
- Ajuste o `refreshInterval` conforme necessário (em milissegundos).
- Substitua espaços em nomes de máquinas por `%20` na URL (por exemplo, `Test Machine 1` torna-se `Test%20Machine%201`).
- Os valores de `scale` convertem bytes para unidades mais legíveis (GB, MB).
- Use uma chave de API com escopo de **leitura** quando [Chaves de API](settings/api-keys-settings.md) forem necessárias. Remova `?api_key=` quando as chaves forem opcionais. Uma chave de leitura limitada a um grupo de servidores contabiliza apenas os servidores desse grupo. Uma URL de último backup para um servidor fora do grupo parece o mesmo que um servidor ausente.
- Se a [lista de permissão de IP da API externa](settings/ip-allowlist-settings.md) estiver habilitada, inclua o host do Homepage.
