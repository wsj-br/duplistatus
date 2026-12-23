# 身份验证和安全性 {/* #authentication--security */}

应用程序 API 使用基于会话的身份验证，并使用 CSRF 令牌保护已验证的写入操作。由 duplicati 和 Homepage 使用的外部 API 不使用会话或 CSRF 令牌。它们可能需要作用域 API 密钥、IP 白名单，或两者兼有。默认情况下，两者均不需要。`/api/upload` 还具有可配置的正文大小上限和速率限制。

## 基于会话的身份验证 {/* #session-based-authentication */}

受保护的 GET 请求需要已验证的会话 Cookie，但不需要 CSRF 令牌。受保护的写入操作还需要 CSRF 令牌。已验证的会话在登录 90 天后过期。活动和 CSRF 刷新不会延长服务器端的过期时间。生产环境启动和数据库还原会清除现有会话。**记住我** 复选框仅在浏览器中存储用户名。

### 会话管理 {/* #session-management */}
1. **开始会话**：GET `/api/csrf` 以获取令牌和登录前会话 Cookie。
2. **登录**：使用 Cookie 和 `X-CSRF-Token` 标头将凭据 POST 到 `/api/auth/login`。保留登录返回的新 `sessionId` Cookie。
3. **使用受保护的 API**：发送新 Cookie。对于写入操作，请在登录后从 `/api/csrf` 获取令牌并将其包含在 `X-CSRF-Token` 中。
4. **检查或结束会话**：GET `/api/auth/me` 以获取已验证的用户，或使用 Cookie 和令牌 POST 到 `/api/auth/logout` 以注销。

### CSRF 保护 {/* #csrf-protection */}
对于受保护的写入操作，请在 `X-CSRF-Token` 标头中传递当前会话的令牌。登录后请请求新令牌，因为登录会替换登录前的会话。

### 受保护的端点 {/* #protected-endpoints */}
已验证的应用程序 API 路由示例：

