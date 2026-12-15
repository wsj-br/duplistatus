# 监控与健康状况 {/* #monitoring--health */}

## 健康检查 - `/api/health` {/* #health-check---apihealth */}
- **端点**: `/api/health`
- **方法**: GET
- **描述**: 用于应用程序和 SQLite 连接的轻量级存活检查。Docker `HEALTHCHECK` 和入口点等待循环在 localhost 上使用此 URL。
- **响应** (健康):

  ```json
  {
    "status": "healthy",
    "database": "connected",
    "basicConnection": true,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": true,
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **响应** (降级):

  ```json
  {
    "status": "degraded",
    "database": "unavailable",
    "basicConnection": false,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": false,
    "connectionHealthError": "Database connection test failed",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **错误响应** (503):

  ```json
  {
    "status": "unhealthy",
    "error": "Database connection failed",
    "message": "Connection timeout",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **说明**:
  - 初始化完成且 `SELECT 1` 成功时返回 200
  - 初始化或连接检查失败时返回 503
  - 不会列出表名或运行仪表板查询
  - 永远不需要 API 密钥
  - 当启用 IP 白名单时，客户端 IP 必须是回环地址，或者在管理或外部 CIDR 列表中（否则为 `403` `IP_NOT_ALLOWED`）
  - 非回环客户端会受到速率限制（`429` `PROBE_RATE_LIMITED`，每分钟 30 次，每小时 120 次）。回环地址（`127.0.0.1`，`::1`）从不限流

## 连接探测 - `/api/ping` {/* #connectivity-probe---apiping */}
- **端点**: `/api/ping`
- **方法**: GET
- **描述**: 仪表板连接检查（每 30 秒）使用的微型 `{ "ok": true }` 回复。
- **响应**:

  ```json
  {
    "ok": true
  }
  ```

- **说明**:
  - 永远不需要 API 密钥或会话 Cookie
  - 与 `/api/health` 具有相同的白名单合并规则和回环规则
  - 非回环客户端会受到速率限制（`429` `PROBE_RATE_LIMITED`，每分钟 60 次，每小时 600 次）
