# 故障排除 {/* #troubleshooting */}

### 仪表板无法加载 {/* #dashboard-not-loading */}
- 检查容器是否正在运行：`docker ps`
- 验证端口 9666 是否可访问
- 检查容器日志：`docker logs duplistatus`
- 如果您正在使用反向代理，请检查反向代理日志以查找错误
- 如果您正在使用 IP 白名单，请检查 IP 白名单日志以查找错误

### 无备份数据 {/* #no-backup-data */}
- 验证 duplicati 配置
- 检查服务器之间的网络连通性
- 查看 duplistatus 日志以查找错误
- 确保备份作业正在运行
- 如果正在使用 API 密钥，请确保 API 密钥正确、范围正确且未过期（只读密钥无法上传）

### 通知无法正常工作 {/* #notifications-not-working */}
- 检查通知配置
- 验证 NTFY 服务器连通性（如果正在使用 NTFY）
- 测试通知设置
- 检查通知日志
- 如果您是管理员，请查看工具栏中的红色警报图标，并打开链接的电子邮件或 NTFY 设置页面。请参阅 [发送失败记录](delivery-failures.md)。

### 新备份未显示 {/* #new-backups-not-showing */}

如果您看到类似 `HTTP Response request failed for:` 和 `Failed to send message: System.Net.Http.HttpRequestException:` 的 duplicati 服务器警告，且仪表板或备份历史中未出现新备份：

