# 管理 {/* #administration */}

## 收集备份 - `/api/backups/collect` {/* #collect-backups---apibackupscollect */}
- **端点**: `/api/backups/collect`
- **方法**: POST
- **说明**: 通过 API 直接从 duplicati 服务器收集备份数据。此端点会自动检测最佳连接协议（带 SSL 验证的 HTTPS、带自签名证书的 HTTPS 或作为回退方案的 HTTP），并连接到 duplicati 服务器以检索备份信息并将其处理到本地数据库中。
- **身份验证**：需要有效的会话和 CSRF 令牌
- **请求正文**：

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "downloadJson": false
  }
  ```

- **响应**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "serverAlias": "My Server",
    "stats": {
      "processed": 5,
      "skipped": 2,
      "errors": 0
    },
    "backupSettings": {
      "added": 2,
      "total": 7
    }
  }
  ```

- **错误响应**:
  - `400`: 无效的请求参数或连接失败
  - `500`: 备份收集期间发生服务器错误
- **注意事项**: 
  - 此端点会自动检测最佳连接协议（HTTPS → 带自签名证书的 HTTPS → HTTP）
  - 协议检测尝试按安全优先顺序进行
  - 连接超时可通过环境变量进行配置
  - 在开发模式下记录收集的数据以供调试
  - 确保所有服务器和备份的备份设置完整
  - 如果未指定，则使用默认端口 8200
  - 检测到的协议和服务器 URL 会自动存储在数据库中
  - `serverAlias` 从数据库中检索，如果未设置别名，则可能为空
  - 前端应使用 `serverAlias || serverName` 进行显示
  - 支持 JSON 下载和直接 API 收集方法

## 清理备份 - `/api/backups/cleanup` {/* #cleanup-backups---apibackupscleanup */}
- **端点**: `/api/backups/cleanup`
- **方法**: POST
- **说明**: 根据保留期删除旧的备份数据。此端点通过删除过期的备份记录同时保留近期和重要数据，来帮助管理数据库大小。
- **身份验证**：需要有效的会话和 CSRF 令牌
- **请求正文**：

  ```json
  {
    "retentionPeriod": "6 months"
  }
  ```

- **保留期**: `"6 months"`, `"1 year"`, `"2 years"`, `"Delete all data"`
- **响应**:

  ```json
  {
    "message": "Successfully deleted 15 old backups",
    "status": 200
  }
  ```

对于 "删除所有数据" 选项:

  ```json
  {
    "message": "Successfully deleted all 15 backups and 3 servers, and cleared configuration settings",
    "status": 200
  }
  ```

- **错误响应**:
  - `401`: 未经授权 - 会话或 CSRF 令牌无效
  - `400`: 指定了无效的保留期
  - `500`: 清理操作期间发生服务器错误，并包含详细错误信息
- **注意事项**: 
  - 清理操作不可逆
  - 备份数据将从数据库中永久删除
  - 即使删除了所有备份，机器记录也会被保留
  - 当选择 "删除所有数据" 时，所有机器和备份都将被移除，配置也会被清除
  - 增强的错误报告在开发模式下包含详细信息和堆栈跟踪
  - 支持基于时间的保留和完整数据删除

## 删除备份任务 - `/api/backups/delete-job` {/* #delete-backup-job---apibackupsdelete-job */}
- **端点**: `/api/backups/delete-job`
- **方法**: DELETE
- **说明**: 删除特定服务器-备份组合的所有备份记录。此端点仅在开发模式下可用。
- **身份验证**：需要有效的会话和 CSRF 令牌
- **请求正文**：

  ```json
  {
    "serverId": "server-id",
    "backupName": "Backup Name"
  }
  ```

- **响应**:

  ```json
  {
    "message": "Successfully deleted 5 backup record(s) for \"Files\" from server \"My Server\"",
    "status": 200,
    "deletedCount": 5,
    "serverName": "My Server",
    "backupName": "Files"
  }
  ```

- **错误响应**:
  - `401`: 未经授权 - 会话或 CSRF 令牌无效
  - `403`: 备份任务删除仅在开发模式下可用
  - `400`: 需要服务器 ID 和备份名称
  - `404`: 未找到可删除的备份
  - `500`: 删除期间发生服务器错误，并包含详细错误信息
- **注意事项**: 
  - 此操作仅在开发模式下可用
  - 此操作不可逆
  - 指定服务器-备份组合的所有备份记录将被永久删除
  - 返回已删除备份的数量和服务器信息
  - 如果可用，使用服务器别名进行显示，否则回退到服务器名称

