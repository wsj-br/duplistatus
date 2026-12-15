# 发送失败记录 {/* #delivery-failures */}

当电子邮件或 ntfy 发送失败时，管理员会在 [Application Toolbar](overview.md#application-toolbar) 中看到一个带有浅红色调的 <IconButton icon="lucide:siren" tone="alert" /> 按钮。当两个通道都正常时，该按钮将保持隐藏，且在登录页面中不显示。普通用户看不到此按钮。

![发送失败记录](../assets/screen-delivery-failures.png)

点击按钮后，每个失败通道（Email、ntfy）将显示一张卡片，而不是为每条审计条目显示一行。每张卡片显示：

- 错误信息，以及在记录 SMTP 响应时的等宽 **原始错误**
- SMTP 主机或 NTFY 主题
- 上次失败时间
- 自上次成功以来，或自您上次清除该通道以来，共有多少次发送失败

**打开电子邮件设置**将跳转至 [Settings → Email](settings/email-settings.md)。**打开 NTFY 设置**将跳转至 [Settings → NTFY](settings/ntfy-settings.md)。

**关闭**仅关闭面板。**清除**将隐藏列出的通道，直到记录到新的失败为止，即使错误文本相同。随后的成功发送将使按钮保持隐藏。这包括 `email_sent`、`notification_sent` 以及该通道成功发送 [每日摘要](settings/daily-summary-settings.md)。
