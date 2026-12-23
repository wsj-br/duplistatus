# API 概览 {/* #api-overview */}

本文档介绍了 duplicati 应用程序的所有可用 API 端点。该 API 遵循 RESTful 原则，并提供全面的备份监控、通知管理和系统管理功能。

## API 结构 {/* #api-structure */}

如需快速参考全部端点，请参阅 [API 端点列表](api-endpoint-list)。

该 API 被组织为逻辑组：
- [**外部 API**](external-apis)：汇总数据、最新备份状态以及来自 duplicati 的备份数据上传
- [**核心操作**](core-operations)：仪表板数据、服务器管理和详细的备份信息
- [**图表数据**](chart-data-apis)：用于可视化和分析的聚合及服务器特定时间序列数据
- [**配置管理**](configuration-apis)：电子邮件、通知、备份设置和系统配置
- [**通知系统**](notification-apis)：通知测试、备份逾期检查和通知管理
- [**Cron 服务**](cron-service-apis)：Cron 服务管理
- [**监控与健康状况**](monitoring-apis)：健康检查和状态监控
- [**管理**](administration-apis)：数据库维护、清理操作和系统管理
- [**会话管理**](session-management-apis)：会话管理和会话创建
- [**身份验证与安全**](authentication-security)：身份验证和安全

如需快速参考全部端点，请参阅 [API 端点列表](api-endpoint-list)。

## 响应格式 {/* #response-format */}

全部 API 响应均以 JSON 格式返回，并具有一致的错误处理模式。成功的响应通常包含 `status` 字段，而错误响应则包含 `error` 和 `message` 字段。

---

## 错误处理 {/* #error-handling */}

全部端点均遵循一致的错误处理模式：

- **400 Bad Request**：请求数据无效或缺少必填字段
- **401 Unauthorized**：会话无效或缺失、会话过期或 CSRF 令牌验证失败
- **403 Forbidden**：不允许的操作（例如在生产环境中删除备份）或 CSRF 令牌验证失败
- **404 Not Found**：未找到资源
- **409 Conflict**：数据重复（用于上传端点）
- **413 Payload Too Large**：`/api/upload` 正文超过了配置的大小限制
- **429 Too Many Requests**：超过了上传、读取 API 或身份验证失败的速率限制
- **500 Internal Server Error**：包含详细错误消息的服务器端错误
- **503 Service Unavailable**：健康检查失败、数据库连接问题或 Cron 服务不可用

错误响应包括：
- `error`：人类可读的错误消息
- `message`：技术错误详情（在开发模式下）
- `stack`：错误堆栈跟踪（在开发模式下）
- `timestamp`：错误发生的时间

## 数据类型说明 {/* #data-type-notes */}

### 消息数组 {/* #message-arrays */}
`messages_array`、`warnings_array` 和 `errors_array` 字段在数据库中存储为 JSON 字符串，并以数组形式在 API 响应中返回。这些字段包含来自 duplicati 备份操作的实际日志消息、警告和错误。

### 可用备份 {/* #available-backups */}
`available_backups` 字段包含从该次运行的日志中提取的备份版本时间戳（ISO 格式）。它反映了 duplicati 当时报告的内容，并不验证这些版本是否仍可恢复。如果报告未包含相关的日志行，则无法提供详细列表。

### 时长字段 {/* #duration-fields */}
- `duration`: 人类可读格式（例如 "00:38:31"）
- `duration_seconds`: 以秒为单位的原始时长
- `durationInMinutes`: 为图表目的而转换为分钟的时长

### 文件大小字段 {/* #file-size-fields */}
全部文件大小字段均以字节为单位作为数字返回，而非格式化字符串。前端负责将其转换为人类可读的格式（KB、MB、GB 等）。

<br/>

:::caution
 请勿将 **duplistatus** 服务器暴露在公共互联网上。请在安全网络中使用它
（例如，受防火墙保护的本地局域网）。

在没有适当安全措施的情况下将 **duplistatus** 界面暴露给公共
互联网可能会导致未经授权的访问。
:::