- **检查 duplicati 配置**：确认 duplicati 已正确配置为向 **duplistatus** 发送 JSON。在 duplicati 2.0.9.106 及更高版本中，使用指向 `/api/upload` 的 `--send-http-json-urls`。在旧版 duplicati 中，使用带有 `--send-http-result-output-format=Json` 的 `--send-http-url`。请参阅 [duplicati 服务器配置](../installation/duplicati-server-configuration.md)。
- **检查网络连通性**：确保 duplicati 服务器可以连接到 **duplistatus** 服务器。确认端口正确（默认：`9666`）。
- **HTTP 401**：需要 API 密钥，且上传 URL 缺少有效的上传范围密钥。按照 [API 密钥](settings/api-keys-settings.md) 中的说明添加 `?api_key=`。
- **HTTP 403**：密钥范围错误（只读密钥无法上传），或者 duplicati 主机不在 [外部 API IP 白名单](settings/ip-allowlist-settings.md) 中。
- **HTTP 413**：JSON 报告大于上传大小限制（默认 5 MB）。降低 `--send-http-max-log-lines` 或在“设置”→“API 密钥”中提高限制。
- **HTTP 429**：超出了每个 IP 的上传速率限制。请等待 `Retry-After`，或者如果大量作业同时完成，请提高限制。
- **查看 duplicati 日志**：检查 duplicati 日志中的 HTTP 请求错误。
- **双重报告**：如果您还向 [Duplicati Monitoring](https://www.duplicati-monitoring.com/) 发送表单报告，则该服务产生的故障或 HTTP 500 错误可能会阻止 duplicati 向 **duplistatus** 发送 JSON 报告。表单 URL 会优先发送。请参阅 [向 duplistatus 和 Duplicati Monitoring 报告](../installation/duplicati-server-configuration.md#reporting-to-duplistatus-and-duplicati-monitoring)。

### 仪表板上的重复服务器 {/* #duplicate-servers-on-the-dashboard */}

如果同一服务器在仪表板上出现多次，这通常发生在 [收集备份日志](collect-backup-logs.md) 之后，或者在重新安装或升级 duplicati 服务器之后。

**原因：**

- **更改了 `machine_id`**：当您重新安装或升级 duplicati 时，服务器的 `machine_id` 可能会发生变化，此时 **duplistatus** 会将其视为新服务器。
- **duplicati API 错误**：在较新版本的 duplicati 中存在一个错误，某些 API 端点会混淆 `identity` ID 和 `machine_id`。这种不一致会导致 **duplistatus** 使用不同的 ID 注册同一台服务器，从而产生重复项。

**修复：**

1.  在 **duplicati 服务器**上，执行以下**其中一项**操作：
    - 编辑 `identity.txt` 和 `machineid.txt` 文件，使两个文件包含**相同**的 ID；或者
    - 打开 **duplicati → 设置 → 高级选项 → Machine-id** 并设置一个值（它是自动填充的——只需接受建议的值）。
2.  **重启** duplicati 服务器以使更改生效。
3.  在 **duplistatus** 中，使用 [设置 → 数据库维护 → 合并重复服务器](settings/database-maintenance.md#merge-duplicate-servers) 合并重复条目。

### 通知无法正常工作（详细） {/* #notifications-not-working-detailed */}

如果通知未被发送或接收：

- **检查 NTFY 配置**：确保 NTFY URL 和主题正确。使用 **发送测试通知** 按钮进行测试。
- **检查网络连接**：验证 **duplistatus** 是否可以访问您的 NTFY 服务器。如果适用，请检查防火墙设置。
- **检查通知设置**：确认已为相关备份开启通知。

### 可用版本未显示 {/* #available-versions-not-appearing */}

如果仪表板或详细信息页面未显示备份版本：

- **检查 duplicati 配置**：确保 `send-http-log-level=Information` 和 `send-http-max-log-lines=500` 已在 Duplicati 的高级选项中配置。Duplicati 会保留前 N 行日志。如果版本列表仍然缺失，请提高上限或在不向 Duplicati 监控发送报告时使用 `0`。当详细列表缺失时，版本 **count** 仍可通过 JSON 统计信息显示。请参阅 [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions)。
- **Duplicati 2.4.1.0 及更高版本**：如果存在计数但时间戳列表为空，则保留行可能已被 `-redacted-` 替换。请参阅 [Version list empty after Duplicati 2.4.1.0](#version-list-empty-after-duplicati-2410)。

### Duplicati 2.4.1.0 之后版本列表为空 {/* #version-list-empty-after-duplicati-2410 */}

如果在将 Duplicati 升级到 2.4.1.0 或更高版本后，可用版本计数仍然显示但时间戳列表为空：

- 在 **duplistatus** 中打开最近的备份日志。行 `Backups to consider:`、`Time frames and intervals pairs:` 和 `All backups to delete:` 显示 `-redacted-` 而不是日期。
- 在该 Duplicati 服务器上，打开 **设置 → 默认选项**（或备份的高级选项）并添加 `--allow-paths-in-log-messages=true`。保持 `--reduced-reporting` 未设置，因为该选项会删除消息文本。
- 再次运行备份。下一次报告将填充该列表。已存储的报告将保持脱敏状态。

此选项还会从 HTTP 报告的警告和错误中发送本地文件路径。请参阅 [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions)。

### 备份逾期提醒未生效 {/* #overdue-backup-alerts-not-working */}

如果未发送备份逾期通知：

- **检查逾期配置**：确认已为该备份开启备份监控。验证预期间隔和容差设置。
- **检查通知频率**：如果设置为 **一次**，则每个逾期事件仅发送一次警报。
- **检查 Cron 服务**：确保监控逾期备份的 cron 服务运行正常。检查应用程序日志以查找错误。验证 cron 服务在配置的端口（默认：`8667`）上是否可访问。

### 收集备份日志未生效 {/* #collect-backup-logs-not-working */}

如果手动收集备份日志失败：

- **检查服务器访问**：验证 Duplicati 服务器主机名和端口是否正确。确认已在 Duplicati 中开启远程访问。确保身份验证密码正确。
- **检查网络连接**：测试从 **duplistatus** 到 Duplicati 服务器的连接。确认 Duplicati 服务器端口可访问（默认：`8200`）。
  例如，如果您正在使用 Docker，可以使用 `docker exec -it <container-name> /bin/sh` 访问容器的命令行并运行网络工具，如 `ping` 和 `curl`。

    ```bash
    docker exec -it duplistatus /bin/sh
    ping duplicati-server.local
    curl -I http://duplicati-server.local:8200
    ```

同时检查容器内的 DNS 配置（更多信息请参阅 [DNS Configuration for Podman Containers](../installation/installation.md#configuring-dns-for-podman-containers))

- 在 **duplicati 2.4 及更高版本** 中，`/api/v1/systeminfo` 会列出 `machine-id`（默认值为空），且仅在明确覆盖时才会公开 `--machine-id` `/api/v1/serversettings`。**设置新服务器** 和 **收集备份日志** 会在存在时读取 `--machine-id` 的服务器设置；否则，它们会使用临时 ID (`pending-*`) 在其报告的 `MachineName` 下注册服务器，并在首次备份上传到达时自动将其替换为 duplicati 的真实 `machine-id`。

### 从早期版本（0.9.x 之前）升级后无法登录 {/* #upgrade-from-an-earlier-version-before-09x-and-cant-login */}

**duplistatus** 自 0.9.x 版本起需要用户身份验证。首次安装应用程序或从早期版本升级时，会自动创建一个默认的 `admin` 账户： 
    - 用户名：`admin`
    - 密码：`Duplistatus09`

您可以在首次登录后在 [Settings > Users](settings/user-management-settings.md) 中创建额外的用户帐户。

### 丢失管理员密码或被锁定 {/* #lost-admin-password-or-locked-out */}

如果您丢失了管理员密码或被锁定在帐户之外（您仍然可以打开 `/login`）：

- **使用管理员恢复脚本**：请参阅 [管理员账户恢复](admin-recovery.md) 指南，了解如何在 Docker 环境中恢复管理员访问权限。
- **验证容器访问权限**：确保您拥有对容器的 Docker exec 访问权限，以便运行恢复脚本。

如果浏览器在登录前显示 **Access denied** (HTTP 403)，则说明这是 [IP 白名单](#locked-out-by-ip-allowlist) 锁定，而非忘记密码。管理员恢复脚本无法绕过此限制。

### 被 IP 白名单锁定 {/* #locked-out-by-ip-allowlist */}

如果“设置”→ [IP 白名单](settings/ip-allowlist-settings.md) 已开启，但 CIDR 配置缺失或错误，代理会在身份验证前拒绝请求。典型症状：

- 页面（`/`，`/login`，`/settings`，…）返回纯文本 **Access denied** (HTTP 403)。
- 会话和管理员 API 返回 JSON `{ "errorCode": "IP_NOT_ALLOWED" }`。
- 当任一白名单开启时，`/api/health` 和 `/api/ping` 在非白名单 IP 访问时也会返回 403。它们仍会对回环地址 (loopback) 做出响应。登录 Cookie 无效。

若要在锁定期间确认应用程序是否正常运行，请从容器内部运行探测（回环地址始终被允许）：

```bash
docker exec duplistatus curl -sf http://127.0.0.1:9666/api/ping
```

保存路径旨在防止这种情况：除非您的 当前 IP 已包含在 CIDR 中（从回环地址保存时除外），否则您无法开启 **admin** 列表。您仍可能因使用当前匹配但后续不匹配的 CIDR（VPN、DHCP、其他网络）、错误配置 受信任代理，或在未添加该地址的情况下从 `127.0.0.1` / `::1` 开启列表而导致自己被锁定。

环境变量会覆盖数据库设置，因此您无需通过 UI 即可恢复。它们不会重写“设置”；需要重启才能使进程获取这些变量。

**禁用管理员列表**（常规恢复）：

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

**或者保持开启状态并注入一个包含您 当前 IP 的 CIDR：**

```bash
ADMIN_IP_ALLOWLIST=203.0.113.10/32
```

然后重启应用程序：

- **Docker Compose**：在 `docker-compose.yml` 中的 `environment` 下设置相同的键（该文件包含注释示例）并重新创建应用容器。`docker exec` 不会更改正在运行的容器的环境变量。
- **本地 / systemd**：在服务环境中导出变量并重启 Next.js 进程（不仅仅是 cron 服务）。

在您可以再次打开 UI 后：

1. 登录并修复“设置”→ IP 白名单中的 CIDR 和 受信任代理。
2. 移除环境变量覆盖，使“设置”再次成为事实来源。

**外部 API** 白名单（`/api/upload`，`/api/summary`，`/api/lastbackup*`）不会锁定仪表板。使用 `EXTERNAL_API_IP_ALLOWLIST_ENABLED=false` 或 `EXTERNAL_API_IP_ALLOWLIST` 以相同方式恢复。如果您在开启该列表后 duplicati 上传失败并显示 HTTP 403，请参阅 [新备份未显示](#new-backups-not-showing)。受信任代理 恢复使用 `IP_TRUSTED_PROXIES`（非空值也意味着启用受信任代理）。

请参阅 [IP 白名单](settings/ip-allowlist-settings.md#environment-overrides) 和 [环境变量](../installation/environment-variables.md)。

### 数据库备份和迁移 {/* #database-backup-and-migration */}

从旧版本迁移或创建 数据库备份 时：

**如果您运行的是 1.2.1 或更高版本：**
- 使用 [设置 → 数据库维护](user-guide/settings/database-maintenance.md) 中的内置 数据库备份 功能
- 选择您偏好的格式（.db 或 .sql）并点击 **下载备份**
- 备份文件将下载到您的计算机
- 有关详细说明，请参阅 [数据库维护](settings/database-maintenance.md#database-backup)

**如果您运行的版本低于 1.2.1：**
- 您需要手动备份。有关更多信息，请参阅 [迁移指南](../migration/version_upgrade.md#backing-up-your-database-before-migration)。

如果您仍然遇到问题，请尝试以下步骤：

1.  **检查应用程序日志**：如果使用 Docker，请运行 `docker logs <container-name>` 以查看详细的错误信息。
2.  **验证配置**：仔细检查容器管理工具（Docker、Portainer、Podman 等）中的全部配置设置，包括端口、网络和权限。
3.  **验证网络连接**：确认全部网络连接均稳定。
4.  **检查 Cron 服务**：确保 cron 服务与主应用程序同时运行。检查这两个服务的日志。
5.  **查阅文档**：有关更多信息，请参阅安装指南和 README。
6.  **报告问题**：如果问题仍然存在，请在 [duplistatus GitHub 存储库](https://github.com/wsj-br/duplistatus/issues) 上提交详细的问题报告。

<br/>

# 其他资源 {/* #additional-resources */}

- **安装指南**：[安装指南](../installation/installation.md)
- **duplicati 文档**：[docs.duplicati.com](https://docs.duplicati.com)
- **API 文档**：[API 参考](../api-reference/overview.md)
- **GitHub 存储库**：[wsj-br/duplistatus](https://github.com/wsj-br/duplistatus)
- **开发指南**：[开发指南](../development/setup.md)
- **数据库架构**：[数据库文档](../development/database)

### 支持 {/* #support */}
- **GitHub 问题**：[报告错误或请求功能](https://github.com/wsj-br/duplistatus/issues)
