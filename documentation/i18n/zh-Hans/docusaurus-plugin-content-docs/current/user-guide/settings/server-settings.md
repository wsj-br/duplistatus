# 服务器 {/* #server */}

您可以在此处为您的服务器配置别名、描述其功能的备注，以及 duplicati 服务器的 Web 地址。

![服务器设置](../../assets/screen-settings-server.png)

| 设置 | 描述 |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **服务器名称** | 在 duplicati 服务器中配置的服务器名称。如果为服务器设置了密码，则会显示 <IIcon2 icon="lucide:key-round" color="#42A5F5"/>。该名称遵循备份日志中报告的 `--machine-name`，并在 duplicati 中更改时进行更新；[收集备份日志](../collect-backup-logs.md#how-the-collection-process-works) 不会重命名现有服务器。当两台服务器报告相同的名称时，后一个服务器将以带编号的后缀（例如 `oc-micro (2)`）存储。使用 **别名** 可更改服务器的显示方式。 |
| **别名** | 服务器的昵称或易于阅读的名称。将鼠标悬停在别名上时，它会显示其名称；在某些情况下，为了清晰起见，它会显示别名以及括号中的名称。 |
| **备注** | 用于描述服务器功能、安装位置或任何其他信息的自由文本。配置后，它将显示在服务器的名称或别名旁边。 |
| **版本** | 来自最新备份日志的 duplicati 版本，具有与 [仪表板](../dashboard.md#duplicati-server-version) 相同的颜色和工具提示。灰色文本表示当前版本或不可用；黄色警告表示版本过时。 |
| **Web 界面地址 (URL)** | 配置用于访问 duplicati 服务器 UI 的 URL。支持 `HTTP` 和 `HTTPS` URL。 |
| **状态**                      | 显示测试结果或收集备份日志的结果                                                                                                                                              |
| **操作** | 您可以进行测试、打开 duplicati 界面、收集日志并设置密码，详情请见下文。 |

<br/>
:::note
如果 Web 界面地址 (URL) {{未配置}}，则 <SvgIcon svgFilename="duplicati_logo.svg" /> 按钮
将在所有页面中禁用，并且该服务器将不会显示在 [duplicati 配置](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/> 列表中。
:::

<br/>

## 服务器组 {/* #server-groups */}

当至少 {{一个组}} 包含服务器时，列表将使用与 {{备份监控}} 相同的可折叠组。**管理服务器组** 位于 **保存更改** 旁边，并打开 [服务器组](server-groups-settings.md)。在组包含服务器之前，页面保持为普通列表。

新发现的服务器最初处于未分组状态。仪表板可以按这些组进行筛选。请参阅 [服务器筛选](../dashboard.md#server-filtering)。

## 每个服务器的可用操作 {/* #available-actions-for-each-server */}

| 按钮 | 描述 |
|:------------------------------------------------------------------------------------------------------------|:------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="测试"/> | 测试与 duplicati 服务器的连接。 |
| <SvgButton svgFilename="duplicati_logo.svg" /> | 在新的浏览器标签页中打开 duplicati 服务器的 Web 界面。 |
| <IconButton icon="lucide:download" /> | 从 duplicati 服务器 {{收集备份日志}}。 |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; 或 <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | 更改或设置 duplicati 服务器的密码以收集备份。 |

<br/>

:::info[重要]

为了保护您的安全，您只能执行以下操作：
- 设置服务器密码
- 完全移除（删除）密码
 
密码以加密形式存储在数据库中，且绝不会在用户界面中显示。
:::

<br/>

## 所有服务器的可用操作 {/* #available-actions-for-all-servers */}

| 按钮                                                     | 说明                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="保存更改" />                        | 保存对服务器设置所做的更改。   |
| <IconButton icon="lucide:fast-forward" label="全部测试"/>  | 测试与所有 duplicati 服务器的连接。   |
| <IconButton icon="lucide:import" label="全部收集 (#)"/> | 从所有 duplicati 服务器收集备份日志。 |

<br/>