## 同步备份计划 - `/api/backups/sync-schedule` {/* #sync-backup-schedules---apibackupssync-schedule */}
- **端点**: `/api/backups/sync-schedule`
- **方法**: POST
- **说明**: 从 duplicati 服务器同步备份计划信息。此端点连接到服务器，检索所有备份的计划信息，并使用包括重复间隔、允许的工作日和计划时间在内的计划详情更新本地备份设置。
- **身份验证**：需要有效的会话和 CSRF 令牌
- **请求正文**：

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "serverId": "optional-server-id"
  }
  ```

或仅使用 serverId（使用已存储的密码）：

  ```json
  {
    "serverId": "server-id"
  }
  ```

或使用 serverId 和更新后的凭据：

  ```json
  {
    "serverId": "server-id",
    "hostname": "new-hostname.local",
    "port": 8200,
    "password": "new-password"
  }
  ```

- **响应**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 5,
      "errors": 0
    }
  }
  ```

出现错误时：

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 3,
      "errors": 2
    },
    "errors": [
      "Backup Name 1: Error message",
      "Backup Name 2: Error message"
    ]
  }
  ```

- **错误响应**：
  - `400`：请求参数无效，未提供 serverId 时缺少主机名/密码，或连接失败
  - `404`：未找到服务器（提供 serverId 时）或服务器没有存储密码
  - `500`：计划同步期间发生服务器错误
- **说明**： 
  - 该端点会自动检测最佳连接协议（HTTPS → 带自签名证书的 HTTPS → HTTP）
  - 可以仅使用 serverId 调用，以使用已存储的服务器凭据
  - 可以使用 serverId 和新凭据调用，以更新服务器连接详细信息
  - 可以使用主机名/端口/密码调用，无需 serverId，适用于新服务器
  - 更新包含计划信息的备份设置，包括：
    - `expectedInterval`：重复间隔（例如，“每日”、“每周”、“每月”）
    - `allowedWeekDays`：允许的星期几数组（0=星期日，1=星期一，以此类推）
    - `time`：备份的计划时间
  - 处理服务器上找到的所有备份
  - 返回已处理备份的统计信息和遇到的任何错误
  - 记录成功和失败同步操作的审计事件
  - 未指定时使用默认端口 8200

## 设置服务器 - `/api/servers/setup` {/* #set-up-server---apiserverssetup */}
- **端点**: `/api/servers/setup`
- **方法**: POST
- **描述**: 连接到 duplicati 服务器，应用 duplistatus 所需的 HTTP 报告设置，并在本地数据库中注册或更新该服务器。
- **身份验证**: 需要管理员会话和 CSRF 令牌
- **请求正文**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "duplistatusUrl": "http://duplistatus.local:9666/api/upload",
    "maxLogLines": 500
  }
  ```

若要更新现有服务器，请发送 `serverId` 并省略 `password` 以复用已存储的 duplicati 密码。
- **响应**:

  ```json
  {
    "success": true,
    "serverId": "duplicati-machine-id",
    "serverName": "Server Name",
    "serverAlias": "",
    "serverUrl": "http://duplicati-server.local:8200",
    "requireApiKey": false,
    "appliedSettings": {
      "--send-http-json-urls": "http://duplistatus.local:9666/api/upload",
      "--send-http-log-level": "Information",
      "--send-http-max-log-lines": "500",
      "--allow-paths-in-log-messages": "true"
    }
  }
  ```

- **错误响应**:
  - `400`: 请求参数无效或缺少密码
  - `401`: 需要身份验证或 duplicati 登录失败
  - `403`: 需要管理员访问权限
  - `404`: 未找到服务器
  - `500`: 连接、设置更新或验证失败
- **注意**:
  - duplicati 2.0.9.106 及更高版本接收 `--send-http-json-urls`。旧版本接收 `--send-http-url` 和 `--send-http-result-output-format=Json`。
  - `--send-http-log-level=Information` 始终会被应用。`--allow-paths-in-log-messages=true` 会在 duplicati 2.4.1.0 及更高版本上应用。
  - duplistatus URL 中的查询字符串 API 密钥会在审计日志中被脱敏。
  - 设置完成后，UI 可以通过 `/api/backups/collect` 收集备份日志。

## 测试服务器连接 - `/api/servers/test-connection` {/* #test-server-connection---apiserverstest-connection */}
- **端点**：`/api/servers/test-connection`
- **方法**：POST
- **描述**：测试与 duplicati 服务器的连接以验证其是否可访问。
- **请求正文**：

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **响应**:

  ```json
  {
    "success": true,
    "message": "Connection successful"
  }
  ```

- **错误响应**：
  - `400`：无效的 URL 格式或缺少服务器 URL
  - `500`：连接测试期间发生服务器错误
- **说明**： 
  - 该端点验证 URL 格式并测试连通性
  - 如果服务器以 401 状态响应（对于没有凭据的登录端点是预期的），则返回成功
  - 测试与 duplicati 服务器登录端点的连接
  - 支持 HTTP 和 HTTPS 协议
  - 使用超时配置进行连接测试

## 获取服务器 URL - `/api/servers/:serverId/server-url` {/* #get-server-url---apiserversserveridserver-url */}
- **端点**：`/api/servers/:serverId/server-url`
- **方法**：GET
- **描述**：检索特定服务器的服务器 URL。
- **参数**：
  - `serverId`：服务器标识符

