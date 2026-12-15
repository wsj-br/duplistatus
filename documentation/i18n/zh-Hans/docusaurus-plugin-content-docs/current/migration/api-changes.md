# 向后不兼容的 API 变更 {/* #backward-incompatible-api-changes */}

本文档概述了不同版本的 duplistatus 中外部 API 端点的破坏性变更。外部 API 端点是指专为其他应用程序和集成（例如 Homepage 集成）设计的端点。

## 概览 {/* #overview */}

本文档涵盖了影响集成、脚本和使用这些端点的应用程序的外部 API 端点破坏性变更。对于 Web 界面使用的内部 API 端点，变更会自动处理，无需手动更新。

:::note
在可能的情况下，外部 API 端点会保持向后兼容。仅在为了保持一致性、安全性或功能改进而有必要时，才会引入破坏性变更。
:::

## 版本特定变更 {/* #version-specific-changes */}

### 1.3.0 版本 {/* #version-130 */}

**外部 API 端点无破坏性变更**

### 1.2.1 版本 {/* #version-121 */}

**外部 API 端点无破坏性变更**

### 1.1.x 版本 {/* #version-11x */}

**外部 API 端点无破坏性变更**

### 1.0.x 版本 {/* #version-10x */}

**外部 API 端点无破坏性变更**

### 0.9.x 版本 {/* #version-09x */}

**外部 API 端点无破坏性变更**

0.9.x 版本引入了身份验证，并要求全部用户登录。从 0.8.x 版本升级时：

1. **需要身份验证**：全部页面和内部 API 端点现在都需要身份验证
2. **默认管理员账户**：系统会自动创建一个默认管理员账户：
   - 用户名：`admin`
   - 密码：`Duplistatus09`（首次登录时必须更改）
3. **会话失效**：全部现有会话均会失效
4. **外部 API 访问**：外部 API 端点（`/api/summary`、`/api/lastbackup`、`/api/lastbackups`、`/api/upload`）保持无需身份验证，以兼容集成和 duplicati

### 0.8.x 版本 {/* #version-08x */}

**外部 API 端点无破坏性变更**

0.8.x 版本未对外部 API 端点引入任何破坏性变更。以下端点保持不变：

- `/api/summary` - 响应结构未更改
- `/api/lastbackup/{serverId}` - 响应结构未更改
- `/api/lastbackups/{serverId}` - 响应结构未更改
- `/api/upload` - 请求/响应格式未更改

#### 安全增强 {/* #security-enhancements */}

虽然外部 API 端点没有重大更改，但 0.8.x 版本包含以下安全增强功能：

- **CSRF 保护**：对于更改状态的 API 请求强制执行 CSRF 令牌验证，但外部 API 保持兼容
- **密码安全**：出于安全原因，密码端点仅限于用户界面使用

:::note
这些安全增强功能不会影响用于读取备份数据的外部 API 端点。如果您有使用内部端点的自定义脚本，则可能需要处理 CSRF 令牌。
:::

### 0.7.x 版本 {/* #version-07x */}

0.7.x 版本对外部 API 端点引入了几项重大更改，需要更新外部集成。

#### 重大更改 {/* #breaking-changes */}

##### 字段重命名 {/* #field-renaming */}

- `totalMachines` → `totalServers`，位于 `/api/summary` 端点
- `machine` → `server`，位于 API 响应对象中
- `backup_types_count` → `backup_jobs_count`，位于 `/api/lastbackups/{serverId}` 端点

##### 端点路径更改 {/* #endpoint-path-changes */}

- 全部 API 端点之前使用 `/api/machines/...`，现在使用 `/api/servers/...`
- 参数名称从 `machine_id` 更改为 `server_id`（URL 编码仍同时支持两者）

#### 响应结构更改 {/* #response-structure-changes */}

为了保持一致性，已更新多个端点的响应结构：

##### `/api/summary` {/* #apisummary */}

