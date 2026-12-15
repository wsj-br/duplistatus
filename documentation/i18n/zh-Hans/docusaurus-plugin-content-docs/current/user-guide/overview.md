# 概览 {/* #overview */}

欢迎阅读 duplistatus 用户指南。本综合文档提供了使用 duplistatus 跨多台服务器监控和管理 duplicati 备份操作的详细说明。

## 什么是 duplistatus？ {/* #what-is-duplistatus */}

duplistatus 是一款专为 duplicati 备份系统设计的强大监控仪表板。它提供：

- 通过单一界面对多台 duplicati 服务器进行集中监控
- 所有备份操作的实时状态跟踪
- 带有可配置警报的自动备份逾期检测
- 全面的备份性能指标和可视化
- 通过 NTFY 和电子邮件实现的灵活通知系统
- 用于仪表板、用户访问、组电子邮件和单独的 每日摘要 的 [服务器组](settings/server-groups-settings.md)
- 可选的 [security configuration](../installation/security-configuration.md) 功能
- 多语言支持（英语、法语、德语、西班牙语、巴西葡萄牙语、印地语和简体中文）。

## 安装 {/* #installation */}

有关先决条件和详细的安装说明，请参阅 [安装指南](../installation/installation.md)。

## 访问仪表板 {/* #accessing-the-dashboard */}

安装成功后，请按照以下步骤访问 duplistatus Web 界面：

1. 打开您首选的 Web 浏览器
2. 导航至 `http://your-server-ip:9666`
   - 将 `your-server-ip` 替换为您 duplistatus 服务器的实际 IP 地址或主机名
   - 默认端口为 `9666`
3. 您将看到登录页面。

首次使用（或从 0.9.x 之前的版本升级后）请使用以下凭据：
    - 用户名：`admin`
    - 密码：`Duplistatus09`

在右上角 <IconButton icon="lucide:languages" label="语言" /> 选择用户界面语言，或在登录后的 <IconButton icon="lucide:user" label="用户名" /> 中选择（见下文）。

4. 登录后，主仪表板将自动显示（首次使用时无数据）

## 用户界面概览 {/* #user-interface-overview */}

duplistatus 提供了一个直观的仪表板，用于监控整个基础架构中的 duplicati 备份操作。

![仪表板概览](../assets/screen-main-dashboard-card-mode.png)

用户界面分为几个关键部分，以提供清晰、全面的监控体验：

