# 欢迎使用 duplistatus {/* #welcome-to-duplistatus */}

**duplistatus** - 通过单一仪表板监控多个 [Duplicati](https://github.com/duplicati/duplicati) 服务器

## 功能特性 {/* #features */}

- **快速设置**：简单的容器化部署，镜像可在 Docker Hub 和 GitHub 上获取。
- **统一仪表板**：在一个位置查看所有服务器的备份状态、历史记录、duplicati 版本以及详情：。
- **服务器组**：将每台服务器放入一个组中，或保持未分组状态。筛选仪表板，授予用户账户或新的 API 密钥对一个组的访问权限，并为组备份警报和每日摘要设置单独的接收者。
- **备份监控**：针对逾期计划备份的自动检查和警报。
- **数据可视化与日志**：来自传入 duplicati 报告的图表和日志，支持按需收集历史日志。
- **通知与警报**：集成的 NTFY 和 SMTP 电子邮件支持，用于备份警报，包括逾期备份通知。
- **用户管理**：使用管理员和用户角色登录，支持可配置的密码策略、账户锁定和用户管理。
- **安全配置**：可选的额外保护，用于 duplicati 上传和 Homepage 小部件的 API 密钥（具有上传大小和速率限制），针对管理界面和外部 API 的独立 IP 白名单，防欺骗保护，以及 HTTPS 反向代理指南。
- **审计日志**：审查已记录的事件，如登录、配置更改和通知发送，支持筛选、导出和可配置的保留策略。
- **应用程序日志查看器**：仅限管理员的界面，可直接从 Web 界面查看、搜索和导出应用程序日志，并具备实时监控功能。
- **多语言支持**：界面和文档提供英语、法语、德语、西班牙语、巴西葡萄牙语、印地语和简体中文版本。

## 安装 {/* #installation */}

该应用程序可以使用 Docker、Portainer Stacks 或 Podman 部署。
详情请参阅 [安装指南](installation/installation.md)。

- 如果您是从较早版本升级，您的数据库将在升级过程中自动 [迁移](migration/version_upgrade.md) 到新架构。

- 当使用 Podman（无论是作为独立容器还是在 pod 中）且需要自定义 DNS 设置时（例如用于 Tailscale MagicDNS、公司网络或其他自定义 DNS 配置），您可以手动指定 DNS 服务器和搜索域。详情请参阅安装指南。

## Duplicati 服务器配置（必需） {/* #duplicati-servers-configuration-required */}

一旦您的 **duplistatus** 服务器启动并运行，管理员即可通过 [设置新服务器](user-guide/settings/server-settings.md) 连接每个 duplicati 服务器。您也可以按照安装指南中 [duplicati 配置](installation/duplicati-server-configuration.md) 部分的说明自行配置 duplicati。若未进行此配置，仪表板将无法从您的 duplicati 服务器接收备份数据。

## 用户指南 {/* #user-guide */}

有关如何配置和使用 **duplistatus** 的详细说明（包括初始设置、功能配置和故障排除），请参阅 [用户指南](user-guide/overview.md)。

## 屏幕截图 {/* #screenshots */}

### 仪表板 {/* #dashboard */}

![仪表板](assets/screen-main-dashboard-card-mode.png)

### 备份历史 {/* #backup-history */}

![服务器详情](assets/screen-server-backup-list.png)

### 备份详情 {/* #backup-details */}

![备份详情](assets/screen-backup-detail.png)

### 逾期备份 {/* #overdue-backups */}

![逾期备份](assets/screen-overdue-backup-hover-card.png)

### 手机上的逾期通知 {/* #overdue-notifications-on-your-phone */}

![NTFY 逾期消息](/img/screen-overdue-notification.png)

## API 参考 {/* #api-reference */}

有关可用端点、请求/响应格式和示例的详细信息，请参阅 [API Endpoints Documentation](api-reference/overview.md)。

## 开发 {/* #development */}

有关下载、更改或运行代码的说明，请参阅 [Development Setup](development/setup.md)。

本项目主要是在 AI 的帮助下构建的。要了解具体方法，请参阅 [How I Build this Application using AI tools](development/how-i-build-with-ai)。

## 致谢 {/* #credits */}

- 首先，感谢 Kenneth Skovhede 创建了 duplicati——这个出色的备份工具。同时也感谢所有贡献者。

💙 如果您觉得 [duplicati](https://www.duplicati.com) 有用，请考虑支持开发者。更多详细信息可在其网站或 GitHub 页面上找到。

- API 密钥和 IP 允许列表的想法/实现由 `henmohr` 在议题 [#79](https://github.com/wsj-br/duplistatus/issues/79) 中提出
- duplicati SVG 图标来自 https://dashboardicons.com/icons/duplicati
- NTFY SVG 图标来自 https://dashboardicons.com/icons/ntfy
- GitHub SVG 图标来自 https://github.com/logos

:::note
 全部产品名称、徽标和商标均为其各自所有者的财产。图标和名称仅用于识别目的，并不暗示认可。
:::

## 许可证 {/* #license */}

本项目采用 [Apache License 2.0](LICENSE.md) 授权。

**Copyright © 2026 Waldemar Scudeller Jr.**

<small>

> **关于 UI 和文档翻译的说明：** 除英语（英国）外，全部界面和文档语言均使用 [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/) 通过 AI 翻译；措辞可能不准确或包含错误。

</small>