- **响应**:

  ```json
  {
    "serverId": "server-id",
    "server_url": "http://localhost:8200"
  }
  ```

- **错误响应**：
  - `404`：未找到服务器
  - `500`：服务器错误
- **说明**：
  - 返回特定服务器的服务器 URL
  - 用于服务器连接管理
  - 如果未设置服务器 URL，则返回空字符串

## 更新服务器 URL - `/api/servers/:serverId/server-url` {/* #update-server-url---apiserversserveridserver-url */}
- **端点**：`/api/servers/:serverId/server-url`
- **方法**：PATCH
- **描述**：更新特定服务器的服务器 URL。
- **身份验证**：需要有效的会话和 CSRF 令牌
- **参数**：
  - `serverId`：服务器标识符
- **请求主体**：

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **响应**:

  ```json
  {
    "message": "Server URL updated successfully",
    "serverId": "server-id",
    "serverName": "Server Name",
    "server_url": "http://localhost:8200"
  }
  ```

- **错误响应**：
  - `401`：未授权 - 无效的会话或 CSRF 令牌
  - `400`：无效的 URL 格式
  - `404`：未找到服务器
  - `500`：更新期间发生服务器错误
- **说明**： 
  - 该端点在更新前验证 URL 格式
  - 允许为空或 null 的服务器 URL
  - 支持 HTTP 和 HTTPS 协议
  - 返回更新后的服务器信息

## 获取服务器密码 - `/api/servers/:serverId/password` {/* #get-server-password---apiserversserveridpassword */}
- **端点**：`/api/servers/:serverId/password`
- **方法**：GET
- **描述**：检索用于服务器密码操作的 CSRF 令牌。
- **身份验证**：需要有效的会话
- **参数**：
  - `serverId`：服务器标识符
- **响应**：

  ```json
  {
    "csrfToken": "csrf-token-string",
    "serverId": "server-id"
  }
  ```

- **错误响应**：
  - `401`：会话无效或已过期
  - `500`：无法生成 CSRF 令牌
- **说明**：
  - 返回用于密码更新操作的 CSRF 令牌
  - 必须具备有效会话才能生成令牌

## 更新服务器密码 - `/api/servers/:serverId/password` {/* #update-server-password---apiserversserveridpassword */}
- **端点**：`/api/servers/:serverId/password`
- **方法**：PATCH
- **描述**：更新特定服务器的密码。
- **身份验证**：需要有效的会话和 CSRF 令牌
- **参数**：
  - `serverId`：服务器标识符
- **请求主体**：

  ```json
  {
    "password": "new-password"
  }
  ```

- **响应**:

  ```json
  {
    "message": "Password updated successfully",
    "serverId": "server-id"
  }
  ```

- **错误响应**：
  - `400`：密码必须为字符串
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `500`：无法更新密码
- **说明**：
  - 密码可以为空字符串以清除密码
  - 密码使用密钥管理系统安全存储

## 用户管理 {/* #user-management */}

### 服务器组 - `/api/server-groups` {/* #server-groups---apiserver-groups */}
- **端点**：`/api/server-groups`
- **方法**：GET, POST
- **描述**：GET 返回当前登录用户可见的组，包括成员数量。POST 创建一个组。名称长度为 1–80 个字符，且忽略大小写唯一。一个服务器属于一个组或不属于任何组。
- **身份验证**：列出可见组需要已验证的会话。POST 和相关的管理路由需要管理员权限；仅状态更改请求需要 CSRF 令牌。
- **相关路由**：
  - `GET`、`PATCH` 和 `DELETE` `/api/server-groups/:id` 用于读取删除影响、重命名或删除。删除操作会取消服务器的分组，清除用户组访问权限（而不恢复全部服务器访问权限），并停用该组的摘要。服务器、备份和交付历史记录将保留
  - `GET /api/server-groups/roster` 返回全部组及其备份邮件收件人以及每台服务器，包括未分组的服务器。需要管理员会话
  - `GET /api/server-groups/:id/recipients` 读取该组的备份电子邮件地址。`PUT` 使用 `recipients` 字符串替换它们。地址以逗号、分号或换行符分隔；空字符串将清除列表。这些收件人会被添加到符合条件的备份和逾期邮件中，并与每日摘要分开
  - `POST /api/server-groups/moves/preview` 和 `{ "serverIds", "groupId" }` 用于预览批量移动。`groupId` 可以为 null（表示未分组）。已在目标组中的服务器将被忽略。响应包含当前成员资格的 `revision`
  - `POST /api/server-groups/moves` 和 `{ "serverIds", "groupId", "revision" }` 在一个事务中提交该预览。过期的 `revision` 将返回 `409` 且不执行任何写入
  - `POST /api/server-groups/impact` 和 `{ "serverId", "groupId" }` 用于预览谁将获得或失去访问权限
  - `PATCH /api/servers/:serverId/group` 和 `{ "groupId" }`（或 `null` 用于未分组）移动一台服务器。这与服务器元数据更新分开，后者仍会清除已省略的 URL、别名和备注字段
  - 删除组还会禁用作用于该组的读取和上传 API 密钥。它们存储的组 ID 会被保留，因此它们无法被重新启用为不受限制的密钥
  - 当目标和源属于多个命名组时，合并服务器将失败

