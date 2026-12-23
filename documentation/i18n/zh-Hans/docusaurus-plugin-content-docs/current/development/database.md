# 数据库架构 {/* #database-schema */}

本文档描述了 duplicati 使用的 SQLite 数据库架构，用于存储备份操作数据。

## 数据库位置 {/* #database-location */}

数据库存储在应用程序数据目录中：
- **默认位置**：`/app/data/backups.db`
- **Docker 卷**：`duplistatus_data:/app/data`
- **文件名**：`backups.db`

数据目录还包含 `.duplistatus.key`，这是还原加密设置所必需的。请参阅 [Database Backup](../user-guide/settings/database-maintenance.md#database-backup)。

## 数据库迁移系统 {/* #database-migration-system */}

duplistatus 使用自动化迁移系统来处理不同版本间的数据库架构变更。

### 迁移版本历史 {/* #migration-version-history */}

以下是将数据库更新至当前状态的历史迁移版本：

- **架构 v1.0**（应用程序 v0.6.x 及更早版本）：包含机器和备份表的初始数据库架构
- **架构 v2.0**（应用程序 v0.7.x）：添加了缺失的列和配置表
- **架构 v3.0**（应用程序 v0.7.x）：将机器表重命名为服务器，添加了 server_url 列
- **架构 v3.1**（应用程序 v0.8.x）：增强了备份数据字段，添加了 server_password 列
- **架构 v4.0**（应用程序 v0.9.x / v1.0.x）：添加了用户访问控制（用户、会话、审计日志表）
- **架构 v4.1**（应用程序 v1.5.x）：添加了 `api_keys` 和用于可选 API 密钥身份验证、IP 白名单和上传限制的默认配置键
- **架构 v4.2**（应用程序 v1.5.x）：添加了 `daily_summary_deliveries` 分类账和用于可选每日摘要通知的默认 `daily_summary` 配置
- **架构 v4.3**（应用程序 v1.5.x）：添加了 `users.access_all_servers` 和 `user_servers` 以实现用户级服务器访问
- **Schema v4.4** (应用程序 v1.6.0)：添加了 `server_groups`、`servers.group_id`、`users.access_group_id`、每日摘要报告组和每个收件人的投递行
- **Schema v4.5** (应用程序 v1.6.0)：为备份邮件收件人添加了 `server_groups.notification_recipients_json`，并为读取或上传密钥上的可选组添加了 `api_keys.group_id`

版本 1.6.0 使用 **Schema v4.5**。

### 迁移过程 {/* #migration-process */}

1. **自动备份**：在迁移前创建备份
2. **架构更新**：更新数据库结构
3. **数据迁移**：保留现有数据
4. **验证**：确认迁移成功

## 表 {/* #tables */}

### 服务器表 {/* #servers-table */}

存储有关正在监控的 duplicati 服务器的信息。

#### 字段 {/* #fields */}

| 字段             | 类型             | 描述                        |
|-------------------|------------------|------------------------------------|
| `id`              | TEXT PRIMARY KEY | 唯一服务器标识符           |
| `name`            | TEXT NOT NULL    | 来自 duplicati 的服务器名称         |
| `server_url`      | TEXT             | duplicati 服务器 URL               |
| `alias`           | TEXT             | 用户定义的友好名称         |
| `note`            | TEXT             | 用户定义的备注/描述     |
| `server_password` | TEXT             | 用于身份验证的服务器密码 |
| `group_id`        | TEXT             | 可选服务器组；null 表示未分组。删除该组将清除此值 |
| `created_at`      | DATETIME         | 服务器创建时间戳          |

### 备份表 {/* #backups-table */}

存储从 duplicati 服务器接收到的备份操作数据。

#### 关键字段 {/* #key-fields */}

| 字段              | 类型              | 描述                                    |
|--------------------|-------------------|------------------------------------------------|
| `id`               | TEXT PRIMARY KEY  | 唯一备份标识符                       |
| `server_id`        | TEXT NOT NULL     | 对服务器表的引用                     |
| `backup_name`      | TEXT NOT NULL     | 备份作业名称                                |
| `backup_id`        | TEXT NOT NULL     | 来自 duplicati 的备份 ID                       |
| `date`             | DATETIME NOT NULL | 备份执行时间                          |
| `status`           | TEXT NOT NULL     | 备份状态（成功、警告、错误、Fatal） |
| `duration_seconds` | INTEGER NOT NULL  | 持续时间（秒）                            |
| `size`             | INTEGER           | 源文件大小                           |
| `uploaded_size`    | INTEGER           | 已上传数据大小                          |
| `examined_files`   | INTEGER           | 已检查文件数量                       |
| `warnings`         | INTEGER           | 警告数量                             |
| `errors`           | INTEGER           | 错误数量                               |
| `created_at`       | DATETIME          | 记录创建时间戳                      |

#### 消息数组（JSON 存储） {/* #message-arrays-json-storage */}

| 字段               | 类型 | 描述                             |
|---------------------|------|-----------------------------------------|
| `messages_array`    | TEXT | JSON 日志消息数组              |
| `warnings_array`    | TEXT | JSON 警告消息数组          |
| `errors_array`      | TEXT | JSON 错误消息数组            |
| `available_backups` | TEXT | JSON 可用的备份版本数组 |

#### 文件操作字段 {/* #file-operation-fields */}

| 字段                 | 类型    | 描述                  |
|-----------------------|---------|------------------------------|
| `examined_files`      | INTEGER | 备份期间检查的文件 |
| `opened_files`        | INTEGER | 为备份打开的文件      |
| `added_files`         | INTEGER | 添加到备份的新文件    |
| `modified_files`      | INTEGER | 备份中修改的文件     |
| `deleted_files`       | INTEGER | 从备份中删除的文件    |
| `deleted_folders`     | INTEGER | 从备份中删除的文件夹  |
| `added_folders`       | INTEGER | 添加到备份的文件夹      |
| `modified_folders`    | INTEGER | 备份中修改的文件夹   |
| `not_processed_files` | INTEGER | 未处理的文件          |
| `too_large_files`     | INTEGER | 因过大而无法处理的文件   |
| `files_with_error`    | INTEGER | 包含错误的文件            |
| `added_symlinks`      | INTEGER | 已添加的符号链接         |
| `modified_symlinks`   | INTEGER | 已修改的符号链接      |
| `deleted_symlinks`    | INTEGER | 已删除的符号链接       |

#### 文件大小字段 {/* #file-size-fields */}

| 字段                    | 类型    | 描述                          |
|--------------------------|---------|--------------------------------------|
| `size_of_examined_files` | INTEGER | 备份期间检查的文件大小 |
| `size_of_opened_files`   | INTEGER | 为备份而打开的文件大小      |
| `size_of_added_files`    | INTEGER | 添加到备份中的新文件大小    |
| `size_of_modified_files` | INTEGER | 备份中已修改的文件大小     |

#### 操作状态字段 {/* #operation-status-fields */}

| 字段                    | 类型              | 描述                    |
|--------------------------|-------------------|--------------------------------|
| `parsed_result`          | TEXT NOT NULL     | 已解析的操作结果        |
| `main_operation`         | TEXT NOT NULL     | 主要操作类型            |
| `interrupted`            | BOOLEAN           | 备份是否被中断 |
| `partial_backup`         | BOOLEAN           | 备份是否为部分备份     |
| `dryrun`                 | BOOLEAN           | 备份是否为试运行   |
| `version`                | TEXT              | 所使用的 duplicati 版本         |
| `begin_time`             | DATETIME NOT NULL | 备份开始时间              |
| `end_time`               | DATETIME NOT NULL | 备份结束时间                |
| `warnings_actual_length` | INTEGER           | 实际警告计数          |
| `errors_actual_length`   | INTEGER           | 实际错误计数            |
| `messages_actual_length` | INTEGER           | 实际消息计数          |

#### 后端统计字段 {/* #backend-statistics-fields */}

| 字段                            | 类型     | 描述                       |
|----------------------------------|----------|-----------------------------------|
| `bytes_downloaded`               | INTEGER  | 从目标位置下载的字节数 |
| `known_file_size`                | INTEGER  | 目标上的已知文件大小    |
| `last_backup_date`               | DATETIME | 目标上的上次备份日期   |
| `backup_list_count`              | INTEGER  | 备份版本数量         |
| `reported_quota_error`           | BOOLEAN  | 已报告配额错误              |
| `reported_quota_warning`         | BOOLEAN  | 已报告配额警告            |
| `backend_main_operation`         | TEXT     | 后端主要操作            |
| `backend_parsed_result`          | TEXT     | 后端解析结果             |
| `backend_interrupted`            | BOOLEAN  | 后端操作已中断     |
| `backend_version`                | TEXT     | 后端版本                   |
| `backend_begin_time`             | DATETIME | 后端操作开始时间      |
| `backend_duration`               | TEXT     | 后端操作持续时间        |
| `backend_warnings_actual_length` | INTEGER  | 后端警告计数            |
| `backend_errors_actual_length`   | INTEGER  | 后端错误计数              |

### 配置表 {/* #configurations-table */}

存储应用程序配置设置。

#### 字段 {/* #fields-1 */}

| 字段   | 类型                      | 描述                |
|---------|---------------------------|----------------------------|
| `key`   | TEXT PRIMARY KEY NOT NULL | 配置键          |
| `value` | TEXT                      | 配置值 (JSON) |

#### 常见配置键 {/* #common-configuration-keys */}

- `email_config`: 电子邮件通知设置
- `ntfy_config`: NTFY 通知设置
- `overdue_tolerance`: 备份逾期容差设置
- `notification_templates`: 通知消息模板
- `daily_summary`: 每日摘要模式、计划、时区、可选的公共仪表板 URL 和可选的 SMTP 收件人覆盖（`smtpRecipient`；留空则使用电子邮件设置；逗号分隔的列表将替换该收件人，且每个地址都会收到相同的摘要）
- `cron_service`: Cron 任务计划，包括 `daily-summary-dispatch`（`minute hour * * *` 来自 `daily_summary.utcTime`）
- `audit_retention_days`: 审计日志保留期限（默认：90 天）
- `user.<userId>`: 每个用户的显示和语言首选项（JSON）。在用户首次保存或导入首选项时创建。随用户账户一同删除。

### 数据库版本表 {/* #database-version-table */}

用于迁移目的的数据库架构版本跟踪。

#### 字段 {/* #fields-2 */}

| 字段        | 类型             | 描述                |
|--------------|------------------|----------------------------|
| `version`    | TEXT PRIMARY KEY | 数据库版本           |
| `applied_at` | DATETIME         | 应用迁移的时间 |

### 用户表 {/* #users-table */}

存储用于身份验证和访问控制的用户账户信息。

#### 字段 {/* #fields-3 */}

| 字段                   | 类型                 | 描述                         |
|-------------------------|----------------------|-------------------------------------|
| `id`                    | TEXT PRIMARY KEY     | 唯一用户标识符              |
| `username`              | TEXT UNIQUE NOT NULL | 登录用户名                  |
| `password_hash`         | TEXT NOT NULL        | Bcrypt 哈希密码              |
| `is_admin`              | BOOLEAN NOT NULL     | 用户是否拥有管理员权限   |
| `access_all_servers`    | INTEGER NOT NULL     | `1`，用户可查看所有当前和未来服务器。管理员保持在 `1` |
| `access_group_id`       | TEXT                 | 当 `access_all_servers` 为 `0` 时，该用户可查看的单个组。若无 `user_servers` 行则表示无服务器。删除该组会清除此值，且不会恢复所有服务器的访问权限 |
| `must_change_password`  | BOOLEAN              | 是否需要更改密码 |
| `created_at`            | DATETIME             | 账户创建时间戳          |
| `updated_at`       | DATETIME         | 上次更新时间戳                                                       |
| `last_login_at`         | DATETIME             | 上次成功登录时间戳     |
| `last_login_ip`         | TEXT                 | 上次登录的 IP 地址            |
| `failed_login_attempts` | INTEGER              | 失败登录尝试次数 |
| `locked_until`          | DATETIME             | 账户锁定过期时间（如果已锁定） |

### 会话表 {/* #sessions-table */}

存储用于身份验证和安全性的用户会话数据。

#### 字段 {/* #fields-4 */}

| 字段             | 类型              | 描述                                                      |
|-------------------|-------------------|------------------------------------------------------------------|
| `id`              | TEXT PRIMARY KEY  | 会话标识符                                               |
| `user_id`         | TEXT              | 指向用户表的引用（未验证会话可为空） |
| `created_at`      | DATETIME          | 会话创建时间戳                                       |
| `last_accessed`   | DATETIME          | 最后访问时间戳                                            |
| `expires_at`      | DATETIME NOT NULL | 会话过期时间戳                                     |
| `ip_address`      | TEXT              | 会话来源的 IP 地址                                     |
| `user_agent`    | TEXT                              | 用户代理字符串                                                 |
| `csrf_token`      | TEXT              | 会话的 CSRF 令牌                                       |
| `csrf_expires_at` | DATETIME          | CSRF 令牌过期时间                                            |

### 审计日志表 {/* #audit-log-table */}

存储用户操作和系统事件的审计追踪。

#### 字段 {/* #fields-5 */}

| 字段           | 类型                              | 描述                                                       |
|-----------------|-----------------------------------|-------------------------------------------------------------------|
| `id`            | INTEGER PRIMARY KEY AUTOINCREMENT | 唯一审计日志条目标识符                                 |
| `timestamp`     | DATETIME                          | 事件时间戳                                                   |
| `user_id`       | TEXT                              | 指向用户表的引用（可为空）                               |
| `username`      | TEXT                              | 操作时的用户名                                        |
| `action`        | TEXT NOT NULL                     | 执行的操作                                                  |
| `category`      | TEXT NOT NULL                     | 操作类别（例如：'authentication'、'settings'、'backup'） |
| `target_type`   | TEXT                              | 目标类型（例如：'server'、'backup'、'user'）                 |
| `target_id`     | TEXT                              | 目标标识符                                              |
| `details`       | TEXT                              | 附加详细信息 (JSON)                                         |
| `ip_address`    | TEXT                              | 请求者的 IP 地址                                           |
| `user_agent`    | TEXT                              | 用户代理字符串                                                 |
| `status`        | TEXT NOT NULL                     | 操作状态（'success'、'failure'、'error'）                  |
| `error_message` | TEXT                              | 如果操作失败，则显示错误消息                                    |

### API 密钥表 {/* #api-keys-table */}

存储用于外部 HTTP API 的哈希 API 密钥。明文密钥仅在创建时显示一次，且不会被存储。

#### 字段 {/* #fields-6 */}

| 字段          | 类型             | 描述                                              |
|----------------|------------------|----------------------------------------------------------|
| `id`           | TEXT PRIMARY KEY | 唯一密钥标识符                                    |
| `name`         | TEXT NOT NULL    | 显示名称                                             |
| `key_hash`     | TEXT UNIQUE      | 密钥的 SHA-256 哈希值                               |
| `key_prefix`   | TEXT             | 密钥的前四个字符（用于指纹识别）   |
| `key_suffix`   | TEXT             | 密钥的后四个字符（用于指纹识别）    |
| `scope`        | TEXT NOT NULL    | `upload` 和 `read`                                       |
| `description`  | TEXT             | 可选描述                                     |
| `enabled`      | INTEGER          | 当密钥处于活动状态时为 `1`                               |
| `created_at`   | DATETIME         | 创建时间戳                                       |
| `created_by`   | TEXT             | 创建该密钥的管理员用户 ID         |
| `expires_at`   | DATETIME         | 可选的过期时间                                          |
| `last_used_at` | DATETIME         | 最后一次成功使用时间                                      |
| `usage_count`  | INTEGER          | 成功使用次数                                     |
| `group_id`     | TEXT             | 读取或上传密钥的可选组。Null 表示所有服务器。删除该组将禁用密钥并保留此值 |

`configurations` 表中的相关配置键：`external_api_require_api_key`、`ip_trusted_proxies`、`admin_ip_allowlist`、`external_api_ip_allowlist`、`upload_limits`。

### 每日摘要投递表 {/* #daily-summary-deliveries-table */}

用于每日摘要电子邮件投递的各渠道分类账。旧数据行可能包含来自早期版本的 `ntfy` 渠道。每个计划的事件（或唯一的手动发送）在每个渠道中最多有一行。渲染后的有效负载在发送前存储，以便重试时保持相同的快照。超过 30 天的数据行会被清理。

如果进程在提供程序接受消息后但在记录成功之前终止，则该渠道可能会被重试（至少一次）。

#### 字段 {/* #fields-7 */}

| 字段              | 类型             | 描述                                                                 |
|--------------------|------------------|-----------------------------------------------------------------------------|
| `id`               | TEXT PRIMARY KEY | 唯一投递标识符                                                  |
| `occurrence_key`   | TEXT NOT NULL    | 计划键 `scheduled:UTC:{date}:{HH:mm}` 或 `manual:{uuid}`             |
| `channel`          | TEXT NOT NULL    | `email` 或 `ntfy`                                                           |
| `trigger`          | TEXT NOT NULL    | `scheduled`、`manual` 或 `retry`                                           |
| `summary_date`     | TEXT NOT NULL    | 快照的本地日历日期                                        |
| `time_zone`        | TEXT NOT NULL    | 已保存 IANA 时区                                                         |
| `payload_json`     | TEXT             | 渲染后的主题、HTML、文本和 NTFY 字段                               |
| `state`            | TEXT NOT NULL    | `pending`、`sending`、`sent` 或 `failed`                                   |
| `attempt_count`    | INTEGER          | 投递尝试次数                                                           |
| `next_retry_at`    | DATETIME         | 失败通道可再次被认领的时间                                  |
| `lease_expires_at` | DATETIME         | 认领租约；过期的租约可被恢复                                 |
| `error`            | TEXT             | 上次错误（如有）                                                          |
| `created_at`       | DATETIME         | 行创建时间戳                                                      |
| `updated_at`       | DATETIME         | 上次更新时间戳                                                       |
| `sent_at`          | DATETIME         | 成功时间戳                                                           |
| `report_kind`      | TEXT NOT NULL    | 管理员摘要的 `full`，组摘要的 `group`          |
| `group_report_id`  | TEXT             | 生成组行的组报告                                     |
| `group_id`         | TEXT             | 创建组行时捕获的组 ID                           |
| `group_name`       | TEXT             | 创建组行时捕获的组名称                         |
| `scope_json`       | TEXT             | 组快照中包含的服务器 ID                                    |
| `audience_fingerprint` | TEXT         | 这些服务器 ID 和收件人的哈希值。当不再匹配时重试停止 |
| `retry_blocked`    | INTEGER NOT NULL | 当挂起的组重试不得发送时的 `1`                            |

`(occurrence_key, channel)` 上的唯一索引可防止在同一通道上重复发送同一事件。组事件键会附加 `:group:{reportId}`，因此组报告不会替换同一分钟内的完整摘要行。

`server_groups` 存储组 ID、唯一名称以及用于备份和逾期电子邮件的 `notification_recipients_json`。该列表与每日摘要收件人列表是分开的。`daily_summary_group_reports` 为每个组存储一份报告（`recipients_json`、开启标志和上次结果）。`daily_summary_delivery_recipients` 存储组投递的每个收件人结果。删除组会清除服务器和用户引用，禁用存储了该组 ID 的读取和上传 API 密钥，并移除报告行。投递行将保留。

## 会话管理 {/* #session-management */}

### 数据库支持的会话存储 {/* #database-backed-session-storage */}

会话存储在数据库中，并提供内存后备：
- **主要存储**：数据库支持的会话表
- **后备**：内存存储（旧版本支持或错误情况）
- **会话 ID**：加密安全的随机字符串
- **Expiration**：从会话创建起 90 天；登录将启动新会话。生产环境启动和数据库还原会清除现有会话。
- **CSRF Protection**：跨站请求伪造保护
- **Automatic Cleanup**：自动移除过期的会话

### 会话 API 端点 {/* #session-api-endpoints */}

- `POST /api/session`: 创建新会话
- `GET /api/session`: 验证现有会话
- `DELETE /api/session`: 销毁会话
- `GET /api/csrf`: 获取 CSRF 令牌

## 索引 {/* #indexes */}

数据库包含多个索引以实现最佳查询性能：

- **主键**: 所有表均具有主键索引
- **外键**: 备份表中的服务器引用，会话和审计日志中的用户引用
- **查询优化**: 针对频繁查询字段的索引
- **日期索引**: 针对基于时间查询的日期字段索引
- **用户索引**: 用于快速用户查找的用户名索引
- **会话索引**: 用于会话管理的过期时间和 user_id 索引
- **审计索引**: 用于审计查询的时间戳、user_id、操作、类别和状态索引
- **API 密钥索引**: 用于身份验证的唯一哈希，以及启用/范围查找

## 关系 {/* #relationships */}

- **服务器 → 备份**: 一对多关系
- **用户 → 会话**: 一对多关系（会话可以在没有用户的情况下存在）
- **用户 → 审计日志**: 一对多关系（审计条目可以在没有用户的情况下存在）
- **用户 → API 密钥**: 通过 `created_by` 的一对多关系（用户删除后密钥依然保留）
- **备份 → 消息**: 嵌入式 JSON 数组
- **配置**: 键值存储

## 数据类型 {/* #data-types */}

- **TEXT**: 字符串数据，JSON 数组
- **INTEGER**: 数值数据，文件计数，大小
- **REAL**: 浮点数，持续时间
- **DATETIME**: 时间戳数据
- **BOOLEAN**: 真/假值

## 备份状态值 {/* #backup-status-values */}

- **成功**: 备份已成功完成
- **警告**: 备份完成但带有警告
- **错误**: 备份完成但带有错误
- **Fatal**: 备份发生 Fatal 错误

## 常见查询 {/* #common-queries */}

### 获取服务器的最新备份 {/* #get-latest-backup-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC 
LIMIT 1;
```

### 获取服务器的 所有备份 {/* #get-all-backups-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC;
```

### 获取服务器摘要 {/* #get-server-summary */}

```sql
SELECT 
  s.name,
  s.alias,
  COUNT(b.id) as backup_count,
  MAX(b.date) as last_backup,
  b.status as last_status
FROM servers s
LEFT JOIN backups b ON s.id = b.server_id
GROUP BY s.id;
```

### 获取总体摘要 {/* #get-overall-summary */}

```sql
SELECT 
  COUNT(DISTINCT s.id) as total_servers,
  COUNT(b.id) as total_backups_runs,
  COUNT(DISTINCT s.id || ':' || b.backup_name) as total_backups,
  COALESCE(SUM(b.uploaded_size), 0) as total_uploaded_size,
  (
    SELECT COALESCE(SUM(b2.known_file_size), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_storage_used,
  (
    SELECT COALESCE(SUM(b2.size_of_examined_files), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_backuped_size
FROM servers s
LEFT JOIN backups b ON b.server_id = s.id;
```

### 数据库清理 {/* #database-cleanup */}

```sql
-- Delete old backups (older than 30 days)
DELETE FROM backups 
WHERE date < datetime('now', '-30 days');

-- Delete servers with no backups
DELETE FROM servers 
WHERE id NOT IN (SELECT DISTINCT server_id FROM backups);
```

## JSON 到数据库的映射 {/* #json-to-database-mapping */}

### API 请求正文到数据库列的映射 {/* #api-request-body-to-database-columns-mapping */}

当 duplicati 通过 HTTP POST 发送备份数据时，JSON 结构会映射到数据库列：

```json
{
  "Data": {
    "ExaminedFiles": 15399,           // → examined_files
    "OpenedFiles": 1861,              // → opened_files
    "AddedFiles": 1861,               // → added_files
    "SizeOfExaminedFiles": 11086692615, // → size_of_examined_files
    "SizeOfOpenedFiles": 13450481,    // → size_of_opened_files
    "SizeOfAddedFiles": 13450481,     // → size_of_added_files
    "SizeOfModifiedFiles": 0,         // → size_of_modified_files
    "ParsedResult": "Success",        // → status
    "BeginTime": "2025-04-21T23:45:46.9712217Z", // → begin_time and date
    "Duration": "00:00:51.3856057",   // → duration_seconds (calculated)
    "WarningsActualLength": 0,        // → warnings_actual_length
    "ErrorsActualLength": 0           // → errors_actual_length
  },
  "Extra": {
    "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", // → server_id
    "machine-name": "WSJ-SER5",       // → server name
    "backup-name": "WSJ-SER5 Local files", // → backup_name
    "backup-id": "DB-2"               // → backup_id
  }
}
```

**注意**：backups 表中的 `size` 字段存储 `SizeOfExaminedFiles`，而 `uploaded_size` 存储备份操作中实际上传/传输的大小。
