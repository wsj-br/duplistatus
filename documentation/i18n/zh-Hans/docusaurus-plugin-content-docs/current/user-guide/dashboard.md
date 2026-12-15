# 仪表板 {/* #dashboard */}

## 仪表板摘要 {/* #dashboard-summary */}

本节显示已登录用户可见服务器的汇总统计信息。管理员用户可以看到所有服务器。非管理员用户可以看到所有服务器，除非管理员在 [用户](settings/user-management-settings.md#server-visibility) 中限制了该账户。组筛选器会进一步将总数、卡片、表格和图表限制在该组内。

![仪表板摘要 - 概览](../assets/screen-dashboard-summary.png)
![仪表板摘要 - 表格](../assets/screen-dashboard-summary-table.png)

- **服务器总数**：正在监控的服务器数量。                                                                                                             
- **备份任务总数**：为所有服务器配置的备份任务（类型）总数。                                                                                
- **备份运行总数**：为所有服务器接收或收集到的备份运行日志总数。                                                                   
- **备份总大小**：基于接收到的最新备份日志计算的所有源数据的总大小。
- **已用存储总量**：基于最新备份日志，备份目标（例如云存储、FTP 服务器、本地驱动器）上备份所使用的总存储空间。
- **已上传总量**：从 duplicati 服务器上传到目标（例如本地存储、FTP、云服务提供商）的数据总量。
- **逾期备份**（表格）：逾期的备份数量。请参阅 [备份通知设置](settings/backup-notifications-settings.md)
- **布局切换**：在卡片布局（默认）和表格布局之间切换。

:::tip 看到重复的服务器了吗？
如果同一台服务器在仪表板上出现多次，请使用 [设置 → 数据库维护 → 合并重复服务器](settings/database-maintenance.md#merge-duplicate-servers) 来合并它们。当您重新安装或升级 duplicati 时可能会出现重复项，因为服务器的 `machine_id` 可能会发生变化，而 **duplistatus** 会将其视为新服务器。
:::

## 服务器筛选 {/* #server-filtering */}

您可以使用应用程序工具栏中的搜索字段来筛选仪表板上显示的服务器和备份。点击筛选图标 <IconButton icon="lucide:search" /> 以显示搜索字段。在其旁边，当至少有一个组包含服务器时，会出现 **Group**。它可以将仪表板限制在 **所有可见服务器**、包含服务器的一个 [服务器组](settings/server-settings.md#server-groups) 或在某些服务器没有组时的 **Ungrouped**。空组将被忽略。所选内容会保留在页面地址中，并立即更新卡片、表格、总计和图表，且在刷新以及在卡片和表格之间切换时依然有效。搜索仍然可以进一步缩小该组内的服务器范围。总计和图表也遵循相同的范围。缺失或不可见的组会显示不可用通知和 **清除筛选器**；它不会回退到显示所有服务器。被限制在一个组的账户会将该组显示为标签而非选择器。

**筛选匹配项：**
- 服务器 ID
- 服务器 URL
- 备份作业名称

**范围：**
- 同时筛选仪表板上的卡片和表格视图
- 会话状态通过仪表板服务器筛选器提供程序进行维护
- 刷新或离开仪表板时清除

这使得在众多受监控的系统中快速定位特定服务器或备份变得非常容易。

## 卡片布局 {/* #cards-layout */}

卡片布局显示每个备份接收到的最新备份日志的状态。

![卡片布局](../assets/duplistatus_dash-cards.svg)

- **服务器名称**：duplicati 服务器的名称（或别名）
  - 将鼠标悬停在 **服务器名称** 上将显示服务器名称和备注
- **Overall Status**：服务器的状态。逾期备份将显示为 **Warning** 状态
- **Group**：版本左侧的一个小胶囊图标，显示服务器的组名称。没有组的服务器不会显示该图标。当没有任何组包含服务器时，该图标会被隐藏，并且可以在 [显示设置](settings/display-settings.md) 中将其关闭。
- **Version**：来自最新备份日志的 duplicati 版本，显示在状态指示器的左侧。请参阅 [Duplicati Server Version](#duplicati-server-version)。
- **摘要信息**：此服务器所有备份的文件数量、大小和已使用存储空间的汇总数值。同时显示最近一次接收到的备份所经过的时间（悬停可显示时间戳）。
- **备份列表**：一个包含此服务器已配置的所有备份的表格，共有 3 列：
  - **备份名称**：duplicati 服务器中备份的名称。
  - **状态历史**：最近 10 次接收到的备份的状态。
  - **上次备份接收时间**：自当前时间起距离上次接收到日志所经过的时间。如果备份逾期，将显示一个警告图标。
    - 时间以缩写格式显示：`m` 表示分钟，`h` 表示小时，`d` 表示天，`w` 表示周，`mo` 表示月，`y` 表示年。

卡片顺序遵循 [显示设置](settings/display-settings.md) 中的 **卡片排序方式**。开启 **优先按组排序** 后，卡片将按组名称顺序排列，未分组的服务器排在最后，且该排序方式适用于每个组内。关闭该选项后，排序将应用于整个卡片列表。

面板视图提供两种信息显示方式，可通过点击侧边栏右上角的按钮进行访问：

- 状态：显示每个状态的备份作业统计信息，并列出逾期备份以及处于警告/错误状态的备份作业。当选中某个组或 **未分组** 时，标题将显示为 **_组名称_ 中的成功**、**_组名称_ 中的逾期备份** 和 **_组名称_ 中的警告与错误**。仅限于一个组的账户会在这些标题中看到该组的名称。

![状态面板](../assets/screen-overview-side-status.png)

- 指标：显示所选服务器或聚合服务器随时间变化的持续时间、文件大小和存储大小图表。未选择服务器时，标题为 **所有服务器**（针对每个可见服务器），当选择一个组或 **未分组** 时，标题为 **所有服务器在 {group name\}**。仅限于一个组的账户会看到 **所有服务器在 {group name\}**。表格布局在服务器列表下方使用相同的标题。

![图表面板](../assets/screen-overview-side-charts.png)

### 备份详情 {/* #backup-details */}

将鼠标悬停在列表中的备份上，可显示上次接收到的备份日志的详细信息以及任何逾期信息。

![逾期详情](../assets/screen-backup-tooltip.png)

- **服务器名称 : 备份**：duplicati 服务器和备份的名称或别名，同时也会显示服务器名称和备注。
  - 别名和备注可在 [设置 → 服务器设置](settings/server-settings.md) 中配置。
- **通知**：显示新备份日志的 [已配置通知](#notifications-icons) 设置的图标。
- **日期**：备份的时间戳以及自上次屏幕刷新以来经过的时间。
- **状态**：上次接收到的备份的状态（成功、警告、错误、Fatal）。
- **持续时间、文件数量、文件大小、存储大小、已上传大小**：由 duplicati 服务器报告的数值。
- **可用版本**：备份时存储在备份目标上的备份版本数量。

如果此备份已逾期，工具提示还会显示：

- **预期备份**：预期的备份时间，包括已配置的宽限期（标记为逾期前允许的额外时间）。

您还可以点击底部的按钮打开 [设置 → 备份通知](settings/backup-notifications-settings.md) 来配置监控设置，或打开 duplicati 服务器的 Web 界面。

## 表格布局 {/* #table-layout */}

该表格布局列出了接收到的所有服务器和备份的最新备份日志。

当选中 **所有可见服务器** 且至少有一个组包含服务器时，这些行将位于可折叠的组标题下方。组名称以粗体绿色显示，旁边是可见服务器的数量。打开组中的服务器名称会缩进，**未分组** 排在最后。在工具栏中选择一个组或 **未分组** 将返回到平铺列表。对列进行排序会排列每个打开组内的行，并保持组的完整。系统会为已登录用户记住哪些组处于折叠状态。

![仪表板表格模式](../assets/screen-main-dashboard-table-mode.png)

- **服务器名称**：duplicati 服务器（或别名）的名称
  - 名称下方是服务器备注
- **备份名称**：duplicati 服务器中备份的名称。
- **版本**：来自该备份作业最新备份日志的 duplicati 版本。请参阅 [Duplicati Server Version](#duplicati-server-version)。
- **可用版本**：存储在备份目标上的备份版本数量。如果图标显示为灰色，则表示未在日志中收到详细信息。有关详细信息，请参阅 [duplicati 配置说明](../installation/duplicati-server-configuration.md)。
- **备份计数**：duplicati 服务器报告的备份数量。
- **上次备份日期**：接收到上次备份日志的时间戳以及自上次屏幕刷新以来经过的时间。
- **上次备份状态**：接收到的上次备份的状态（成功、警告、错误、Fatal）。
- **持续时间**：备份的持续时间，格式为 HH:MM:SS。
- **警告/错误**：备份日志中报告的警告和错误数量，显示为 `warnings/errors`（例如 `0/0`）。
- **设置**：
  - **通知**：显示新备份日志已配置通知设置的图标。
  - **duplicati 配置**：用于打开 duplicati 服务器 Web 界面的按钮

您可以使用 [显示设置](settings/display-settings.md) 来配置表格大小和其他配置。

表格下方的指标图表使用与卡片侧面板相同的标题。

### 通知图标 {/* #notifications-icons */}

| 图标                                                                                                                               | 通知选项 | 描述                                                                                         |
|------------------------------------------------------------------------------------------------------------------------------------|---------------------|-----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:message-square-off" style={{border: 'none', padding: 0, color: '#9ca3af', background: 'transparent'}} />  | 关闭                 | 接收到新备份日志时不会发送任何通知                                     |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#60a5fa', background: 'transparent'}} /> | 全部                 | 将针对每条新备份日志发送通知，无论其状态如何。                      |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#fbbf24', background: 'transparent'}} /> | 警告            | 仅针对状态为警告、未知、错误或 Fatal 的备份日志发送通知。 |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#f87171', background: 'transparent'}} /> | 错误              | 仅针对状态为错误或 Fatal 的备份日志发送通知。                    |

:::note
此通知设置仅在 **duplistatus** 从 duplicati 服务器接收到新备份日志时适用。备份逾期通知是单独配置的，无论此设置如何，都会发送这些通知。
:::

### 逾期详情 {/* #overdue-details */}

将鼠标悬停在备份逾期警告图标上可显示有关该逾期备份的详细信息。

![逾期详情](../assets/screen-overdue-backup-hover-card.png)

- **已检查**：上次执行逾期检查的时间。在 [备份通知设置](settings/backup-notifications-settings.md) 中配置频率。
- **上次备份**：接收到上次备份日志的时间。
- **预期备份**：预期备份的时间，包括已配置的宽限期（标记为逾期前允许的额外时间）。
- **上次通知**：上次发送逾期通知的时间。

## Duplicati Server Version {/* #duplicati-server-version */}

仪表板显示每台服务器（卡片视图）或备份作业（表格视图）在最新备份日志中报告的 duplicati 版本。

- **显示位置**：位于卡片状态指示器的左侧，以及表格中 **逾期 / 下次运行** 之后的 **版本** 列。您可以从 [显示设置](settings/display-settings.md) 或 [duplicati 版本](settings/duplicati-versions.md) 中隐藏卡片徽章。表格列始终保持可见。
- **颜色**：灰色文本表示该版本与该频道的最新版本一致（或无法进行比较）。黄色警告表示该版本早于该频道的最新版本。
- **工具提示**：悬停或点击版本号以查看更新频道（`stable`、`beta`、`experimental` 或 `canary`）、服务器版本以及该频道可用的最新版本。

**duplistatus** 将备份日志中的版本与 GitHub 上发布的最新 duplicati 版本进行比较。管理员可以查看缓存的频道版本，并在 [设置 → duplicati 版本](settings/duplicati-versions.md) 中配置检查间隔和开始时间。当缓存时间超过所选间隔时，它也会在启动时刷新。成功和失败的 GitHub 更新会记录在 [审计日志](settings/audit-logs-viewer.md) 中，显示为 `duplicati_version_refresh`（由 `startup`、`cron` 或 `manual` 启动）。

:::important
**duplistatus** 不会查询 duplicati 服务器以获取当前运行的版本。它使用在接收到或 [收集](collect-backup-logs.md) 的最后一条备份日志中存储的版本。升级 duplicati 后，仪表板会持续显示之前的版本，直到收到新的备份日志为止。
:::

### 可用的备份版本 {/* #available-backup-versions */}

点击蓝色时钟图标将打开 duplicati 服务器所报告的备份时可用的备份版本列表。

![可用版本](../assets/screen-available-backups-modal.png)

- **备份详情**：显示服务器名称和别名、服务器备注、备份名称以及备份执行的时间。
- **版本详情**：显示版本号、创建日期和时长。

:::note
如果图标显示为灰色，则表示在消息日志中未收到详细信息。
有关详细信息，请参阅 [duplicati 配置说明](../installation/duplicati-server-configuration.md) 。
:::