### 列出用户 - `/api/users` {/* #list-users---apiusers */}
- **端点**：`/api/users`
- **方法**：GET
- **描述**：列出所有用户，支持分页和可选的搜索筛选。返回包括登录历史和账户状态在内的用户信息。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **查询参数**：
  - `page`（可选）：页码（默认：1）
  - `limit`（可选）：每页项目数（默认：50）
  - `search`（可选）：按用户名筛选的搜索词
- **响应**：

  ```json
  {
    "users": [
      {
        "id": "user-id",
        "username": "admin",
        "isAdmin": true,
        "accessAllServers": true,
        "accessMode": "all",
        "accessGroupId": null,
        "serverIds": [],
        "mustChangePassword": false,
        "createdAt": "2024-01-01T00:00:00Z",
        "lastLoginAt": "2024-01-15T10:30:00Z",
        "lastLoginIp": "192.168.1.100",
        "failedLoginAttempts": 0,
        "lockedUntil": null,
        "isLocked": false
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 5,
      "totalPages": 1
    }
  }
  ```

- **错误响应**：
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `403`：禁止 - 需要管理员权限
  - `500`：内部服务器错误
- **说明**：
  - 仅限管理员用户访问
  - 支持分页和搜索筛选
  - 返回包括锁定状态在内的用户账户状态

### 创建用户 - `/api/users` {/* #create-user---apiusers */}
- **端点**：`/api/users`
- **方法**：POST
- **描述**：创建一个新用户账户。可以生成临时密码或使用提供的密码。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **请求正文**：

  ```json
  {
    "username": "newuser",
    "password": "optional-password",
    "isAdmin": false,
    "requirePasswordChange": true,
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- `username`：必填，长度必须为 3-50 个字符，且唯一
  - `password`：可选，若未提供，则生成一个安全的临时密码
  - `isAdmin`：可选，默认为 false。管理员用户始终拥有所有服务器的访问权限
  - `requirePasswordChange`：可选，默认为 true
  - `accessAllServers`：可选，默认为 true。当为 false 时，`serverIds` 是该用户唯一可见的服务器集合。省略 `accessMode` 以保留此旧版行为
  - `accessMode`：可选 `all`、`servers` 或 `group`。这些模式互斥。管理员始终存储为 `all`
  - `accessGroupId`：当 `accessMode` 为 `group` 时必填。未知的组将被拒绝。组访问权限不存储 `serverIds`，并在每次请求时遵循当前的成员资格
  - `serverIds`：可选的现有服务器 ID 数组。未知的 ID 将被拒绝。当用户是管理员或访问权限为 `all` 时将被忽略。与组同时发送时将被拒绝
- **响应**：

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "newuser",
      "isAdmin": false,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "generated-password-123"
  }
  ```

- `temporaryPassword` 仅在密码为自动生成时包含
- **错误响应**：
  - `400`：用户名格式无效、违反密码策略或验证错误
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `403`：禁止访问 - 需要管理员权限
  - `409`：用户名已存在
  - `500`：内部服务器错误
- **说明**：
  - 仅限管理员用户访问
  - 用户名不区分大小写，并以小写形式存储
  - 若未提供密码，则生成一个 12 字符的安全密码
  - 生成的临时密码仅在响应中返回一次
  - 用户创建操作会被记录到审计日志

### 更新用户 - `/api/users/:id` {/* #update-user---apiusersid */}
- **端点**：`/api/users/:id`
- **方法**：PATCH
- **描述**：更新用户信息，包括用户名、管理员状态、密码更改要求和重置密码。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **参数**：
  - `id`：要更新的用户 ID
- **请求主体**：

  ```json
  {
    "username": "updated-username",
    "isAdmin": true,
    "requirePasswordChange": false,
    "resetPassword": true,
    "password": "optional-custom-password",
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- 所有字段均为可选
  - `accessAllServers`、`accessMode`、`accessGroupId` 和 `serverIds`：规则与创建用户相同。将用户提升为管理员将存储所有服务器的访问权限。除非在同一请求中发送了自定义列表或组，否则将管理员降级后将重新从所有服务器开始。删除组将清除 `accessGroupId`，并使该用户不再拥有任何服务器访问权限
  - `resetPassword`：若为 true，则设置新密码。`password`（如果提供）将在策略检查后使用。当省略 `password` 时，将生成一个临时密码
  - `requirePasswordChange`：与 `resetPassword` 一起使用时，默认为 true。发送 `false` 以清除必须更改密码的标记
- **响应**（带有重置密码）：

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "new-temp-password-456"
  }
  ```

