# 外部 API {/* #external-apis */}

这些端点专为其他应用程序和集成设计，例如 [Homepage](../user-guide/homepage-integration.md)。它们不受 CSRF 限制，且不使用会话 Cookie。

身份验证是可选的，默认处于关闭状态。虽然密钥是可选的，但客户端可以选择省略密钥或发送密钥：如果发送了密钥，系统会接受并记录有效的匹配范围密钥；无效密钥会被忽略，请求仍会继续处理。即使在密钥为可选状态时，仅限于一个组的有效读取密钥仍会保持在该组的限制范围内。在启用 **Require API keys** 之前，没有密钥的请求仍然可以读取所有服务器。当在 [API 密钥](../user-guide/settings/api-keys-settings.md) 中启用该功能后，请通过 `?api_key=`、`X-Api-Key` 或 `Authorization: Bearer` 发送密钥。上传密钥仅适用于 `POST /api/upload`。读取密钥仅适用于 `/api/summary` 和 `/api/lastbackup*`。新的上传或读取密钥可以限制为 一个组，即使在密钥为可选状态时，该限制也会保持有效。组范围的读取密钥仅统计并返回该组的服务器。组范围的上传密钥仅接受该组的服务器，且首次报告的服务器将在该组中创建。组外的服务器将使用与缺失服务器相同的未找到响应。查询字符串中的密钥会出现在反向代理访问日志中。

一个 [IP 白名单](../user-guide/settings/ip-allowlist-settings.md) 也可以限制这些路由。当两个列表都处于 关闭 状态时，`/api/health` 和 `/api/ping` 保持公开；当任一列表 开启 时，它们接受来自管理员或外部列表的环回地址和 CIDR，非环回客户端将受到速率限制。

## 获取总体摘要 - `/api/summary` {/* #get-overall-summary---apisummary */}
- **Endpoint**: `/api/summary`
- **Method**: GET
- **Description**: 检索备份操作的摘要。不受限制的读取密钥，或在密钥为可选状态时无密钥的请求，包含 全部 服务器。组范围的读取密钥仅包含该组的服务器。总计是在应用该过滤器后计算的。
- **响应**:

  ```json
  {
    "totalServers": 3,
    "totalBackupsRuns": 9,
    "totalBackups": 9,
    "totalUploadedSize": 2397229507,
    "totalStorageUsed": 43346796938,
    "totalBackupSize": 126089687807,
    "overdueBackupsCount": 2,
    "secondsSinceLastBackup": 7200
  }
  ```

- **Error Responses**:
  - `401`: 当需要密钥时，API 密钥缺失或无效
  - `403`: 密钥范围不是 `read`，或者客户端 IP 不在外部白名单中
  - `429`: 超出读取 API 速率限制
  - `500`: 获取摘要数据时发生内部服务器错误
- **Notes**:
  - 在 0.5.x 版本中，字段 `totalBackupedSize` 被 `totalBackupSize` 替换
  - 在 0.7.x 版本中，字段 `totalMachines` 被 `totalServers` 替换
  - 字段 `overdueBackupsCount` 显示当前 逾期备份 的数量
  - 字段 `secondsSinceLastBackup` 显示自所有服务器 上次备份 以来经过的秒数
  - 如果数据获取失败，返回带有零值的回退响应
  - **Note**: 对于内部仪表板使用，请考虑使用 `/api/dashboard`，它包含此数据以及其他信息

## 获取最新备份 - `/api/lastbackup/:serverId` {/* #get-latest-backup---apilastbackupserverid */}
- **Endpoint**: `/api/lastbackup/:serverId`
- **Method**: GET
- **Description**: 检索特定服务器的 备份信息。对于组外的服务器，组范围的读取密钥收到的未找到响应与不存在的服务器相同。
- **参数**：
  - `serverId`：服务器标识符（ID 或名称）

:::note
服务器标识符必须经过 URL 编码。
:::

- **响应**:

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Backup Name",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backup": {
      "id": "backup-id",
      "server_id": "unique-server-id",
      "name": "Backup Name",
      "date": "2024-03-20T10:00:00Z",
      "status": "Success",
      "warnings": 0,
      "errors": 0,
      "messages": 150,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "uploadedSize": 331318892,
      "duration": "00:38:31",
      "duration_seconds": 2311.6018052,
      "durationInMinutes": 38.52669675333333,
      "knownFileSize": 27203688543,
      "backup_list_count": 10,
      "messages_array": ["message1", "message2"],
      "warnings_array": ["warning1"],
      "errors_array": [],
      "available_backups": ["v1", "v2", "v3"]
    },
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: 当需要密钥时，API 密钥缺失或无效
  - `403`: 密钥范围不是 `read`，或者客户端 IP 不在外部白名单中
  - `404`: 未找到服务器
  - `429`: 超出读取 API 速率限制
  - `500`: 内部服务器错误
- **Notes**:
  - 在 0.7.x 版本中，响应对象键从 `machine` 更改为 `server`
  - 服务器标识符可以是 ID 或名称
  - 如果不存在备份，latest_backup 返回 null
  - 包含缓存控制标头以防止缓存

