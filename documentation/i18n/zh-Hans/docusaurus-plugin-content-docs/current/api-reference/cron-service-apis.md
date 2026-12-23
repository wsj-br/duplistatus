# Cron 服务管理 {/* #cron-service-management */}

## 获取 Cron 配置 - `/api/cron-config` {/* #get-cron-configuration---apicron-config */}
- **端点**: `/api/cron-config`
- **方法**: GET
- **描述**: 获取当前的 Cron 服务配置。
- **身份验证**: 需要有效的会话和 CSRF 令牌
- **响应**:

  ```json
  {
    "cronExpression": "*/10 * * * *",
    "enabled": true
  }
  ```

- **错误响应**:
  - `500`: 获取 Cron 配置失败
- **说明**:
  - 返回当前的 Cron 服务配置
  - 包含 Cron 表达式和开启状态
  - 用于 Cron 服务管理

## 更新 Cron 配置 - `/api/cron-config` {/* #update-cron-configuration---apicron-config */}
- **端点**: `/api/cron-config`
- **方法**: POST
- **描述**: 更新 Cron 服务配置。
- **身份验证**：需要有效的会话和 CSRF 令牌
- **请求正文**：

  ```json
  {
    "interval": "10min"
  }
  ```

- **响应**:

  ```json
  {
    "success": true
  }
  ```

- **可用间隔**: `"disabled"`, `"1min"`, `"5min"`, `"10min"`, `"15min"`, `"20min"`, `"30min"`, `"1hour"`, `"2hours"`
- **错误响应**:
  - `400`: 必须提供间隔
  - `500`: 更新 Cron 配置失败
- **说明**:
  - 更新 Cron 服务配置
  - 根据允许的选项验证间隔
  - 影响备份逾期检查频率

## Cron 服务代理 - `/api/cron/*` {/* #cron-service-proxy---apicron */}
- **端点**: `/api/cron/*`
- **方法**: GET, POST
- **描述**: 代理到 Cron 服务的请求。此端点将全部请求转发至运行在独立端口上的 Cron 服务。
- **身份验证**: 需要有效的会话和 CSRF 令牌。已认证用户允许使用 GET；POST（启动/停止/触发/重载）需要管理员权限。
- **参数**:
  - `*`: 将被转发至 Cron 服务的任何路径
- **响应**: 取决于所访问的 Cron 服务端点
- **错误响应** (503):

  ```json
  {
    "error": "Cron service is not running",
    "message": "The cron service is not available. Please start it with: npm run cron:start"
  }
  ```

- **注意**：
  - 将请求代理至 `127.0.0.1` 上的 cron 服务
  - 设置后将 `CRON_SERVICE_SECRET` 转发为 `X-Cron-Service-Secret`
  - 如果 cron 服务不可用，则返回 503
  - 同时支持 GET 和 POST 方法
  - 用于从 Web 界面管理 cron 服务
  - `POST /trigger/daily-summary-dispatch` 会被 cron 服务拒绝；请改用 `/api/configuration/daily-summary/send`
  - `POST /trigger/database-compact` 会立即运行每周压缩（孤立备份/服务器、通知设置和残留的用户偏好设置行，以及 SQLite `VACUUM`）