- **响应**（不带重置密码）：

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": false,
      "accessAllServers": true,
      "serverIds": []
    }
  }
  ```

- **错误响应**：
  - `400`：输入无效或验证错误
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `403`：禁止访问 - 需要管理员权限
  - `404`：找不到用户
  - `409`：用户名已存在（如果正在更改用户名）
  - `500`：内部服务器错误
- **说明**：
  - 仅限管理员用户访问
  - 用户名更改会进行唯一性验证
  - 省略重置密码将生成一个 12 字符的安全临时密码，仅返回一次
  - 提供的重置密码必须符合密码策略，且不会被返回
  - 所有更改都会记录到审计日志

### 删除用户 - `/api/users/:id` {/* #delete-user---apiusersid */}
- **端点**：`/api/users/:id`
- **方法**：DELETE
- **描述**：删除用户账户。防止删除您自己或最后一个管理员账户。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **参数**：
  - `id`：要删除的用户 ID
- **响应**：

  ```json
  {
    "success": true,
    "message": "User deleted successfully"
  }
  ```

- **错误响应**：
  - `400`：无法删除您自己的账户或最后一个管理员账户
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `403`：禁止访问 - 需要管理员权限
  - `404`：找不到用户
  - `500`：内部服务器错误
- **注意**：
  - 仅限管理员用户访问
  - 无法删除您自己的账户
  - 无法删除最后一个管理员账户（必须至少保留一名管理员）
  - 用户删除操作会被记录到审计日志中
  - 关联的会话会被自动删除（级联）

## 审计日志管理 {/* #audit-log-management */}

### 列出审计日志 - `/api/audit-log` {/* #list-audit-logs---apiaudit-log */}
- **端点**：`/api/audit-log`
- **方法**：GET
- **描述**：检索带有筛选、分页和搜索功能的审计日志条目。支持基于页码和基于偏移量的分页。
- **身份验证**：需要有效的会话和 CSRF 令牌（需要已登录用户）
- **查询参数**：
  - `page`（可选）：基于页码分页的页码
  - `offset`（可选）：基于偏移量分页的偏移量（优先级高于页码）
  - `limit`（可选）：每页项目数（默认：50）
  - `startDate`（可选）：筛选此日期之后的日志（ISO 格式）
  - `endDate`（可选）：筛选此日期之前的日志（ISO 格式）
  - `userId`（可选）：按用户 ID 筛选
  - `username`（可选）：按用户名筛选
  - `action`（可选）：按操作名称筛选
  - `category`（可选）：按类别筛选（`auth`、`user_management`、`config`、`backup`、`server`）
  - `status`（可选）：按状态筛选（`success`、`failure`、`error`）
- **响应**：

  ```json
  {
    "logs": [
      {
        "id": 1,
        "timestamp": "2024-01-15T10:30:00Z",
        "userId": "user-id",
        "username": "admin",
        "action": "login",
        "category": "auth",
        "targetType": "user",
        "targetId": "user-id",
        "status": "success",
        "ipAddress": "192.168.1.100",
        "userAgent": "Mozilla/5.0...",
        "details": {
          "is_admin": true
        },
        "errorMessage": null
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 150,
      "totalPages": 3
    }
  }
  ```

- **错误响应**：
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `500`：内部服务器错误
- **注意**：
  - 支持基于页码（`page`）和基于偏移量（`offset`）的分页
  - `details` 字段包含带有额外上下文的已解析 JSON
  - 所有审计日志查询都会被记录

### 获取审计日志筛选值 - `/api/audit-log/filters` {/* #get-audit-log-filter-values---apiaudit-logfilters */}
- **端点**：`/api/audit-log/filters`
- **方法**：GET
- **描述**：检索可用于筛选审计日志的唯一筛选值。返回审计日志数据库中存在的所有不同操作、类别和状态。适用于填充 UI 中的筛选下拉菜单。
- **身份验证**：需要有效的会话和 CSRF 令牌（需要已登录用户）
- **响应**：

  ```json
  {
    "actions": [
      "login",
      "logout",
      "user_created",
      "user_updated",
      "config_updated"
    ],
    "categories": [
      "auth",
      "user_management",
      "config",
      "backup",
      "server"
    ],
    "statuses": [
      "success",
      "failure",
      "error"
    ]
  }
  ```

- **错误响应**：
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `500`：内部服务器错误
- **注意**：
  - 返回审计日志数据库中唯一值的数组
  - 值按字母顺序排序
  - 如果没有数据或出错，则返回空数组
  - 由审计日志查看器用于动态填充筛选下拉菜单

### 下载审计日志 - `/api/audit-log/download` {/* #download-audit-logs---apiaudit-logdownload */}
- **端点**：`/api/audit-log/download`
- **方法**：GET
- **描述**：以 CSV 或 JSON 格式下载审计日志，并支持可选的筛选功能。适用于外部分析和报告。
- **身份验证**：需要有效的会话和 CSRF 令牌（需要已登录用户）
- **查询参数**：
  - `format`（可选）：导出格式 - `csv` 或 `json`（默认：`csv`）
  - `startDate`（可选）：筛选此日期之后的日志（ISO 格式）
  - `endDate`（可选）：筛选此日期之前的日志（ISO 格式）
  - `userId`（可选）：按用户 ID 筛选
  - `username`（可选）：按用户名筛选
  - `action`（可选）：按操作名称筛选
  - `category`（可选）：按类别筛选
  - `status`（可选）：按状态筛选
- **响应**（CSV）：
  - Content-Type：`text/csv`
  - Content-Disposition：`attachment; filename="audit-log-YYYY-MM-DD.csv"`
  - 包含以下标题的 CSV 文件：ID、时间戳、用户 ID、用户名、操作、类别、目标类型、目标 ID、状态、IP 地址、用户代理、详情、错误消息
- **响应**（JSON）：
  - Content-Type：`application/json`
  - Content-Disposition：`attachment; filename="audit-log-YYYY-MM-DD.json"`
  - 审计日志条目的 JSON 数组
- **错误响应**：
  - `400`：无日志可导出
  - `401`：未经授权 - 会话或 CSRF 令牌无效
  - `500`：内部服务器错误
- **说明**：
  - 导出限制为 10,000 条记录
  - CSV 格式可正确转义特殊字符
  - CSV 中的详细信息字段为 JSON 字符串
  - 文件名包含当前日期

### 清理审计日志 - `/api/audit-log/cleanup` {/* #cleanup-audit-logs---apiaudit-logcleanup */}
- **端点**：`/api/audit-log/cleanup`
- **方法**：POST
- **描述**：根据保留期限手动触发旧审计日志的清理。支持试运行模式以预览将要删除的内容。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **请求正文**：

  ```json
  {
    "retentionDays": 90,
    "dryRun": false
  }
  ```

- `retentionDays`（可选）：覆盖保留天数（30-365），否则使用已配置的值
  - `dryRun`（可选）：如果为 true，则仅返回将要删除的内容而不实际执行删除
- **响应**（试运行）：

  ```json
  {
    "dryRun": true,
    "wouldDeleteCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90,
    "cutoffDate": "2024-01-01"
  }
  ```

- **响应**（实际清理）：

  ```json
  {
    "success": true,
    "deletedCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90
  }
  ```

- **错误响应**：
  - `400`：保留天数无效（必须为 30-365）
  - `401`：未经授权 - 会话或 CSRF 令牌无效
  - `403`：禁止访问 - 需要管理员权限
  - `500`：内部服务器错误
- **说明**：
  - 仅限管理员用户访问
  - 若未配置，默认保留期为 90 天
  - 清理操作会被记录到审计日志中
  - 试运行模式有助于预览清理影响

### 获取审计日志保留 - `/api/audit-log/retention` {/* #get-audit-log-retention---apiaudit-logretention */}
- **端点**：`/api/audit-log/retention`
- **方法**：GET
- **描述**：获取以天数为单位的当前审计日志保留配置。
- **身份验证**：需要有效的会话和 CSRF 令牌（无需登录用户）
- **响应**：

  ```json
  {
    "retentionDays": 90
  }
  ```

- **错误响应**：
  - `500`：内部服务器错误
- **说明**：
  - 若未配置，默认保留期为 90 天
  - 无需身份验证即可访问（只读）

### 更新审计日志保留 - `/api/audit-log/retention` {/* #update-audit-log-retention---apiaudit-logretention */}
- **端点**：`/api/audit-log/retention`
- **方法**：PATCH
- **描述**：更新以天数为单位的审计日志保留期限。此设置决定了审计日志在自动清理前保留的时长。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **请求正文**：

  ```json
  {
    "retentionDays": 120
  }
  ```

- `retentionDays`：必填，必须在 30 到 365 天之间
- **响应**：

  ```json
  {
    "success": true,
    "retentionDays": 120
  }
  ```

- **错误响应**：
  - `400`：保留天数无效（必须为 30-365）
  - `401`：未经授权 - 会话或 CSRF 令牌无效
  - `403`：禁止访问 - 需要管理员权限
  - `500`：内部服务器错误
- **说明**：
  - 仅限管理员用户访问
  - 配置更改会被记录到审计日志中
  - 保留期限会影响自动和手动清理操作

## API 密钥 {/* #api-keys */}

### 列出 API 密钥 - `/api/api-keys` {/* #list-api-keys---apiapi-keys */}
- **端点**：`/api/api-keys`
- **方法**：GET
- **描述**：列出全部 API 密钥。密钥机密不会返回；每个密钥包含一个指纹（`Qk7v…3xTa`）。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **错误响应**：
  - `401`：未经授权 - 会话或 CSRF 令牌无效
  - `403`：禁止访问 - 需要管理员权限
  - `500`：内部服务器错误

### 创建 API 密钥 - `/api/api-keys` {/* #create-api-key---apiapi-keys */}
- **端点**：`/api/api-keys`
- **方法**：POST
- **描述**：创建一个有作用域的 API 密钥。明文机密仅在此响应中返回。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **请求正文**：

  ```json
  {
    "name": "Duplicati uploads",
    "scope": "upload",
    "description": "Optional",
    "expiresAt": null,
    "groupId": null
  }
  ```

- `groupId`：可选。省略它或发送 `null` 以用于所有服务器。组 ID 将此新的读取或上传密钥限制在该组内。限制在创建时固定。
- **错误响应**：
  - `400`：缺少名称、作用域无效（`upload` 和 `read`）或未知的 `groupId`
  - `401`：未经授权 - 会话或 CSRF 令牌无效
  - `403`：禁止访问 - 需要管理员权限
  - `500`：内部服务器错误

### 更新 API 密钥 - `/api/api-keys/:id` {/* #update-api-key---apiapi-keysid */}
- **端点**: `/api/api-keys/:id`
- **方法**: PATCH
- **描述**: 启用或禁用密钥。
- **身份验证**: 需要管理员权限、有效的会话和 CSRF 令牌

### 删除 API 密钥 - `/api/api-keys/:id` {/* #delete-api-key---apiapi-keysid */}
- **端点**: `/api/api-keys/:id`
- **方法**: DELETE
- **描述**: 删除密钥。使用该密钥的现有客户端将立即失去访问权限。
- **身份验证**: 需要管理员权限、有效的会话和 CSRF 令牌

## 数据库管理 {/* #database-management */}

### 数据库备份 - `/api/database/backup` {/* #backup-database---apidatabasebackup */}
- **端点**: `/api/database/backup`
- **方法**: GET
- **描述**: 以二进制 (.db) 或 SQL (.sql) 备份格式创建数据库备份。备份文件会自动下载，并带有时间戳文件名。
- **身份验证**: 需要管理员权限、有效的会话和 CSRF 令牌
- **查询参数**:
  - `format` (可选): 备份格式 - `db` (二进制) 或 `sql` (SQL 转储)。默认值: `db`
- **响应**:
  - Content-Type: `application/octet-stream` (针对 .db) 或 `text/plain` (针对 .sql)
  - Content-Disposition: `attachment; filename="duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db"` 或 `.sql`
  - 二进制文件内容 (针对 .db) 或 SQL 文本内容 (针对 .sql)
- **错误响应**:
  - `400`: 格式无效 (必须为 "db" 或 "sql")
  - `401`: 未经授权 - 会话或 CSRF 令牌无效
  - `403`: 禁止访问 - 需要管理员权限
  - `500`: 数据库备份创建失败
- **说明**:
  - 仅限管理员用户访问
  - 二进制格式使用 SQLite 的备份方法以确保完整性
  - SQL 格式创建所有数据库内容的文本转储
  - 文件名中的时间戳使用服务器的本地时区
  - 备份操作会被记录到审计日志中
  - 临时文件在下载后会自动清理

### 还原数据库 - `/api/database/restore` {/* #restore-database---apidatabaserestore */}
- **端点**: `/api/database/restore`
- **方法**: POST
- **描述**: 从备份文件 (.db 或 .sql 格式) 还原数据库。在还原前会创建安全备份，并在还原后清除所有会话以确保安全。
- **身份验证**: 需要管理员权限、有效的会话和 CSRF 令牌
- **请求正文**: 包含名为 `database` 的文件字段的 FormData
  - 文件必须是 `.db`、`.sqlite`、`.sqlite3` (二进制格式) 或 `.sql` (SQL 格式)
  - 最大文件大小: 200MB
- **响应**:

  ```json
  {
    "success": true,
    "message": "Database restored successfully from DB file",
    "safetyBackupPath": "duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db",
    "requiresReauth": true
  }
  ```

- **错误响应**:
  - `400`: 未提供文件、文件大小超过限制、文件格式无效或数据库完整性检查失败
  - `401`: 未经授权 - 会话或 CSRF 令牌无效
  - `403`: 禁止访问 - 需要管理员权限
  - `500`: 数据库还原失败 (如果还原失败，将从安全备份中还原原始数据库)
- **说明**:
  - 仅限管理员用户访问
  - 在还原前自动创建安全备份
  - 支持二进制 (.db) 和 SQL (.sql) 格式
  - 还原后验证数据库完整性
  - 如果还原失败，自动从安全备份中还原
  - 为确保安全，成功还原后将清除所有会话
  - 返回 `requiresReauth: true` 以指示用户需要重新登录
  - 还原操作会被记录到审计日志中
  - 对于 SQL 格式，在执行前会验证 SQL 内容
  - 还原后重新初始化数据库连接
  - 还原后所有缓存失效

## 备份时间戳 {/* #backup-timestamps */}

### 获取上次备份时间戳 - `/api/backups/last-timestamps` {/* #get-last-backup-timestamps---apibackupslast-timestamps */}
- **端点**: `/api/backups/last-timestamps`
- **方法**: GET
- **描述**: 获取每个服务器-备份组合的上次备份时间戳。返回一个映射以方便查找。
- **身份验证**: 需要有效的会话和 CSRF 令牌
- **响应**:

  ```json
  {
    "timestamps": {
      "server-id-1:Backup Name 1": "2024-03-20T10:00:00Z",
      "server-id-1:Backup Name 2": "2024-03-20T11:00:00Z",
      "server-id-2:Backup Name 1": "2024-03-20T12:00:00Z"
    },
    "raw": [
      {
        "server_name": "Server Name",
        "server_id": "server-id-1",
        "backup_name": "Backup Name 1",
        "date": "2024-03-20T10:00:00Z"
      }
    ]
  }
  ```

- **错误响应**：
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `500`：获取上次备份时间戳失败
- **说明**：
  - 同时返回映射（便于通过 `server_id:backup_name` 进行查找）和原始数组格式
  - 包含缓存控制标头以防止缓存
  - 用于跟踪所有服务器备份组合的上次备份时间
  - 时间戳采用 ISO 格式

## 应用程序日志管理 {/* #application-logs-management */}

### 获取应用程序日志 - `/api/application-logs` {/* #get-application-logs---apiapplication-logs */}
- **端点**：`/api/application-logs`
- **方法**：GET
- **描述**：从日志文件中检索应用程序日志条目。支持读取当前日志文件和轮转日志文件，并具有尾部读取功能。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **查询参数**：
  - `file`（可选）：要读取的日志文件名 - `application.log`、`application.log.1`、`application.log.2` 等。如果未提供，则返回可用文件列表
  - `tail`（可选）：从文件末尾返回的行数（默认：1000，最小：1，最大：10000）
- **响应**（带有文件参数）：

  ```json
  {
    "logs": "log content as string...",
    "fileSize": 1024000,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 5000,
    "currentFile": "application.log",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **响应**（不带文件参数）：

  ```json
  {
    "logs": "",
    "fileSize": 0,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 0,
    "currentFile": "",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **错误响应**：
  - `400`：尾部参数无效（必须为 1-10000）或文件参数格式无效
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `403`：禁止访问 - 需要管理员权限
  - `404`：未找到日志文件
  - `500`：读取日志文件失败
- **说明**：
  - 仅限管理员用户访问
  - 支持读取当前日志文件和轮转日志文件（最多 10 个轮转文件）
  - 返回指定日志文件的最后 N 行（尾部）
  - 日志文件名由环境变量确定（默认：`application.log`）
  - 未提供文件参数时返回可用日志文件列表
  - 对文件名进行验证以防止目录遍历攻击
  - 轮转文件按顺序编号（`.1`、`.2` 等）

### 导出应用程序日志 - `/api/application-logs/export` {/* #export-application-logs---apiapplication-logsexport */}
- **端点**：`/api/application-logs/export`
- **方法**：GET
- **描述**：以过滤后的文本格式导出应用程序日志条目。支持按日志级别和搜索字符串进行过滤。
- **身份验证**：需要管理员权限、有效的会话和 CSRF 令牌
- **查询参数**：
  - `file`（必需）：要导出的日志文件名 - `application.log`、`application.log.1`、`application.log.2` 等
  - `logLevels`（可选）：要包含的日志级别列表（以逗号分隔） - `INFO`、`WARN`、`ERROR`（默认：`INFO,WARN,ERROR`）
  - `search`（可选）：用于过滤日志行的搜索字符串（不区分大小写）
- **响应**：
  - Content-Type：`text/plain`
  - Content-Disposition：`attachment; filename="duplistatus-logs-YYYY-MM-DDTHH-MM-SS.txt"`
  - 纯文本格式的过滤后日志内容
- **错误响应**：
  - `400`：文件参数是必需的或文件参数格式无效
  - `401`：未授权 - 会话或 CSRF 令牌无效
  - `403`：禁止访问 - 需要管理员权限
  - `500`：导出日志失败
- **说明**：
  - 仅限管理员用户访问
  - 根据日志级别和搜索条件导出过滤后的日志条目
  - 支持按以下日志级别过滤：`INFO`、`WARN`、`ERROR`
  - 搜索字符串过滤不区分大小写
  - 空行会被自动过滤掉
  - 日志文件名由环境变量确定（默认：`application.log`）
  - 对文件名进行验证以防止目录遍历攻击
  - 导出的文件名中包含时间戳
  - 适用于外部分析和故障排查
