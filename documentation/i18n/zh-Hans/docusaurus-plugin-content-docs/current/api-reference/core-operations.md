# 核心操作 {/* #core-operations */}

## 获取仪表板数据（合并） - `/api/dashboard` {/* #get-dashboard-data-consolidated---apidashboard */}
- **端点**: `/api/dashboard`
- **方法**: GET
- **描述**: 在单个合并响应中检索所有仪表板数据，包括服务器摘要、总体摘要和图表数据。
- **响应**:

  ```json
  {
    "serversSummary": [
      {
        "id": "server-id",
        "name": "Server Name",
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastBackupStatus": "Success",
        "lastBackupDuration": "00:38:31",
        "lastBackupListCount": 10,
        "lastBackupName": "Backup Name",
        "lastBackupId": "backup-id",
        "backupCount": 15,
        "totalWarnings": 5,
        "totalErrors": 0,
        "availableBackups": ["v1", "v2", "v3"],
        "isBackupOverdue": false,
        "notificationEvent": "all",
        "expectedBackupDate": "2024-03-21T10:00:00Z",
        "expectedBackupElapsed": "2 hours ago",
        "lastOverdueCheck": "2024-03-20T12:00:00Z",
        "lastNotificationSent": "N/A"
      }
    ],
    "overallSummary": {
      "totalServers": 3,
      "totalBackups": 9,
      "totalUploadedSize": 2397229507,
      "totalStorageUsed": 43346796938,
      "totalBackupSize": 126089687807,
      "overdueBackupsCount": 2,
      "secondsSinceLastBackup": 7200
    },
    "chartData": [
      {
        "date": "20/03/2024",
        "isoDate": "2024-03-20T10:00:00Z",
        "uploadedSize": 1024000,
        "duration": 45,
        "fileCount": 1500,
        "fileSize": 2048000,
        "storageSize": 3072000,
        "backupVersions": 5
      }
    ]
  }
  ```

- **错误响应**:
  - `500`: 获取仪表板数据时服务器出错
- **说明**:
  - 此端点合并了之前的 `/api/servers-summary` 端点（该端点已被移除）
  - `overallSummary` 字段包含与 `/api/summary` 相同的数据（为外部应用程序保留）
  - `chartData` 字段包含与 `/api/chart-data/aggregated` 相同的数据（仍可直接访问）
  - 通过将多个 API 调用减少为单个请求来提供更好的性能
  - 所有数据均并行获取以实现最佳性能
  - `secondsSinceLastBackup` 字段显示自所有服务器上次备份以来的时间（秒）

## 获取所有服务器 - `/api/servers` {/* #get-all-servers---apiservers */}
- **端点**: `/api/servers`
- **方法**: GET
- **描述**: 检索所有服务器及其基本信息的列表。可选择包含备份信息。
- **身份验证**: 需要有效的会话和 CSRF 令牌
- **查询参数**:
  - `includeBackups` (可选): 设置为 `true` 以包含每台服务器的备份信息
- **响应** (无参数):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "alias": "Server Alias",
      "note": "Additional notes about the server"
    }
  ]
  ```

- **响应** (带有 `includeBackups=true`):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "backupName": "Backup Name",
      "server_url": "http://localhost:8200",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "hasPassword": true
    }
  ]
  ```

- **错误响应**:
  - `401`: 未经授权 - 会话或 CSRF 令牌无效
  - `500`: 获取服务器时服务器出错
- **说明**:
  - 返回服务器信息，包括服务器别名和备注字段
  - 当 `includeBackups=true` 时，返回服务器-备份组合以及 URL 和密码状态
  - 合并了之前的 `/api/servers-with-backups` 端点（该端点已被移除）
  - 用于服务器选择、显示和配置
  - 包含 `hasPassword` 字段以指示服务器是否存储了密码

## 获取服务器详情 - `/api/servers/:id` {/* #get-server-details---apiserversid */}
- **端点**: `/api/servers/:id`
- **方法**: GET
- **描述**: 检索特定服务器的信息。可以返回基本服务器信息或详细信息，包括备份和图表数据。
- **身份验证**：需要有效的会话和 CSRF 令牌
- **参数**：
  - `id`：服务器标识符
- **查询参数**：
  - `includeBackups`（可选）：设置为 `true` 以包含备份数据
  - `includeChartData`（可选）：设置为 `true` 以包含图表数据
- **响应**（无参数）：

  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200"
  }
  ```

- **响应** (带有参数):

  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200",
    "backups": [
      { ... }
    ],
    "chartData": [
      { ... }
    ]
  }
  ```

- **错误响应**:
  - `401`: 未经授权 - 会话或 CSRF 令牌无效
  - `404`: 未找到服务器
  - `500`: 获取服务器详情时服务器出错
- **说明**:
  - 未提供查询参数时返回基本服务器信息
  - 将 `includeBackups` 或 `includeChartData` 设置为 `true` 将返回完整的服务器数据，包括备份和图表数据
  - 用于服务器设置和详情视图

## 更新服务器 - `/api/servers/:id` {/* #update-server---apiserversid */}
- **端点**: `/api/servers/:id`
- **方法**: PATCH
- **描述**: 更新服务器详情，包括服务器别名、备注和服务器 URL。
- **身份验证**: 需要有效的会话和 CSRF 令牌
- **参数**:
  - `id`: 服务器标识符
