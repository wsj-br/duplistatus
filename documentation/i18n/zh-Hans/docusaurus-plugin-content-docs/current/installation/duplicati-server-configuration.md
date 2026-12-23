# Duplicati 服务器配置（必需） {/* #duplicati-server-configuration-required */}

为了使此应用程序正常工作，您的每个 duplicati 服务器都需要配置为将每次备份运行的 HTTP 报告发送到 **duplistatus** 服务器。

管理员可以从 **duplistatus** 应用此配置：打开 **Settings → Servers**，点击 [设置新服务器](../user-guide/settings/server-settings.md#set-up-new-server)，输入 duplicati 主机名、端口和密码，确认 **duplistatus** URL，如果希望立即导入现有历史记录，请将 **立即收集备份日志** 设为 开启。**duplistatus** 会连接到 duplicati，写入该 duplicati 版本的报告选项，并注册服务器。您也可以选择已注册的服务器来更新其报告设置。

若要自行配置 duplicati，请将此配置应用于您的每台 duplicati 服务器：

1. **配置备份结果报告：** 在 duplicati 配置页面上，选择 **Settings**，并在 **Default Options** 部分中，包含以下选项。

![duplicati 配置](/img/duplicati-options.png)

将 `my.local.server` 替换为 duplicati 服务器用于访问 **duplistatus** 的主机名或 IP 地址。如果两者运行在同一台机器上，请参阅 [Duplicati and duplistatus on the same host](#duplicati-and-duplistatus-on-the-same-host)。

有关选项参考，请参阅 duplicati 的 [HTTP notifications](https://docs.duplicati.com/monitoring-and-notifications/sending-reports-via-email/sending-http-notifications) 文档。

### 推荐选项（Duplicati 2.0.9.106 及更高版本） {/* #recommended-options-duplicati-209106-and-later */}

`--send-http-json-urls` 已经发送 JSON，因此不需要 `--send-http-result-output-format=Json`（对于这些 URL，该选项会被忽略）。

| 高级选项              | 值                                    |
    | ---------------------------- | ---------------------------------------- |
    | `send-http-json-urls`        | `http://my.local.server:9666/api/upload` (当需要 API 密钥时添加 `?api_key=`) |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |
    | `allow-paths-in-log-messages` | `true`                                  |

或者，您可以点击 **Edit as text** 并复制以下行，将 `my.local.server` 替换为您实际的服务器地址。

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

当需要 [API 密钥](../user-guide/settings/api-keys-settings.md) 时，请将上传范围密钥附加到 URL 后：

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
```

duplicati 无法设置自定义 HTTP 标头。查询参数是发送密钥的受支持方式。反向代理访问日志将包含该密钥，因此请限制谁可以读取这些日志。

`--send-http-max-log-lines=500` 将 JSON 报告保持在默认的 5 MB 上传大小限制之内。`--send-http-max-log-lines=0`（无限制）可能会超过该限制并返回 HTTP 413。如果您需要更大的报告，请在 设置 → API 密钥 中增加限制。

### 旧版 duplicati 版本 {/* #older-duplicati-versions */}

如果您的 duplicati 服务器版本低于 2.0.9.106，请使用旧版 URL 选项并将结果格式设置为 JSON：

| 高级选项                  | 值                                    |
    | -------------------------------- | ---------------------------------------- |
    | `send-http-url`                  | `http://my.local.server:9666/api/upload` |
    | `send-http-result-output-format` | `Json`                                   |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |

```bash
--send-http-url=http://my.local.server:9666/api/upload
--send-http-result-output-format=Json
--send-http-log-level=Information
--send-http-max-log-lines=500
```

### 日志行和可用版本 {/* #log-lines-and-available-versions */}

**关于 Duplicati 所发送消息的重要说明：**

- 如果您省略 `--send-http-log-level=Information`，则不会向 **duplistatus** 发送日志消息，仅发送统计信息。这将导致可用版本 **list** 无法正常工作。
- Duplicati 的默认值为 `--send-http-max-log-lines=100`。建议值为 `500`。Duplicati 会保留 **first** N 行日志。用于可用版本列表的行（`Backups to consider`）通常位于前几百行中；`100` 通常太少。
- `--send-http-max-log-lines=0` 表示无限制。仅当版本列表仍然缺失且您**没有**同时向 [Duplicati Monitoring](https://www.duplicati-monitoring.com/) 发送报告时才使用此设置。无限制的日志可能会导致该服务在处理大型作业时返回 HTTP 500 错误。
- 可用版本的 **count** 即使在缺少详细时间戳列表的情况下，也仍然来自 JSON 统计信息（`BackupListCount`）。如果列表图标显示为灰色，请提高上限（或在仅向 **duplistatus** 报告时使用 `0`）。
- 在 Duplicati 2.4.1.0 及更高版本中，请设置 `--allow-paths-in-log-messages=true`。如果不设置，Duplicati 会将 `Backups to consider` 中的保留日期替换为 `-redacted-`，并且可用版本 **list** 将保持为空。该选项还包括 HTTP 报告中来自警告和错误的本地文件路径。请勿设置 `--reduced-reporting`，因为该选项会删除消息文本。`--http-report-status-allow-paths-in-log-messages` 仅适用于实时状态报告程序，不会更改结果 JSON。请参阅 [Duplicati 2.4.1.0 之后版本列表为空](../user-guide/troubleshooting.md#version-list-empty-after-duplicati-2410)。

:::tip
配置 **duplistatus** 服务器后，请使用 [Collect Backup Logs](../user-guide/collect-backup-logs.md) 为您的所有 Duplicati 服务器收集备份日志。
:::

### 向 duplistatus 和 Duplicati Monitoring 报告 {/* #reporting-to-duplistatus-and-duplicati-monitoring */}

您可以从**同一个** Duplicati 服务器同时向 **duplistatus** 和 [Duplicati Monitoring](https://www.duplicati-monitoring.com/) 发送报告。**duplistatus** 必须接收 JSON。Duplicati Monitoring 需要表单编码的报告。请勿将 `--send-http-form-urls` 指向 `/api/upload`。

在该 Duplicati 服务器上，将默认选项设置为：

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-form-urls=https://www.duplicati-monitoring.com/log/<your-endpoint>
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

将 `<your-endpoint>` 替换为您 Duplicati Monitoring 账户中的 URL。

- 优先使用这些专用选项。除非您仍需要旧版选项，否则不要同时保留指向相同目标的 `--send-http-url`。
- `--send-http-log-level` 和 `--send-http-max-log-lines` 适用于**每一个** HTTP 目标。您无法向 **duplistatus** 发送完整日志，同时向 Duplicati Monitoring 发送简短报告。
- 请使用 `500`，而不是 `0`。如果 Duplicati Monitoring 在大型作业上仍然返回 HTTP 500，请进一步降低上限（或省略 `Information`），并知晓版本 **list** 可能会缺失。如果列表缺失但 Monitoring 运行正常，请提高上限。或者，对于这些作业，仅向 **duplistatus** 报告。

:::caution
如果一个 HTTP 目标失败（中断或 HTTP 500），Duplicati 可能不会发送剩余的报告。表单 URL 会被优先发送，然后是 JSON URL。因此，来自 Duplicati Monitoring 的中断或 500 错误可能会阻塞发送给 **duplistatus** 的 JSON 报告。
:::

[Collect Backup Logs](../user-guide/collect-backup-logs.md) 不依赖于 HTTP 报告。请使用它来回填未接收到的运行记录。

### 同一主机上的 Duplicati 和 duplistatus {/* #duplicati-and-duplistatus-on-the-same-host */}

上传 URL 必须**从 Duplicati 进程**可达，而不是从您的浏览器。

- **主机上的 Duplicati，Docker 中发布了端口 `9666` 的 duplistatus：** `http://127.0.0.1:9666/api/upload`（或主机局域网 IP）。
- **两者都在共享网络上的 Docker 中：** `http://duplistatus:9666/api/upload`（Compose 服务或容器名称）。Duplicati 容器内的 `localhost` 是该容器本身，而不是 **duplistatus**。
- **同一主机上的 HTTPS 反向代理：** 使用 [Security Configuration](security-configuration.md) 中的公共 HTTPS URL。

Collect Backup Logs 的方向相反：从 **duplistatus** 容器来看，`localhost:8200` 并不是主机上的 Duplicati。请使用主机 IP、`host.docker.internal`（Docker Desktop 或您配置的额外主机）或 Duplicati 容器名称。

2. **可选 - 允许远程 UI 访问：** 如果您希望直接从 **duplistatus** 仪表板链接访问 duplicati Web 界面，请登录 [Duplicati's UI](https://docs.duplicati.com/getting-started/set-up-a-backup-in-the-ui)，选择 **Settings**，并允许远程访问，包括主机名列表（或使用 `*`）。如果您跳过此步骤，**duplistatus** 仍将接收备份报告，但指向 duplicati UI 的直接链接将无法工作。

:::info
如果您未在 duplicati 中启用远程访问，**Duplistatus** 中用于访问 __Duplicati UI__ 的链接将无法使用。
:::

![duplicati 设置](/img/duplicati-settings.png)

:::caution
仅在您的 duplicati 服务器受到安全网络保护时（例如 VPN、私有局域网或防火墙规则）才启用远程访问。在没有适当安全措施的情况下将 duplicati 界面暴露在公共互联网上可能会导致未经授权的访问。

建议使用 Tailscale、Headscale、NetBird、ZeroTier、Nebula、Twingate、Pritunl、Cloudflare Access、Wireguard 或类似解决方案，以便从本地网络外部安全地访问您的服务器。
:::
