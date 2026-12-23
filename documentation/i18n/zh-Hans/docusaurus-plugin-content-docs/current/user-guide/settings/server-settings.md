# 服务器 {/* #server */}

使用此页面为每台服务器设置别名，添加描述性备注，并设置其 duplicati 界面的 Web 地址。

管理员还可以点击 [**设置新服务器**](#set-up-new-server)（位于 **管理服务器组** 旁边）来连接到 duplicati 服务器、应用 HTTP 报告设置，并可选择性地收集其现有的备份日志。

![服务器设置](../../assets/screen-settings-server.png)

| 设置 | 描述 |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **服务器名称** | 在 duplicati 中配置的服务器名称。当服务器设置了密码时，会显示一个 <IIcon2 icon="lucide:key-round" color="#42A5F5"/> 图标。该名称来自备份日志中报告的 `--machine-name`，并在 duplicati 中更改时自动更新；[收集备份日志](../collect-backup-logs.md#how-the-collection-process-works) 不会重命名现有服务器。如果两台服务器报告相同的名称，则后一个服务器将以带编号的后缀存储（例如 `oc-micro (2)`）。要更改服务器的显示方式，请设置 **别名**。 |
| **别名**                       | 一个友好且易于阅读的服务器名称。将鼠标悬停在别名上会显示服务器名称。在有助于避免混淆的情况下，两者会显示为 **别名 (服务器名称)**。                     |
| **备注** | 描述服务器的自由文本，例如其用途或位置。设置后，它将显示在服务器名称或别名旁边。 |
| **版本** | 来自最新备份日志的 duplicati 版本，具有与 [仪表板](../dashboard.md#duplicati-server-version) 上相同的颜色和工具提示。灰色文本表示版本为最新或未知；黄色表示版本已过时。 |
| **Web 界面地址 (URL)** | duplicati 服务器 Web 界面的 URL。支持 `HTTP` 和 `HTTPS` URL。 |
| **状态**                      | 上次连接测试或备份日志收集的结果。                                                                                                                             |
| **操作** | 测试连接、打开 duplicati 界面、收集备份日志或设置密码。请参阅 [每个服务器的可用操作](#available-actions-for-each-server)。 |

<br/>

:::note
如果未设置 Web 界面地址 (URL)，则 <SvgIcon svgFilename="duplicati_logo.svg" /> 按钮在每个页面上均被禁用，且该服务器不会列在 [duplicati 配置](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/> 中。
:::

<br/>

## 设置新服务器 {/* #set-up-new-server */}

管理员可以直接从此页面将 **duplistatus** 连接到 duplicati 服务器。点击 **管理服务器组** 旁边的 **设置新服务器**。当尚未注册任何服务器时，该按钮也会显示，且空仪表板会链接到此处。您可以使用相同的对话框更新已注册服务器的报告设置。

![设置新服务器](../../assets/screen-setup-server-modal.png)

1. 在 **选择服务器** 中，保留 **+ 新建服务器**，或选择一个已注册的服务器以更新其报告设置。
2. 输入 duplicati **主机名**（名称或 IP 地址）和 **端口**（默认 `8200`）。
3. 输入 duplicati **密码**。对于已存储密码的已注册服务器，除非密码已更改，否则请将此字段留空。
4. 检查 **duplistatus URL**。它默认为此 **duplistatus** 服务器的 `/api/upload` 地址，且 duplicati 必须能够访问它。如果需要 [API 密钥](api-keys-settings.md)，请附加 `?api_key=` 以及一个上传范围的密钥。
5. 可选操作：更改 **最大日志行数**（默认值为 `500`）。输入 `0` 表示不设限制。
6. 保持 **立即收集备份日志**处于开启状态，以便立即导入现有的备份历史。
7. 点击 **设置服务器**。

**duplistatus** 随后会连接到 duplicati，写入与其 duplicati 版本匹配的 HTTP 报告选项，并注册服务器。它会设置 `--send-http-log-level=Information` 和 `--allow-paths-in-log-messages=True`，并使用 `--send-http-json-urls` 或 `--send-http-url` 配置 JSON 报告。如果您更倾向于自行应用这些选项，请参阅 [Duplicati Server Configuration](../../installation/duplicati-server-configuration.md)。

在 duplicati 2.4 及更高版本中，全新安装可能尚无 `machine-id`。在这种情况下，**设置新服务器** 会以其报告的机器名称注册服务器，并在收到第一份备份报告时替换此临时 ID。请参阅 [收集备份日志](../collect-backup-logs.md#troubleshooting-collection-issues)。

## 服务器组 {/* #server-groups */}

一旦至少有一个组包含服务器，列表就会以与 备份监控 相同的可折叠组形式显示。在此之前，它只是一个普通列表。**管理服务器组**（位于 **全部收集** 旁边）会打开 [Server Groups](server-groups-settings.md)。

新服务器最初处于未分组状态，除非其第一份报告是通过 [group-scoped upload key](api-keys-settings.md) 接收的；在这种情况下，它们会被直接添加到该组中。如果服务器是通过 **收集备份日志** 首次注册的，请在使用该组的上传密钥之前将其分配给该组。您还可以 [filter the dashboard by group](../dashboard.md#server-filtering)。

## 每个服务器的可用操作 {/* #available-actions-for-each-server */}

| 按钮                                                                                                      | 描述                                                                                         |
|:------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="测试"/>                                                               | 测试与 duplicati 服务器的连接。                                                        |
| <SvgButton svgFilename="duplicati_logo.svg" /> | 在新的浏览器标签页中打开 duplicati 服务器的 Web 界面。 |
| <IconButton icon="lucide:download" />                                                                       | 从 duplicati 服务器收集备份日志。                          |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; 或 <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | 设置或更改用于收集备份日志的密码。设置密码后会显示钥匙图标。 |

<br/>

:::info[重要]

出于安全考虑，您只能：
- 为服务器设置新密码
- 移除（删除）现有密码

密码以加密形式存储在数据库中，且绝不会在用户界面中显示。
:::

<br/>

## 所有服务器的可用操作 {/* #available-actions-for-all-servers */}

| 按钮                                                     | 描述                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="保存更改" />                        | 保存您对服务器设置所做的更改。       |
| <IconButton icon="lucide:fast-forward" label="全部测试"/>  | 测试与所有 duplicati 服务器的连接。   |
| <IconButton icon="lucide:import" label="全部收集 (#)"/> | 从全部 duplicati 服务器收集备份日志。数字显示将要收集的服务器数量。 |
| <IconButton icon="lucide:server-plus" label="设置新服务器"/> | 连接到 duplicati 服务器，应用 HTTP 报告设置，并可选择收集备份日志。仅供管理员使用。请参阅 [设置新服务器](#set-up-new-server)。 |
| <IconButton icon="lucide:folder-tree" label="管理服务器组"/> | 打开 [Server Groups](server-groups-settings.md)。仅供管理员使用。 |

<br/>
