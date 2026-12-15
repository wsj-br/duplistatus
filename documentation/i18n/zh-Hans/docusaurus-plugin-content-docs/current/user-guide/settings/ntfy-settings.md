# NTFY {/* #ntfy */}

[NTFY](https://github.com/binwiederhier/ntfy) 是一项简单的通知服务，可以将推送通知发送到您的手机或桌面。本节允许您设置通知服务器连接和身份验证。

![NTFY 设置](../../assets/screen-settings-ntfy.png)

| 设置               | 说明                                                                                                                                   |
|:----------------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| **NTFY URL**          | 您的 NTFY 服务器的 URL（默认为公共 `https://ntfy.sh/`）。                                                                      |
| **NTFY 主题**        | 通知的唯一标识符。如果留空，系统将自动生成一个随机主题，或者您可以指定自己的主题。“查看此主题”链接会在上述 NTFY URL 上打开该主题。 |
| **NTFY 访问令牌** | 用于已验证 NTFY 服务器的可选访问令牌。如果您的服务器不需要身份验证，请将此字段留空。               |

<br/>

侧边栏中 **NTFY** 旁边的 <IIcon2 icon="lucide:message-square" color="green"/> 绿色图标表示您的设置有效。如果图标为 <IIcon2 icon="lucide:message-square" color="yellow"/> 黄色，则说明您的设置无效。
当配置无效时，[`Backup Notifications`](backup-notifications-settings.md) 选项卡中的 NTFY 复选框也将变为灰色。

## 可用操作 {/* #available-actions */}

| 按钮                                                                | 说明                                                                                                  |
|:----------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------|
| <IconButton label="保存设置" />                                  | 保存对 NTFY 设置所做的任何更改。                                                                  |
| <IconButton icon="lucide:send-horizontal" label="发送测试消息"/> | 向您的 NTFY 服务器发送测试消息以检查您的配置。                                         |
| <IconButton icon="lucide:qr-code" label="配置您的设备"/>          | 显示一个二维码，允许您快速为 NTFY 通知配置您的移动设备或桌面。 |

如果后续 NTFY 发送失败记录，管理员会在工具栏中看到一个红色警报图标。请参阅 [发送失败记录](../delivery-failures.md)。

## 设备配置 {/* #device-configuration */}

在配置设备之前，您应该先安装 NTFY 应用程序（[请参阅此处](https://ntfy.sh/))。点击 <IconButton icon="lucide:qr-code" label="配置您的设备"/> 按钮，或右键点击应用程序工具栏中的 <SvgButton svgFilename="ntfy.svg" /> 图标，将显示一个二维码。扫描此二维码将自动使用正确的 NTFY 主题配置您的设备以接收通知。

<br/>

<br/>

:::caution
如果您在没有访问令牌的情况下使用公共 **ntfy.sh** 服务器，任何知道您主题名称的人都可以查看您的通知。

为了提供一定程度的隐私，系统会生成一个随机的 12 字符主题，提供超过 3 垓 (3,000,000,000,000,000,000,000) 种可能的组合，使其难以被猜测。

为了提高安全性，请考虑使用 [访问令牌身份验证](https://docs.ntfy.sh/config/#access-tokens) 和 [访问控制列表](https://docs.ntfy.sh/config/#access-control-list-acl) 来保护您的主题，或者 [自托管 NTFY](https://docs.ntfy.sh/install/#docker) 以获得完全控制权。

⚠️ **您有责任保护您的 NTFY 主题。请自行决定是否使用此服务。**
:::

<br/>
<br/>

:::note
 全部产品名称、徽标和商标均为其各自所有者的财产。图标和名称仅用于识别目的，并不暗示认可。
:::