**之前（0.6.x 及更早版本）：**

```json
{
  "totalMachines": 3,
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

**之后（0.7.x+）：**

```json
{
  "totalServers": 3,  // Changed from "totalMachines"
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

##### `/api/lastbackup/{serverId}` {/* #apilastbackupserverid */}

**之前（0.6.x 及更早版本）：**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

**之后（0.7.x+）：**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

##### `/api/lastbackups/{serverId}` {/* #apilastbackupsserverid */}

**之前（0.6.x 及更早版本）：**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_types_count": 2,  // Changed to "backup_jobs_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

**之后（0.7.x+）：**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_jobs_count": 2,  // Changed from "backup_types_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

## 迁移步骤 {/* #migration-steps */}

如果您要从 0.7.x 之前的版本进行升级，请遵循以下步骤：

1. **更新字段引用**：将所有对旧字段名称的引用替换为新名称
   - `totalMachines` → `totalServers`
   - `backup_types_count` → `backup_jobs_count`

2. **更新对象键**：在响应解析中将 `machine` 更改为 `server`
   - 更新任何访问 `response.machine` 的代码，使其指向 `response.server`

3. **更新端点路径**：将任何使用 `/api/machines/...` 的端点更改为 `/api/servers/...`
   - 注意：参数仍然可以接受旧标识符；路径应进行更新

4. **测试集成**：验证您的集成是否适用于新的 API 结构
   - 测试全部您的应用程序使用的端点
   - 验证响应解析是否正确处理了新字段名称

5. **更新文档**：更新任何引用旧 API 的内部文档
   - 更新 API 示例和字段名称引用

## 兼容性 {/* #compatibility */}

### 向后兼容性 {/* #backward-compatibility */}

- **版本 1.2.1**：与 1.1.x API 结构完全向后兼容
- **版本 1.1.x**：与 1.0.x API 结构完全向后兼容
- **版本 1.0.x**：与 0.9.x API 结构完全向后兼容
- **版本 0.9.x**：与 0.8.x API 结构完全向后兼容
- **版本 0.8.x**：与 0.7.x API 结构完全向后兼容
- **版本 0.7.x**：与 0.7.x 之前的版本不向后兼容
  - 旧字段名称将无法使用
  - 旧端点路径将无法使用

### 未来支持 {/* #future-support */}

- 不支持 0.7.x 之前版本的旧字段名称
- 不支持 0.7.x 之前版本的旧端点路径
- 除非必须进行破坏性更改，否则未来版本将保持当前的 API 结构

## 外部 API 端点摘要 {/* #summary-of-external-api-endpoints */}

以下外部 API 端点为保持向后兼容性而维护，且无需身份验证：

| 端点 | 方法 | 描述 | 破坏性更改 |
|----------|--------|-------------|------------------|
| `/api/summary` | GET | 备份操作的总体摘要 | 0.7.x: `totalMachines` → `totalServers` |
| `/api/lastbackup/{serverId}` | GET | 服务器的最新备份 | 0.7.x: `machine` → `server` |
| `/api/lastbackups/{serverId}` | GET | 获取全部备份作业的最新备份 | 0.7.x: `machine` → `server`, `backup_types_count` → `backup_jobs_count` |
| `/api/upload` | POST | 从 duplicati 上传备份数据 | 无重大变更 |

## 需要帮助？ {/* #need-help */}

如果您在更新集成时需要协助：

- **API 参考**：查看 [API 参考](../api-reference/overview.md) 以获取当前端点文档
- **外部 API**：参阅 [外部 API](../api-reference/external-apis.md) 以获取详细的端点文档
- **迁移指南**：查看 [迁移指南](version_upgrade.md) 以获取常规迁移信息
- **发行说明**：查看特定版本的 [发行说明](../release-notes/0.8.x.md) 以获取更多背景信息
- **支持**：在 [GitHub](https://github.com/wsj-br/duplistatus/issues) 上提交问题以获取支持