- **请求主体**:

  ```json
  {
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **响应**:

  ```json
  {
    "message": "Server updated successfully",
    "serverId": "server-id",
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **错误响应**:
  - `401`: 未经授权 - 会话或 CSRF 令牌无效
  - `404`: 未找到服务器
  - `500`: 更新期间服务器出错
- **说明**:
  - 更新服务器别名、备注和服务器 URL
  - 所有字段均为可选
  - 所有字段均允许为空字符串

## 删除服务器 - `/api/servers/:id` {/* #delete-server---apiserversid */}
- **端点**: `/api/servers/:id`
- **方法**: DELETE
- **描述**: 删除服务器及其所有关联的备份。
- **身份验证**: 需要有效的会话和 CSRF 令牌
- **参数**:
  - `id`: 服务器标识符

- **响应**:

  ```json
  {
    "message": "Successfully deleted server and 15 backups",
    "status": 200,
    "changes": {
      "backupChanges": 15,
      "serverChanges": 1
    }
  }
  ```

- **错误响应**：
  - `401`：未经授权 - 会话或 CSRF 令牌无效
  - `404`：未找到服务器
  - `500`：删除期间发生服务器错误
- **注意**： 
  - 此操作不可逆
  - 与该服务器关联的所有备份数据将被永久删除
  - 服务器记录本身也将被移除
  - 返回已删除的备份和服务器计数

## 获取包含备份逾期信息的服务器数据 - `/api/detail/:serverId` {/* #get-server-data-with-overdue-info---apidetailserverid */}
- **端点**：`/api/detail/:serverId`
- **方法**：GET
- **描述**：检索详细的服务器信息，包括备份逾期状态。
- **参数**：
  - `serverId`：服务器标识符

- **响应**:

  ```json
  {
    "server": {
      "id": "server-id",
      "name": "Server Name",
      "backups": [...]
    },
    "overdueBackups": [
      {
        "serverName": "Server Name",
        "backupName": "Backup Name",
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastNotificationSent": "2024-03-20T12:00:00Z",
        "notificationEvent": "all",
        "expectedBackupDate": "2024-03-21T10:00:00Z",
        "expectedBackupElapsed": "2 hours ago"
      }
    ],
    "lastOverdueCheck": "2024-03-20T12:00:00Z"
  }
  ```

- **错误响应**：
  - `404`：未找到服务器
  - `500`：获取服务器详情时发生服务器错误
- **注意**：
  - 返回包含备份逾期信息的服务器数据
  - 包括备份逾期详情和时间戳
  - 用于备份逾期管理和监控

## 获取重复服务器 - `/api/servers/duplicates` {/* #get-duplicate-servers---apiserversduplicates */}
- **端点**：`/api/servers/duplicates`
- **方法**：GET
- **描述**：根据机器 ID 检索重复服务器列表。重复服务器是指共享相同机器 ID 但在数据库中作为独立记录存储的服务器。
- **身份验证**：需要有效的会话、CSRF 令牌和管理员权限
- **响应**：

  ```json
  [
    {
      "machineId": "machine-id-123",
      "servers": [
        {
          "id": "server-id-1",
          "name": "Server Name 1",
          "alias": "Server Alias 1",
          "server_url": "http://localhost:8200",
          "backupCount": 5
        },
        {
          "id": "server-id-2",
          "name": "Server Name 2",
          "alias": "Server Alias 2",
          "server_url": "http://localhost:8200",
          "backupCount": 3
        }
      ]
    }
  ]
  ```

- **错误响应**：
  - `401`：未经授权 - 会话或 CSRF 令牌无效
  - `403`：需要管理员权限
  - `500`：获取重复服务器时发生服务器错误
- **注意**：
  - 仅管理员可以访问此端点
  - 返回共享相同机器 ID 的服务器组
  - 每个组包含所有具有相同机器 ID 的服务器
  - 用于识别和合并重复的服务器记录
  - 包括每个重复项的服务器详情和备份计数

## 合并服务器 - `/api/servers/merge` {/* #merge-servers---apiserversmerge */}
- **端点**：`/api/servers/merge`
- **方法**：POST
- **描述**：将多个服务器合并到目标服务器中。源服务器的所有备份都将传输到目标服务器，并删除源服务器。
- **身份验证**：需要有效的会话、CSRF 令牌和管理员权限
- **请求正文**：

  ```json
  {
    "oldServerIds": ["server-id-1", "server-id-2"],
    "targetServerId": "server-id-3"
  }
  ```

- **响应**:

  ```json
  {
    "success": true,
    "message": "Successfully merged 2 server(s) into target server",
    "backupIdsNormalized": 1
  }
  ```

- **错误响应**：
  - `400`：请求正文无效、缺少必填字段，或目标服务器在待合并服务器列表中
  - `401`：未经授权 - 会话或 CSRF 令牌无效
  - `403`：需要管理员权限
  - `500`：合并操作期间发生服务器错误
- **注意**：
  - 仅管理员可以执行合并操作
  - 目标服务器不得包含在待合并服务器列表中
  - 源服务器的所有备份都将传输到目标服务器
  - 合并服务器上相同 `backup_name` 的重复 `backup_id` 值将规范化为来自最新备份行的 ID
  - 合并成功后将删除源服务器
  - 此操作不可逆
  - 用于整合重复的服务器记录
  - 验证 oldServerIds 是否为非空数组
  - 验证是否提供了 targetServerId 且其为字符串