- **服务器管理**：`/api/servers/:id` (PATCH, DELETE), `/api/servers/:id/server-url` (PATCH), `/api/servers/:id/password` (PATCH, GET)
- **服务器组**：`/api/server-groups` (GET, POST)，以及 [组管理路由](administration-apis.md#server-groups---apiserver-groups)
- **配置管理**：`/api/configuration/email` (GET, POST, DELETE), `/api/configuration/unified` (GET), `/api/configuration/ntfy` (GET), `/api/configuration/notifications` (GET, POST), `/api/configuration/backup-settings` (POST), `/api/configuration/templates` (POST), `/api/configuration/overdue-tolerance` (GET, POST), `/api/configuration/daily-summary` (GET, POST), `/api/configuration/daily-summary/send` (POST), `/api/configuration/daily-summary/retry` (POST), `/api/configuration/daily-summary/preview` (POST)
- **通知系统**：`/api/notifications/test` (POST), `/api/notifications/preview` (POST), `/api/notification-channel-alerts` (GET, POST) - 需要管理员权限；POST 操作还需要 CSRF 令牌
- **Cron 配置**：`/api/cron-config` (GET, POST)
- **Cron 代理**：`/api/cron/*` (GET, POST) - 将请求代理到 cron 服务。POST 操作需要管理员权限。Cron 进程默认绑定到 `127.0.0.1`；当设置了 `CRON_SERVICE_SECRET` 时，修改 cron 服务路由需要 `X-Cron-Service-Secret`。
- **组每日摘要**：`/api/configuration/daily-summary/group-reports` (GET, POST)，以及 [组报告管理路由](configuration-apis.md#group-summaries---apiconfigurationdaily-summarygroup-reports)
- **图表数据**：`/api/chart-data/*` (GET)
- **仪表板**：`/api/dashboard` (GET)
- **服务器详情**：`/api/servers` (GET), `/api/servers/:id` (GET), `/api/detail/:serverId` (GET)
- **审计日志**：`/api/audit-log` (GET), `/api/audit-log/download` (GET), `/api/audit-log/filters` (GET), `/api/audit-log/retention` (PATCH), `/api/audit-log/cleanup` (POST) - 写入操作需要管理员权限
- **用户管理**：`/api/users` (GET, POST, PATCH, DELETE) - 需要管理员权限
- **数据库管理**: `/api/database/backup` (GET), `/api/database/restore` (POST) - 需要管理员权限
- **应用程序日志**: `/api/application-logs` (GET), `/api/application-logs/export` (GET) - 需要管理员权限
- **备份集合**: `/api/backups/collect` (POST) - 需要会话和 CSRF 令牌
- **服务器设置**: `/api/servers/setup` (POST) - 需要管理员会话和 CSRF 令牌
- **备份计划同步**: `/api/backups/sync-schedule` (POST) - 需要会话和 CSRF 令牌
- **逾期检查**: `/api/notifications/check-overdue` (POST) - 需要会话和 CSRF 令牌
- **清除逾期时间戳**: `/api/notifications/clear-overdue-timestamps` (POST) - 需要会话和 CSRF 令牌

### 外部端点 {/* #external-endpoints */}
这些路由不使用会话 cookie 或 CSRF。身份验证是可选的，并在“设置”中进行配置：

- `/api/upload` - 来自 duplicati 的备份数据上传（上传范围密钥，大小和速率限制）
- `/api/lastbackup/:serverId` - 最新备份状态（读取范围密钥）
- `/api/lastbackups/:serverId` - 最新备份状态（读取范围密钥）
- `/api/summary` - 总体摘要数据（读取范围密钥）
- `/api/health` - 健康检查端点（从不使用密钥；轻量级 SQLite 探测；基于 IP 的速率限制）
- `/api/ping` - 连接探测（从不使用密钥；基于 IP 的速率限制）

当 **Require API keys** 为 关闭 时，前四个路由接受带或不带密钥的请求：记录有效的匹配范围密钥；忽略错误的密钥。当开关为 开启 时，如果没有有效的密钥，它们将返回 `401`，如果密钥范围不匹配，则返回 `403`。`/api/health` 和 `/api/ping` 从不使用密钥。请参阅 [API 密钥](../user-guide/settings/api-keys-settings.md) 和 [IP 白名单](../user-guide/settings/ip-allowlist-settings.md)。

### 使用示例（会话 + CSRF） {/* #usage-example-session--csrf */}
对于登录后的同源请求，浏览器会自动发送会话 Cookie：

```typescript
const csrfResponse = await fetch('/api/csrf');
if (!csrfResponse.ok) throw new Error('Could not get a CSRF token');
const { token } = await csrfResponse.json();

const response = await fetch('/api/server-groups', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': token
  },
  body: JSON.stringify({ name: 'Office' })
});
if (!response.ok) throw new Error('Could not create the group');
```

## 身份验证端点 {/* #authentication-endpoints */}

### 登录 - `/api/auth/login` {/* #login---apiauthlogin */}
- **端点**: `/api/auth/login`
- **方法**: POST
- **描述**: 对用户进行身份验证并创建会话。支持在失败尝试后锁定账户以及密码更改要求。
- **身份验证**：发送来自 `/api/csrf` 的登录前会话 Cookie 和 CSRF 令牌。不需要已登录用户。
- **请求正文**：

  ```json
  {
    "username": "admin",
    "password": "password123"
  }
  ```

- **响应**（成功）:

  ```json
  {
    "success": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "keyChanged": false
  }
  ```

- **错误响应**：所有错误响应均包含 `error`（英文消息）和 `errorCode`（用于客户端翻译的稳定代码）。
  - `400`：缺少用户名或密码 — `errorCode: "REQUIRED_CREDENTIALS"`
  - `401`：用户名或密码无效 — `errorCode: "INVALID_CREDENTIALS"`
  - `403`：由于登录失败次数过多，账户已被锁定 — `errorCode: "ACCOUNT_LOCKED"`（包含 `lockedUntil` 和 `minutesRemaining`）
  - `500`：内部服务器错误 — `errorCode: "INTERNAL_ERROR"`
  - `503`：数据库未就绪 — `errorCode: "DATABASE_NOT_READY"`
- **注意事项**：
  - 登录失败 5 次后，账户将被锁定 15 分钟
  - 登录失败尝试会被跟踪并记录
  - 登录操作会替换登录前的会话，并设置一个新的 `sessionId` Cookie，其最大时长为 90 天
  - 如果用户设置了 `mustChangePassword` 标志，则应将其重定向至更改密码页面
  - 所有登录尝试（成功和失败）都会记录到审计日志中

### 注销 - `/api/auth/logout` {/* #logout---apiauthlogout */}
- **端点**: `/api/auth/logout`
- **方法**: POST
- **描述**: 注销当前用户并销毁其会话。
- **身份验证**: 需要有效的会话和 CSRF 令牌
- **响应**（成功）:

  ```json
  {
    "success": true,
    "message": "Logged out successfully",
    "successCode": "LOGGED_OUT"
  }
  ```

- **错误响应**: 包含 `error` 和 `errorCode` 以供客户端翻译。
  - `400`: 无活动会话 — `errorCode: "NO_ACTIVE_SESSION"`
  - `500`: 内部服务器错误 — `errorCode: "INTERNAL_ERROR"`
- **备注**:
  - 会话 Cookie 会在响应中清除
  - 注销操作会记录到审计日志
  - 会话会立即失效

### 获取当前用户 - `/api/auth/me` {/* #get-current-user---apiauthme */}
- **端点**: `/api/auth/me`
- **方法**: GET
- **描述**: 返回当前已验证的用户信息，或指示当前无用户登录。
- **身份验证**: 需要有效的会话（但不需要已登录用户）
- **响应**（已验证）:

  ```json
  {
    "authenticated": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "preferences": {
      "uiLocale": "en-GB",
      "theme": "system"
    }
  }
  ```

- **响应**（未验证）:

  ```json
  {
    "authenticated": false,
    "user": null
  }
  ```

- **错误响应**：包含 `error` 和 `errorCode` 以进行客户端翻译。
  - `500`：内部服务器错误 — `errorCode: "INTERNAL_ERROR"`
- **说明**：
  - 可以在未登录用户的情况下调用（返回 `authenticated: false`）
  - 可用于在页面加载时检查身份验证状态
  - 登录后，`preferences` 为存储的显示和语言对象，如果该用户尚未保存首选项，则为 `null`

### 更新用户首选项 - `/api/user/preferences` {/* #update-user-preferences---apiuserpreferences */}
- **端点**: `/api/user/preferences`
- **方法**: PATCH
- **描述**: 更新已登录用户的显示和语言首选项。未知字段将被忽略。无效的已知字段将被拒绝。
- **身份验证**：需要已登录的会话和 CSRF 令牌
- **请求正文**（部分）：

  ```json
  {
    "uiLocale": "de",
    "theme": "dark",
    "formatLocale": "en-GB"
  }
  ```

- **响应**（成功）:

  ```json
  {
    "preferences": {
      "uiLocale": "de",
      "theme": "dark",
      "formatLocale": "en-GB"
    }
  }
  ```

- **错误响应**：包含 `error` 和 `errorCode` 以进行客户端翻译。
  - `400`：无效的首选项 — `errorCode: "PREFERENCES_INVALID"`
  - `401`：需要身份验证
  - `500`：内部服务器错误 — `errorCode: "INTERNAL_ERROR"`
- **注意**：
  - 仅读取和写入当前用户的 `user.<userId>` 配置行
  - 缺失的行将根据默认值及提供的字段进行创建

### 更改密码 - `/api/auth/change-password` {/* #change-password---apiauthchange-password */}
- **端点**: `/api/auth/change-password`
- **方法**: POST
- **描述**: 为当前已验证的用户更改密码。如果设置了 `mustChangePassword`，则跳过当前密码验证。
- **身份验证**: 需要有效的会话和 CSRF 令牌（需要已登录用户）
- **请求主体**:

  ```json
  {
    "currentPassword": "old-password",
    "newPassword": "new-secure-password"
  }
  ```

- `currentPassword`: 如果 `mustChangePassword` 为 true 则可选，否则为必填
  - `newPassword`: 必填，必须符合密码策略要求
- **响应**（成功）:

  ```json
  {
    "success": true,
    "message": "Password changed successfully",
    "successCode": "PASSWORD_CHANGED"
  }
  ```

- **错误响应**: 包含 `error` 和 `errorCode` 以供客户端翻译。策略违规可能包含 `validationErrors`（字符串数组）。
  - `400`: 缺少新密码 — `errorCode: "NEW_PASSWORD_REQUIRED"`
  - `400`: 违反密码策略 — `errorCode: "POLICY_NOT_MET"`（可能包含 `validationErrors`）
  - `400`: 新密码与当前密码相同 — `errorCode: "NEW_PASSWORD_SAME_AS_CURRENT"`
  - `401`: 当前密码不正确 — `errorCode: "CURRENT_PASSWORD_INCORRECT"`
  - `404`: 找不到用户 — `errorCode: "USER_NOT_FOUND"`
  - `500`: 内部服务器错误 — `errorCode: "INTERNAL_ERROR"`
- **备注**:
  - 新密码必须符合密码策略要求（长度、复杂性等）
  - 如果设置了 `mustChangePassword` 标志，则跳过当前密码验证
  - 成功更改密码后，`mustChangePassword` 标志会被清除
  - 密码更改会记录到审计日志
  - 新密码必须与当前密码不同

### 检查管理员必须更改密码 - `/api/auth/admin-must-change-password` {/* #check-admin-must-change-password---apiauthadmin-must-change-password */}
- **端点**: `/api/auth/admin-must-change-password`
- **方法**: GET
- **描述**: 检查管理员用户是否必须更改其密码。此端点是公开的（无需身份验证），因为它仅返回一个布尔标志。
- **响应**:

  ```json
  {
    "mustChangePassword": false
  }
  ```

- **错误响应**:
  - `500`: 内部服务器错误 (出错时返回 `mustChangePassword: false` 以避免在存在数据库问题时显示提示)
- **说明**:
  - 公共端点，无需身份验证
  - 如果管理员用户不存在，则返回 `false`
  - 用于确定是否应显示密码更改提示
  - 出错时，返回 `false` 以避免在存在数据库问题时显示提示

### 获取密码策略 - `/api/auth/password-policy` {/* #get-password-policy---apiauthpassword-policy */}
- **端点**: `/api/auth/password-policy`
- **方法**: GET
- **描述**: 返回当前的密码策略配置。此端点为公共端点（无需身份验证），因为前端验证需要用到它。
- **响应**:

  ```json
  {
    "minLength": 8,
    "requireUppercase": true,
    "requireLowercase": true,
    "requireNumbers": true,
    "requireSpecialChars": false
  }
  ```

- **错误响应**: 包括 `error` 和 `errorCode` 以供客户端翻译。
  - `500`: 无法检索密码策略 — `errorCode: "POLICY_RETRIEVE_FAILED"`
- **说明**:
  - 公共端点，无需身份验证
  - 由前端组件用于显示密码要求并在提交前验证密码
  - 策略通过环境变量 (`PWD_ENFORCE`, `PWD_MIN_LEN`) 进行配置
  - 默认密码检查（防止使用默认管理员密码）始终强制执行，无论策略设置如何

### 认证 API 错误和成功代码（国际化） {/* #auth-api-error-and-success-codes-i18n */}

身份验证端点除了返回人类可读的 `error` 或 `message` 字段外，还会返回一个稳定的 `errorCode`（成功时返回 `successCode`）。`error` 和 `message` 的值均为英文。客户端应使用这些代码查找本地化字符串，以便 UI 以用户选择的语言显示消息。

| 端点 | 成功代码 | 错误代码 |
|----------|--------------|-------------|
| `/api/auth/login` | — | `REQUIRED_CREDENTIALS`, `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `DATABASE_NOT_READY`, `INTERNAL_ERROR` |
| `/api/auth/logout` | `LOGGED_OUT` | `NO_ACTIVE_SESSION`, `INTERNAL_ERROR` |
| `/api/auth/me` | — | `INTERNAL_ERROR` |
| `/api/user/preferences` | — | `PREFERENCES_INVALID`, `INTERNAL_ERROR` |
| `/api/auth/change-password` | `PASSWORD_CHANGED` | `NEW_PASSWORD_REQUIRED`, `POLICY_NOT_MET`, `USER_NOT_FOUND`, `CURRENT_PASSWORD_INCORRECT`, `NEW_PASSWORD_SAME_AS_CURRENT`, `INTERNAL_ERROR` |
| `/api/auth/password-policy` | — | `POLICY_RETRIEVE_FAILED` |

### 错误响应 {/* #error-responses */}
- `401 Unauthorized`：无效或缺少会话、会话已过期，或 CSRF 令牌验证失败
- `403 Forbidden`：CSRF 令牌验证失败或操作不被允许

:::caution
 请勿将 **duplistatus** 服务器暴露在公共互联网上。请在安全网络中使用它
（例如，受防火墙保护的本地局域网）。

在没有适当安全措施的情况下将 **duplistatus** 界面暴露给公共
互联网可能会导致未经授权的访问。
:::
