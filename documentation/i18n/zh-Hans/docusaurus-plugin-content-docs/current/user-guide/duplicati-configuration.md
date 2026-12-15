# duplicati 配置 {/* #duplicati-configuration */}

<SvgButton svgFilename="duplicati_logo.svg" /> 按钮位于 [Application Toolbar](overview.md#application-toolbar) 上，点击后会在新标签页中打开 duplicati 服务器的 Web 界面。

您可以从下拉列表中选择服务器。如果您已经选择了服务器（通过点击其卡片）或正在查看其详细信息，该按钮将直接打开该特定服务器的 duplicati 配置。

![duplicati 配置](../assets/screen-duplicati-configuration.png)

- 服务器列表将显示 `server name` 或 `server alias (server name)`。
- 服务器地址在 [设置 → 服务器](settings/server-settings.md) 中进行配置。
- 当您使用 <IconButton icon="lucide:download" height="16" href="collect-backup-logs" /> [收集备份日志](collect-backup-logs.md) 功能时，应用程序会自动保存服务器的 URL。
- 如果服务器地址尚未配置，则服务器不会出现在服务器列表中。

## 访问旧版 duplicati UI {/* #accessing-the-old-duplicati-ui */}

如果您在使用新的 duplicati Web 界面 (`/ngclient/`) 时遇到登录问题，您可以右键点击 <SvgButton svgFilename="duplicati_logo.svg" /> 按钮或服务器选择弹出窗口中的任何服务器项，以在新标签页中打开旧版 duplicati UI (`/ngax/`)。

<br/><br/>

:::note
 全部产品名称、徽标和商标均为其各自所有者的财产。图标和名称仅用于识别目的，并不暗示认可。
:::
