# 时区 {/* #timezone */}

应用程序用户界面的日期和时间将根据浏览器的设置进行显示。日志记录仍使用 `TZ` 环境变量。每日摘要通知使用保存在 [设置 → 每日摘要](../user-guide/settings/daily-summary-settings.md) 中的 IANA 时区，而不是 `TZ`。非每日摘要的其他通知时间戳仍遵循 `TZ`。

如果未设置此环境变量，则默认值为 `TZ=Europe/London`。

:::note
通知的语言和区域设置（数字和日期格式）可以在 [设置 → 模板](../user-guide/settings/notification-templates.md) 中进行配置。
:::

## 配置时区 {/* #configuring-the-timezone */}

应用程序用户界面的日期和时间将根据浏览器的设置进行显示。日志记录仍使用 `TZ` 环境变量。每日摘要通知使用保存在 [设置 → 每日摘要](../user-guide/settings/daily-summary-settings.md) 中的 IANA 时区，而不是 `TZ`。非每日摘要的其他通知时间戳仍遵循 `TZ`。

如果未设置此环境变量，则默认值为 `TZ=Europe/London`。

例如，要将时区更改为圣保罗，请将这些行添加到 `duplistatus` 目录中的 `compose.yml`：

```yaml
environment:
  - TZ=America/Sao_Paulo
```

或者在命令行（Docker 或 Podman）中传递环境变量：

```bash
  --env TZ=America/Sao_Paulo
```

### 使用您的 Linux 配置 {/* #using-your-linux-configuration */}

要获取 Linux 主机的配置，您可以执行：

```bash
echo TZ=\"$(</etc/timezone)\"
```

### 时区列表 {/* #list-of-timezones */}

您可以在此处找到时区列表：[维基百科：tz 数据库时区列表](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List)
