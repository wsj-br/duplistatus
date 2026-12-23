# 收集备份日志 {/* #collect-backup-logs */}

**duplistatus** 可以直接从 duplicati 服务器检索备份日志，以填充数据库或恢复丢失的日志数据。该应用程序会自动跳过数据库中已存在的任何重复日志。

## 收集备份日志的步骤 {/* #steps-to-collect-backup-logs */}

### 手动收集 {/* #manual-collection */}

1.  点击 [应用程序工具栏](overview.md#application-toolbar) 上的 <IconButton icon="lucide:download" /> **收集备份日志** 图标。

![收集备份日志弹出窗口](../assets/screen-collect-button-popup.png)

2.  选择服务器

如果您已在 [设置 → 服务器设置](settings/server-settings.md) 中配置了服务器地址，请从下拉列表中选择一个以进行即时收集。如果您没有配置任何服务器，则可以手动输入 duplicati 服务器详细信息。

3.  输入 duplicati 服务器详细信息：
    - **主机名**：duplicati 服务器的主机名或 IP 地址。您可以输入多个以逗号分隔的主机名，例如 `192.168.1.23,someserver.local,192.168.1.89`
    - **端口**：duplicati 服务器使用的端口号（默认：`8200`）。
    - **密码**：如果需要，请输入身份验证密码。
    - **下载已收集的 JSON 数据**：启用此选项可下载由 duplistatus 收集的数据。
4.  点击 **收集备份**。

***注意：***
- 如果输入多个主机名，则将使用相同的端口和密码对所有服务器执行收集。
- **duplistatus** 将自动检测最佳连接协议（HTTPS 或 HTTP）。它会先尝试 HTTPS（进行正确的 SSL 验证），然后是带有自签名证书的 HTTPS，最后是作为回退方案的 HTTP。

:::tip
<IconButton icon="lucide:download" /> 按钮可在 [设置 → 备份监控](settings/backup-monitoring-settings.md) 和 [设置 → 服务器设置](settings/server-settings.md) 中使用，用于单服务器收集。
:::

<br/>

### 批量收集 {/* #bulk-collection */}

_右键点击_ 应用程序工具栏中的 <IconButton icon="lucide:download" /> **收集备份日志** 按钮，以从所有已配置的服务器进行收集。

![全部收集右键菜单](../assets/screen-collect-button-right-click-popup.png)

:::tip
您也可以使用 [设置 → 备份监控](settings/backup-monitoring-settings.md) 和 [设置 → 服务器设置](settings/server-settings.md) 页面中的 <IconButton icon="lucide:import" label="全部收集"/> 按钮从所有已配置的服务器进行收集。
:::

## 收集过程的工作原理 {/* #how-the-collection-process-works */}

- **duplistatus** 会自动检测最佳连接协议并连接到指定的 duplicati 服务器。
- 它会检索备份历史、日志信息和备份设置（用于备份监控）。
- **duplistatus** 数据库中已存在的任何日志都将被跳过。
- 新数据会被处理并存储在本地数据库中，包括每个备份日志中报告的 duplicati 版本。[仪表板版本](dashboard.md#duplicati-server-version) 取自最新存储的日志 — **duplistatus** 不会读取服务器上当前运行的版本。在升级 duplicati 后，请执行收集或等待新的备份，以便仪表板能够显示新版本。
- 所使用的 URL（带有检测到的协议）将存储或更新在本地数据库中。
- **服务器命名**：现有服务器会保留其存储的名称 — 即使 duplicati 报告了不同的机器名称（duplicati 通常会报告操作系统主机名，例如 Docker 容器 ID），收集过程也不会重命名它。新服务器将使用 duplicati 报告的名称创建；当另一台服务器已使用该名称时，会添加一个编号后缀（例如 `oc-micro (2)`）。该名称遵循备份日志中报告的 `--machine-name`；请使用 [服务器设置](settings/server-settings.md) 中的 **别名** 来更改服务器的显示方式。
- 如果选择了下载选项，则每当从 duplicati 服务器接收到任何数据时，它都会下载收集到的 JSON 数据 — 即使日志验证失败或无法导入数据库也是如此。文件名将采用以下格式：`[serverName]_collected_[Timestamp].json`。时间戳使用 ISO 8601 日期格式 (YYYY-MM-DDTHH:MM:SS)。
- 仪表板会更新以反映新信息。

:::note 收集后看到重复服务器？
如果收集备份日志后（或在 duplicati 重新安装/升级后）同一服务器出现多次，通常是因为 `machine_id` 发生更改，或者是因为 duplicati API 错误导致 `identity` ID 和 `machine_id` 混淆。解决方法是统一 duplicati 服务器上的 ID（编辑 `identity.txt`/`machineid.txt` 或设置 **duplicati → 设置 → 高级选项 → Machine-id**），重启 duplicati，然后通过 [设置 → 数据库维护 → 合并重复服务器](settings/database-maintenance.md#merge-duplicate-servers) 在 **duplistatus** 中合并条目。请参阅 [仪表板上的重复服务器](troubleshooting.md#duplicate-servers-on-the-dashboard) 获取完整步骤。
:::

## 故障排除收集问题 {/* #troubleshooting-collection-issues */}

备份日志收集要求可以从 **duplistatus** 安装位置访问 duplicati 服务器。如果遇到问题，请验证以下内容：

- 请确认主机名（或 IP 地址）和端口号是否正确。您可以通过在浏览器中访问 duplicati 服务器界面（例如 `http://hostname:port`）来测试这一点。
- 检查 **duplistatus** 是否可以连接到 duplicati 服务器。一个常见的问题是 DNS 名称解析（系统无法通过主机名找到服务器）。更多信息请参阅 [故障排除部分](troubleshooting.md#collect-backup-logs-not-working)。
- 确保您提供的密码正确无误。
- 在 duplicati 2.4+ 版本中，`/api/v1/systeminfo` 会将 `machine-id` 选项留空作为默认值，并且仅在显式覆盖时 `/api/v1/serversettings` 才会包含 `--machine-id`。当两者均未提供 ID 时，**duplistatus** 会使用服务器的 `MachineName` 分配一个临时服务器 ID (`pending-*`)，并在首次备份上传到达时自动将其合并到 duplicati 真实的 `machine-id` 中。
