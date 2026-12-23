# 核心操作 {/* #core-operations */}

## 获取仪表板数据（汇总） - `/api/dashboard` {/* #get-dashboard-data-consolidated---apidashboard */}
- **端点**: `/api/dashboard`
- **方法**: GET
- **描述**: 返回当前登录用户可见的服务器摘要和总计，以及活动服务器组范围。图表数据需单独获取。
- **身份验证**: 需要已验证的会话。此 GET 请求无需 CSRF 令牌。
- **查询参数**:
  - `group` (可选): 服务器组 ID、`ungrouped` 或 `all`。省略此参数或使用 `all` 以包含当前登录用户可见的全部服务器。选择组不会扩大该用户的服务器访问权限。
- **响应**:

  ```json
  {
    "serversSummary": [
      {
        "id": "server-id",
        "name": "Server Name",
        "server_url": "https://duplicati.example.com",
        "alias": "",
        "note": "",
        "groupId": "group-id",
        "groupName": "Office",
        "hasPassword": false,
        "backupInfo": [
          {
            "name": "Backup Name",
            "lastBackupDate": "2024-03-20T10:00:00Z",
            "lastBackupId": "backup-id",
            "lastBackupStatus": "Success",
            "lastBackupDuration": "00:38:31",
            "lastBackupListCount": 1,
            "backupCount": 15,
            "statusHistory": ["Warning", "Success"],
            "fileCount": 1500,
            "fileSize": 126089687807,
            "storageSize": 43346796938,
            "uploadedSize": 2397229507,
            "warnings": 0,
            "errors": 0,
            "isBackupOverdue": false,
            "notificationEvent": "warnings",
            "expectedBackupDate": "2024-03-21T10:00:00Z",
            "expectedBackupElapsed": "22 hours",
            "lastNotificationSent": "N/A",
            "availableBackups": ["2024-03-20T10:00:00Z"],
            "duplicatiVersion": {
              "raw": "2.4.0.0",
              "versionNumber": "2.4.0.0",
              "channel": null,
              "latestVersionNumber": null,
              "comparison": "unavailable"
            }
          }
        ],
        "totalBackupCount": 15,
        "totalStorageSize": 43346796938,
        "totalFileCount": 1500,
        "totalFileSize": 126089687807,
        "totalUploadedSize": 2397229507,
        "haveOverdueBackups": false,
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastBackupStatus": "Success",
        "lastBackupDuration": "00:38:31",
        "lastBackupListCount": 1,
        "lastBackupName": "Backup Name",
        "lastBackupId": "backup-id",
        "lastOverdueCheck": "2024-03-20T12:00:00Z",
        "backupNames": ["Backup Name"],
        "backendVersion": "2.4.0.0",
        "duplicatiVersion": {
          "raw": "2.4.0.0",
          "versionNumber": "2.4.0.0",
          "channel": null,
          "latestVersionNumber": null,
          "comparison": "unavailable"
        }
      }
    ],
    "overallSummary": {
      "totalServers": 1,
      "totalBackups": 1,
      "totalBackupsRuns": 15,
      "totalUploadedSize": 2397229507,
      "totalStorageUsed": 43346796938,
      "totalBackupSize": 126089687807,
      "overdueBackupsCount": 0,
      "secondsSinceLastBackup": 7200
    },
    "groupScope": {
      "status": "group",
      "groupId": "group-id",
      "groupName": "Office"
    }
  }
  ```

- **错误响应**:
  - `401`: 缺少或无效的已验证会话
  - `500`: 获取仪表板数据时发生服务器错误
- **备注**:
  - `groupScope.status` 为 `all`、`group`、`ungrouped` 或 `unavailable`。请求的组如果缺失或无法访问，将返回 `unavailable`，其中包含空的服务器列表和零总计。
  - `secondsSinceLastBackup` 在当前范围内进行测量，当不包含任何备份时为 `null`。
  - 使用 [聚合图表数据](chart-data-apis.md#get-aggregated-chart-data---apichart-dataaggregated) 获取图表，使用 [外部摘要](external-apis.md) 进行集成。

## 获取所有服务器 - `/api/servers` {/* #get-all-servers---apiservers */}
- **端点**: `/api/servers`
- **方法**: GET
- **描述**: 列出当前登录用户可见的服务器。可选择包含备份信息。
- **身份验证**: 需要已验证的会话。此 GET 请求无需 CSRF 令牌。
- **查询参数**:
  - `includeBackups` (可选): 设置为 `true` 以包含每台服务器的备份信息
- **响应** (无参数):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "groupId": "group-id",
      "groupName": "Office"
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
      "groupId": "group-id",
      "groupName": "Office",
      "hasPassword": true
    }
  ]
  ```

- **错误响应**:
  - `401`: 缺少或无效的已验证会话
  - `500`: 获取服务器时发生服务器错误
- **备注**:
  - `groupId` 和 `groupName` 对于未分组的服务器为 `null`。
  - 当 `includeBackups=true` 时，返回包含 URL 和密码状态的服务器-备份组合
  - 整合了之前的 `/api/servers-with-backups` 端点（该端点已被移除）
  - 用于服务器选择、显示和配置目的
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
