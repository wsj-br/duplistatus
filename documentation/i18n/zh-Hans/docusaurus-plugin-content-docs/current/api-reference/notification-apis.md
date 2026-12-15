# 通知系统 {/* #notification-system */}

## 测试通知 - `/api/notifications/test` {/* #test-notification---apinotificationstest */}
- **端点**: `/api/notifications/test`
- **方法**: POST
- **描述**: 发送测试通知（简单通知、基于模板的通知或电子邮件）以验证通知配置。
- **身份验证**: 需要管理员会话和 CSRF 令牌
- **请求正文**:
  简单测试:

    ```json
    {
      "type": "simple",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      }
    }
    ```

模板测试:

    ```json
    {
      "type": "template",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      },
      "template": {
        "title": "Test Title",
        "message": "Test message with {variable}",
        "priority": "default",
        "tags": "test"
      }
    }
    ```

电子邮件测试:

    ```json
    {
      "type": "email"
    }
    ```

- **响应**:
  简单测试:

  ```json
  {
    "message": "Test notification sent successfully"
  }
  ```

模板测试:

  ```json
  {
    "success": true,
    "message": "Test notifications sent successfully via NTFY and Email",
    "channels": ["NTFY", "Email"]
  }
  ```

电子邮件测试:

  ```json
  {
    "message": "Test email sent successfully"
  }
  ```

测试电子邮件内容显示:
  - SMTP 服务器主机名和端口
  - 连接类型 (普通 SMTP, STARTTLS, 或 直接 SSL/TLS)
  - SMTP 身份验证要求状态
  - SMTP 用户名（仅在需要身份验证时显示）
  - 收件人电子邮件
  - 用于电子邮件的发件人地址和发件人名称
  - 测试时间戳
- **错误响应**:
  - `401`: 未经授权 - 会话或 CSRF 令牌无效
  - `400`: NTFY 配置是必需的、配置无效或电子邮件未配置
  - `500`: 发送测试通知失败，包含错误详情
- **备注**:
  - 支持简单测试消息、基于模板的通知和电子邮件测试
  - 模板测试使用示例数据来替换模板变量
  - 在测试消息中包含时间戳
  - NTFY 测试使用存储的 NTFY 配置；不使用客户端提供的 NTFY URL
  - 使用 `accessToken` 字段进行身份验证（如果已存储）
  - 对于模板测试，会同时向 NTFY 和电子邮件（如果已配置）发送通知
  - 电子邮件测试需要设置 SMTP 配置
  - 测试电子邮件端点在读取 SMTP 配置前会清除请求缓存，确保外部脚本更新配置后能立即在测试邮件中反映出来
  - 模板测试和“每日摘要”立即发送功能会绕过每个备份的抑制设置

## 预览通知模板 - `/api/notifications/preview` {/* #preview-notification-template---apinotificationspreview */}
- **端点**: `/api/notifications/preview`
- **方法**: POST
- **描述**: 使用生产环境 Markdown 渲染器渲染通知模板而不发送。正文包含 `kind` (`success`, `warning`, `overdueBackup`, 或 `dailySummaryEmail`) 以及正在编辑的模板。“每日摘要”预览使用当前的实时快照；其他类型使用确定性的示例值。电子邮件 HTML 旨在用于沙盒 iframe。成功、警告/错误 和 逾期备份 也会返回 NTFY 有效负载 (`ntfyMessage`)；任何 GFM 表格标题都会被省略，正文行将显示为纯文本。
- **身份验证**: 需要有效的会话和 CSRF 令牌

## 检查逾期备份 - `/api/notifications/check-overdue` {/* #check-overdue-backups---apinotificationscheck-overdue */}
- **端点**: `/api/notifications/check-overdue`
- **方法**: POST
- **描述**: 手动触发逾期备份检查并发送通知。
- **身份验证**: 需要有效的会话和 CSRF 令牌
- **响应**:

  ```json
  {
    "message": "Overdue backup check completed",
    "statistics": {
      "totalBackupConfigs": 5,
      "checkedBackups": 5,
      "overdueBackupsFound": 2,
      "notificationsSent": 2
    }
  }
  ```

- **错误响应**:
  - `500`: 检查逾期备份失败
- **备注**:
  - 手动触发逾期备份检查
  - 返回有关检查过程的统计信息
  - 为发现的逾期备份发送通知

## 通知通道警报 - `/api/notification-channel-alerts` {/* #notification-channel-alerts---apinotification-channel-alerts */}

- **端点**: `/api/notification-channel-alerts`
- **方法**: GET, POST
- **描述**: 列出已登录管理员的未处理电子邮件和 NTFY 发送失败记录，或清除所列通道，直到记录到新的失败为止。
- **身份验证**: 需要管理员会话。POST 请求还需要 `X-CSRF-Token` 标头中的 CSRF 令牌。
- **请求正文** (POST):

  ```json
  {
    "channels": ["email", "ntfy"]
  }
  ```

`channels` 必须包含 `email` 和 `ntfy` 中的一项或两项。
- **响应**：

  ```json
  {
    "alerts": [
      {
        "channel": "email",
        "error": "SMTP authentication failed",
        "latestTimestamp": "2026-09-23 22:10:00",
        "failureCount": 3,
        "settingsTab": "email",
        "host": "smtp.gmail.com"
      }
    ]
  }
  ```

每个警报包含 `channel`、`error`（最多 500 个字符）、`latestTimestamp`、`failureCount` 和 `settingsTab`（`email` 或 `ntfy`）。电子邮件警报可能包含 `host`。NTFY 警报可能包含 `topic`。
- **错误响应**：
  - `400` `INVALID_CONFIGURATION`：POST 正文缺失，或者 `channels` 为空或包含未知值
  - `500` `INTERNAL_ERROR`：读取或清除警报失败
- **说明**：
  - GET 返回该管理员仍处于失败状态的通道
  - POST 为每个列出的当前打开的通道记录管理员级别的清除操作，然后返回剩余的警报
  - 即使错误文本未更改，后续的失败也会再次显示该通道
  - 该通道后续的成功交付会使其保持隐藏状态
  - 清除标记存储在配置中，且不包含机密信息

## 清除备份逾期时间戳 - `/api/notifications/clear-overdue-timestamps` {/* #clear-overdue-timestamps---apinotificationsclear-overdue-timestamps */}
- **端点**：`/api/notifications/clear-overdue-timestamps`
- **方法**：POST
- **描述**：清除所有备份逾期通知时间戳，允许再次发送通知。
- **身份验证**: 需要有效的会话和 CSRF 令牌
- **响应**:

  ```json
  {
    "message": "Overdue backup notification timestamps cleared successfully"
  }
  ```

- **错误响应**：
  - `500`：清除备份逾期时间戳失败
- **说明**：
  - 清除所有备份逾期通知时间戳
  - 允许再次发送通知
  - 用于测试通知系统
