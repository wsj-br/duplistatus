# 服务器详情 {/* #server-details */}

在仪表板上点击服务器将打开一个页面，其中列出了该服务器的备份。您可以查看所有备份，或者如果服务器配置了多个备份，也可以选择特定的备份。

![服务器详情](../assets/screen-server-backup-list.png)

## 服务器/备份统计信息 {/* #serverbackup-statistics */}

此部分显示服务器上所有备份或单个选定备份的统计信息。

- **备份任务总数**：在此服务器上配置的备份任务总数。
- **备份运行总数**：已执行的备份运行总数（由 duplicati 服务器报告）。
- **可用版本**：可用版本数量（由 duplicati 服务器报告）。
- **平均持续时间**：记录在 **duplistatus** 数据库中的备份平均（中位数）持续时间。
- **上次备份大小**：从上次收到的备份日志中获取的源文件大小。
- **已用存储总量**：上次备份日志中报告的备份目标上的存储使用情况。
- **已上传总量**：记录在 **duplistatus** 数据库中的所有已上传数据的总和。

如果此备份或服务器上的任何备份（当选择 **所有备份** 时）逾期，摘要下方会出现一条消息。

![服务器详情 - 逾期的计划备份](../assets/screen-server-overdue-message.png)

点击 <IconButton icon="lucide:settings" href="settings/backup-monitoring-settings" label="配置"/> 前往 [设置 → 备份监控](settings/backup-monitoring-settings.md)。或者点击工具栏上的 <SvgButton SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> 以打开 duplicati 服务器的 Web 界面并检查日志。

<br/>

## 备份历史 {/* #backup-history */}

此表格列出了所选服务器的备份日志。

![备份历史](../assets/screen-backup-history.png)

- **备份名称**：duplicati 服务器中的备份名称。
- **日期**：备份的时间戳以及自上次屏幕刷新以来经过的时间。
- **状态**：备份的状态（成功、警告、错误、Fatal）。
- **警告/错误**：备份日志中报告的警告/错误数量。
- **可用版本**：备份目标上的可用备份版本数量。如果图标为灰色，则表示未收到详细信息。
- **文件数量、文件大小、已上传大小、持续时间、存储大小**：由 duplicati 服务器报告的值。

:::tip 提示
• 使用 **备份历史** 部分中的下拉菜单来选择 **所有备份** 或此服务器的特定备份。

• 您可以通过点击列标题对任何列进行排序，再次点击可反转排序顺序。
 
• 点击行中的任意位置以查看 [备份详情](#backup-details)。

::: 

:::note
当选择 **所有备份** 时，列表默认按从新到旧的顺序显示所有备份。
:::

<br/>

## 备份详情 {/* #backup-details */}

点击仪表板（表格视图）中的状态徽章或备份历史表格中的任何行，即可显示详细的备份信息。

![备份详情](../assets/screen-backup-detail.png)

- **服务器详细信息**：服务器名称、别名和备注。
- **备份信息**：备份的时间戳及其 ID。
- **备份统计信息**：已报告计数器、大小和持续时间的摘要。
- **日志摘要**：已报告消息的数量。
- **可用版本**：可用版本列表（仅在日志中接收到相关信息时显示）。
- **消息/警告/错误**：从 duplicati 接收到的执行日志条目。副标题指示报告包含的条目数少于报告总数时的情况。

<br/>

:::note
[duplicati 配置说明](../installation/duplicati-server-configuration.md#log-lines-and-available-versions)解释了如何包含日志条目并调整报告限制。可用版本报告为所选运行页，共；duplistatus 不会验证这些版本是否仍可恢复。
:::