1. [应用程序工具栏](#application-toolbar)：快速访问基本功能和配置
2. [仪表板摘要](dashboard.md#dashboard-summary)：所有受监控服务器的统计概览
3. 服务器概览：[卡片布局](dashboard.md#cards-layout) 或 [表格布局](dashboard.md#table-layout) 显示所有备份的最新状态，包括从上次收到的备份日志中获取的 [duplicati 服务器版本](dashboard.md#duplicati-server-version)
4. [逾期详情](dashboard.md#overdue-details)：逾期备份的视觉警告，悬停时可查看详细信息
5. [可用的备份版本](dashboard.md#available-backup-versions)：点击蓝色图标查看目标位置可用的备份版本
6. [备份指标](backup-metrics.md)：显示备份性能随时间变化的交互式图表
7. [服务器详情](server-details.md)：特定服务器的记录备份综合列表，包括详细统计信息
8. [备份详情](server-details.md#backup-details)：单个备份的深入信息，包括执行日志、警告和错误

## 应用程序工具栏 {/* #application-toolbar */}

应用程序工具栏提供了对关键功能和设置的便捷访问，并针对高效工作流程进行了组织。

![应用程序工具栏](../assets/duplistatus_toolbar.svg)

<table>
  <thead>
    <tr>
      <th style={{whiteSpace: 'nowrap'}}>按钮</th>
      <th>描述</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:search" /> &nbsp; 筛选</td>
      <td>按 ID、URL 或备份作业名称搜索并筛选服务器。</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:rotate-ccw" /> &nbsp; 刷新屏幕</td>
      <td>立即手动执行屏幕数据刷新</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton label="自动刷新" /></td>
      <td>启用或禁用自动刷新功能。请在 [显示设置](settings/display-settings.md) 中配置。_右键点击_ 以打开显示设置页面<br/> </td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="ntfy.svg" /> &nbsp; 打开 NTFY</td>
      <td>打开已配置的 NTFY 服务器以获取通知主题。<br/> _右键点击_ 以显示二维码，从而配置您的设备以接收来自 duplistatus 的通知。</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> &nbsp; [duplicati 配置](duplicati-configuration.md)</td>
      <td>打开所选 duplicati 服务器的 Web 界面 <br/> _右键点击_ 以在新标签页中打开 duplicati 旧版 UI (`/ngax`)</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:download" href="collect-backup-logs" /> &nbsp; [收集日志](collect-backup-logs.md)</td>
      <td>连接到 duplicati 服务器并检索备份日志 <br/> _右键点击_ 以收集所有已配置服务器的日志</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:siren" tone="alert" href="delivery-failures" /> &nbsp; [发送失败记录](delivery-failures.md)</td>
      <td>当电子邮件或 NTFY 发送失败时向管理员显示。如果没有记录到失败，该按钮将隐藏。请参阅 [发送失败记录](delivery-failures.md)。</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:settings" href="settings/backup-notifications-settings" /> &nbsp; [设置](settings/backup-notifications-settings.md)</td>
      <td>配置通知、监控、SMTP 服务器和通知模板</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:user" label="用户名" /></td>
      <td>显示已连接的用户、用户类型 (`Admin`, `User`)，点击可打开用户菜单（包含语言选择）。更多信息请参阅 [用户管理](settings/user-management-settings.md)</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:book-open-text" href="overview" /> &nbsp; 用户指南</td>
      <td>打开 [用户指南](overview.md) 中与您当前查看的页面相关的部分。工具提示会显示“Help for [Page Name]”以指示将打开哪份文档。</td>
    </tr>
  </tbody>
</table>

### 用户菜单 {/* #user-menu */}

点击用户按钮会打开一个包含用户特定选项的下拉菜单。菜单选项会根据您是以管理员身份还是普通用户身份登录而有所不同。两种角色都可以通过 **语言** 子菜单更改界面语言。所选语言会按用户保存在此浏览器中（而非系统级设置），因此不同账户可以保留不同的语言。支持的语言：英语、法语、德语、西班牙语、巴西葡萄牙语、印地语和简体中文。

<table>
  <tr>
    <th>管理员</th>
    <th>普通用户</th>
  </tr>
  <tr>
    <td style={{verticalAlign: 'top'}}>![用户菜单 - 管理员](../assets/screen-user-menu-admin.png)</td>
    <td style={{verticalAlign: 'top'}}>![用户菜单 - 用户](../assets/screen-user-menu-user.png)</td>
  </tr>
</table>

## 基本配置 {/* #essential-configuration */}

1. 配置您的 [Duplicati 服务器](../installation/duplicati-server-configuration.md) 以将备份日志消息发送到 duplistatus（必需）。
2. 收集初始备份日志 – 使用 [收集备份日志](collect-backup-logs.md) 功能，利用来自您所有 Duplicati 服务器的历史备份数据填充数据库。这还会根据每个服务器的 duplicati 配置自动更新备份监控间隔。
3. 配置服务器设置 – 在 [设置 → 服务器](settings/server-settings.md) 中设置服务器别名和备注，使您的仪表板更具参考价值。
4. 配置 NTFY 设置 – 在 [设置 → NTFY](settings/ntfy-settings.md) 中设置通过 NTFY 发送的通知。
5. 配置电子邮件设置 – 在 [设置 → 电子邮件](settings/email-settings.md) 中设置电子邮件通知。
6. 配置备份通知 – 在 [设置 → 备份通知](settings/backup-notifications-settings.md) 中设置针对每个备份或每个服务器的通知。
7. 可选：限制访问 – 如果您想保护 `/api/upload` 和管理界面，请创建 [API 密钥](settings/api-keys-settings.md) 和/或 [IP 允许列表](settings/ip-allowlist-settings.md)。两者默认均为关闭。

<br/>

:::info[重要]
请记住按照 [duplicati 配置](../installation/duplicati-server-configuration.md) 部分中的说明，配置 Duplicati 服务器以将备份日志发送到 duplistatus。
:::

<br/>

:::note
 全部产品名称、徽标和商标均为其各自所有者的财产。图标和名称仅用于识别目的，并不暗示认可。
:::

<small>

> **关于 UI 和文档翻译的说明：** 除英语（英国）外，全部界面和文档语言均使用 [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/) 通过 AI 翻译；措辞可能不准确或包含错误。

</small>