## 获取最新备份列表 - `/api/lastbackups/:serverId` {/* #get-latest-backups---apilastbackupsserverid */}
- **Endpoint**: `/api/lastbackups/:serverId`
- **Method**: GET
- **Description**: 检索特定服务器上所有已配置备份（例如“文件”、“数据库”）的最新 备份信息。对于组外的服务器，组范围的读取密钥收到的未找到响应与不存在的服务器相同。
- **参数**：
  - `serverId`：服务器标识符（ID 或名称）

:::note
服务器标识符必须经过 URL 编码。
:::

- **响应**:

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Default Backup",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backups": [
      {
        "id": "backup1",
        "server_id": "unique-server-id",
        "name": "Files",
        "date": "2024-03-20T10:00:00Z",
        "status": "Success",
        "warnings": 0,
        "errors": 0,
        "messages": 150,
        "fileCount": 249426,
        "fileSize": 113395849938,
        "uploadedSize": 331318892,
        "duration": "00:38:31",
        "duration_seconds": 2311.6018052,
        "durationInMinutes": 38.52669675333333,
        "knownFileSize": 27203688543,
        "backup_list_count": 10,
        "messages_array": "[\"message1\", \"message2\"]",
        "warnings_array": "[\"warning1\"]",
        "errors_array": "[]",
        "available_backups": ["v1", "v2", "v3"]
      },
      {
        "id": "backup2",
        "server_id": "unique-server-id",
        "name": "Databases",
        "date": "2024-03-20T11:00:00Z",
        "status": "Success",
        "warnings": 1,
        "errors": 0,
        "messages": 75,
        "fileCount": 125000,
        "fileSize": 56789012345,
        "uploadedSize": 123456789,
        "duration": "00:25:15",
        "duration_seconds": 1515.1234567,
        "durationInMinutes": 25.25205761166667,
        "knownFileSize": 12345678901,
        "backup_list_count": 5,
        "messages_array": ["message1"],
        "warnings_array": ["warning1"],
        "errors_array": [],
        "available_backups": ["v1", "v2"]
      }
    ],
    "backup_jobs_count": 2,
    "backup_names": ["Files", "Databases"],
    "status": 200
  }
  ```

- **错误响应**：
  - `401`：缺少 API 密钥或 API 密钥无效（当需要密钥时）
  - `403`：密钥范围不是 `read`，或者客户端 IP 不在外部允许列表中
  - `404`：未找到服务器
  - `429`：超出读取 API 速率限制
  - `500`：内部服务器错误
- **注意**：
  - 在 0.7.x 版本中，响应对象键从 `machine` 更改为 `server`，且字段 `backup_types_count` 重命名为 `backup_jobs_count`
  - 服务器标识符可以是 ID 或名称
  - 返回服务器拥有的每个备份作业 (backup_name) 的最新备份
  - 与 `/api/lastbackup/:serverId` 不同，后者仅返回服务器的单个最新备份（与备份作业无关）
  - 包含缓存控制标头以防止缓存

## 上传备份数据 - `/api/upload` {/* #upload-backup-data---apiupload */}
- **端点**：`/api/upload`
- **方法**：POST
- **描述**：上传服务器的备份操作数据。支持重复备份运行检测并发送通知。
- **请求正文**：由 duplicati 发送的 JSON，包含以下选项：

  ```bash
  --send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
  --send-http-log-level=Information
  --send-http-max-log-lines=500
  --allow-paths-in-log-messages=true
```

在早于 2.0.9.106 的 duplicati 版本上，请将 `--send-http-url` 与 `--send-http-result-output-format=Json` 一起使用。请参阅 [Duplicati Server Configuration](../installation/duplicati-server-configuration.md)。

- **响应**:

  ```json
  {
    "success": true
  }
  ```

- **错误响应**：
  - `400`：Extra 或 Data 部分缺少必填字段，或 MainOperation 无效
  - `401`：缺少 API 密钥或 API 密钥无效（当需要密钥时）
  - `403`：密钥范围不是 `upload`，或者客户端 IP 不在外部允许列表中
  - `404`：上传密钥仅限于特定组，而此服务器属于不同的组
  - `409`：重复的备份数据（已忽略）
  - `413`：请求正文超过配置的上传大小限制（默认 5 MB）
  - `429`：超出上传或身份验证失败速率限制（已设置 `Retry-After`）
  - `500`：处理备份数据时出现服务器错误
- **注意**：
  - 仅处理备份操作（MainOperation 必须为 "Backup"）
  - 验证 Extra 部分中的必填字段：machine-id、machine-name、backup-name、backup-id
  - 验证 Data 部分中的必填字段：ParsedResult、BeginTime、Duration
  - 自动检测重复的备份运行并返回 409 状态
  - 在成功插入备份后发送通知（如果已配置）
  - 在开发模式下，将请求数据记录到项目根目录中 `data` 目录下的文件中，以便进行调试
  - 使用事务以确保数据一致性
