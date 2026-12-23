# 迁移指南 {/* #migration-guide */}

本指南介绍了如何在不同版本的 duplistatus 之间进行升级。迁移是自动完成的——当你启动新版本时，数据库架构会自动更新。

仅在以下情况下需要手动操作：你自定义了通知模板（0.8.x 版本更改了模板变量），或者有需要更新的外部 API 集成（0.7.x 版本更改了 API 字段名称，0.9.x 版本要求进行身份验证）。

## 概览 {/* #overview */}

duplistatus 在升级时会自动迁移你的数据库架构。系统会：

1. 在进行更改前创建数据库备份
2. 将数据库架构更新至最新版本
3. 保留所有现有数据（服务器、备份、配置）
4. 验证迁移是否成功完成

## 在迁移前备份你的数据库 {/* #backing-up-your-database-before-migration */}

在升级到新版本之前，建议先创建数据库备份。这能确保在迁移过程中出现问题时，你可以恢复数据。

### 如果你运行的是 1.2.1 或更高版本 {/* #if-youre-running-version-121-or-later */}

使用内置的数据库维护功能：

1. 在 Web 界面中导航至 [设置 → 数据库维护](../user-guide/settings/database-maintenance.md)
2. 在 **数据库备份** 部分，选择一种备份格式：
   - **数据库文件 (.db)**：二进制格式 - 备份速度最快，完全保留所有数据库结构
   - **SQL 转储 (.sql)**：文本格式 - 人类可读的 SQL 语句
3. 点击 **下载备份**
4. 备份文件将下载到你的计算机，文件名包含时间戳

有关更多详细信息，请参阅 [数据库维护](../user-guide/settings/database-maintenance.md#database-backup) 文档。

若要在另一个实例上进行完整还原，请同时保留匹配的 `/app/data/.duplistatus.key` 文件。数据库导出不包含该文件。请保持密钥私密并保留其 `0400` 权限。如果没有该密钥，您将需要重新输入加密设置，例如 SMTP 和 duplicati 服务器密码。

### 如果你运行的是 1.2.1 之前的版本 {/* #if-youre-running-a-version-before-121 */}

#### 备份 {/* #backup */}

在继续操作之前，你必须手动备份数据库。数据库文件位于容器内的 `/app/data/backups.db`。

##### Linux 用户 {/* #for-linux-users */}
如果你使用的是 Linux，无需担心启动辅助容器。你可以使用原生的 `cp` 命令直接将数据库从运行中的容器提取到你的主机。

###### 使用 Docker 或 Podman： {/* #using-docker-or-podman */}

```bash
# Replace 'duplistatus' with your actual container name if different
docker cp duplistatus:/app/data/backups.db ./duplistatus-backup-$(date +%Y%m%d).db
```

（如果使用 Podman，只需将上述命令中的 `docker` 替换为 `podman`。）

##### Windows 用户 {/* #for-windows-users */}
如果你在 Windows 上运行 Docker Desktop，有两种简单的方法可以处理此问题，而无需使用命令行：

###### 选项 A：使用 Docker Desktop（最简单） {/* #option-a-use-docker-desktop-easiest */}
1. 打开 Docker Desktop 仪表板。
2. 转到“容器”选项卡并点击你的 duplistatus 容器。
3. 点击“文件”选项卡。
4. 导航至 `/app/data/`。
5. 右键点击 `backups.db` 并选择 **另存为...**，将其下载到你的 Windows 文件夹中。

###### 选项 B：使用 PowerShell {/* #option-b-use-powershell */}
如果您更喜欢使用终端，可以使用 PowerShell 将文件复制到您的桌面：

```powershell
docker cp duplistatus:/app/data/backups.db $HOME\Desktop\duplistatus-backup.db
```

##### 如果您使用绑定挂载 {/* #if-you-use-bind-mounts */}
如果您最初使用绑定挂载设置了容器（例如，您将本地文件夹（如 `/opt/duplistatus`）映射到了容器），则完全不需要使用 Docker 命令。只需使用您的文件管理器复制文件即可：
- Linux：`cp /path/to/your/folder/backups.db ~/backups.db`
- Windows：只需在 **文件资源管理器** 中，从您在设置期间指定的文件夹中复制文件。

#### 恢复您的数据 {/* #restoring-your-data */}
如果您需要从之前的备份中恢复数据库，请根据您的操作系统按照以下步骤操作。

:::info[重要] 
在恢复数据库之前请停止容器，以防止文件损坏。
:::

##### Linux 用户 {/* #for-linux-users-1 */}
恢复的最简单方法是将备份文件“推送”回容器的内部存储路径。

###### 使用 Docker 或 Podman： {/* #using-docker-or-podman-1 */}

```bash
# stop the container
docker stop duplistatus

# Replace 'duplistatus-backup.db' with your actual backup filename
docker cp ./duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### Windows 用户 {/* #for-windows-users-1 */}
如果您正在使用 Docker Desktop，可以通过图形用户界面 (GUI) 或 PowerShell 执行恢复。

###### 选项 A：使用 Docker Desktop (GUI) {/* #option-a-use-docker-desktop-gui */}
1. 确保 duplistatus 容器处于“运行中”状态（Docker Desktop 要求容器处于活动状态才能通过 GUI 上传文件）。
2. 转到容器设置中的“文件”选项卡。
3. 导航至 `/app/data/`。
4. 右键点击现有的 backups.db 并选择“删除”。
5. 点击“导入”按钮（或在文件夹区域右键点击），然后从您的计算机中选择备份文件。

如果导入的文件名中包含时间戳，请将其重命名为 backups.db。

重启容器。

###### 选项 B：使用 PowerShell {/* #option-b-use-powershell-1 */}

```powershell
# Copy the file from your Desktop back into the container
docker cp $HOME\Desktop\duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### 如果您使用绑定挂载 {/* #if-you-use-bind-mounts-1 */}
如果您使用的是映射到容器的本地文件夹，则不需要任何特殊命令。

1. 停止容器。
2. 手动将您的备份文件复制到映射的文件夹中（例如 `/opt/duplistatus` 或 `C:\duplistatus_data`）。
3. 确保文件名完全为 `backups.db`。
4. 启动容器。

:::note
如果您手动恢复数据库，可能会遇到权限错误。

请检查容器日志并在必要时调整权限。有关更多信息，请参阅下方的 [故障排除](#troubleshooting-your-restore--rollback) 部分。
::: 

## 自动迁移过程 {/* #automatic-migration-process */}

当您启动新版本时，迁移会自动运行：

1. **创建备份**：在您的数据目录中创建一个带时间戳的备份
2. **架构更新**：根据需要更新数据库表和字段
3. **数据迁移**：保留并迁移所有现有数据
4. **验证**：记录迁移成功信息

### 监控迁移 {/* #monitoring-migration */}

检查 Docker 日志以监控迁移进度：

```bash
docker logs <container-name>
```

查找如下消息：
- `"Found X pending migrations"`
- `"Running consolidated migration X.0..."`
- `"Migration X.0 completed successfully"`
- `"Database backup created: /path/to/backups-copy-YYYY-MM-DDTHH-MM-SS.db"`
- `"All migrations completed successfully"`

## 版本特定迁移说明 {/* #version-specific-migration-notes */}

### 升级到 1.6.0 版本 (Schema v4.5) {/* #upgrading-to-version-160-schema-v45 */}

- 迁移 4.4 和 4.5 会在启动时自动运行。现有服务器将以未分组状态启动；备份历史、用户访问权限和 API 密钥范围均会保留。无需重新分组或更换密钥。
- 如果您使用 [group-scoped upload keys](../user-guide/settings/api-keys-settings.md)，请先将已注册的服务器移至匹配的组中，然后再将其切换为这些密钥。新服务器会在首次上传时加入密钥所属的组；通过 **收集备份日志** 已经注册的服务器不会因上传操作而移动。
- 生产环境启动会清除现有会话。升级后请重新登录。新的已验证会话在 90 天后过期，除非提前失效。
- 下次登录后，现有的浏览器语言、主题、格式区域设置以及其他显示设置值将一次性导入到已登录的账户中。
- 现有的已存储的逾期检查间隔保持不变。新安装的程序每 10 分钟检查一次逾期备份。
- 未修改的已存储通知模板会自动更新以包含 `{server_group}`。如果您自定义了模板，请自行添加 `{server_group}`，或者在 [设置 → 模板](../user-guide/settings/notification-templates.md) 中将该模板或所有模板重置为默认值。

有关变更内容，请参阅 [release notes](../release-notes.md)。

### 升级到版本 0.9.x 或更高版本（架构 v4.0） {/* #upgrading-to-version-09x-or-later-schema-v40 */}

:::warning
**现在需要身份验证。** 所有用户在升级后必须登录。
:::

#### 自动变更内容 {/* #what-changes-automatically */}

- 数据库架构从 v3.1 迁移至 v4.0
- 创建新表：`users`、`sessions`、`audit_log`
- 自动创建默认管理员账户
- 所有现有会话失效

#### 您必须执行的操作 {/* #what-you-must-do */}

1. **登录**（使用默认管理员凭据）：
   - 用户名：`admin`
   - 密码：`Duplistatus09`
2. **更改密码**（系统提示时，首次登录必须执行）
3. **创建用户**账户（设置 → 用户）
4. **更新外部 API 集成**以包含身份验证（请参阅 [Backward-incompatible API changes](api-changes.md)）
5. **配置审计日志保留**（如果需要，请前往设置 → 审计日志）

#### 如果您被锁定 {/* #if-youre-locked-out */}

使用管理员恢复工具：

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

有关详细信息，请参阅 [Admin Recovery Guide](../user-guide/admin-recovery.md)。

### 升级至 0.8.x 版本 {/* #upgrading-to-version-08x */}

#### 自动变更内容 {/* #what-changes-automatically-1 */}

- 数据库架构更新至 v3.1
- 生成用于加密的主密钥（存储于 `.duplistatus.key` 中）
- 会话失效（创建了新的受 CSRF 保护的会话）
- 使用新系统加密密码

#### 您必须执行的操作 {/* #what-you-must-do-1 */}

1. **更新通知模板**（如果您曾进行自定义）：
   - 将 `{backup_interval_value}` 和 `{backup_interval_type}` 替换为 `{backup_interval}`
   - 默认模板会自动更新

#### 安全说明 {/* #security-notes */}

- 确保备份 `.duplistatus.key` 文件（权限应为 0400）
- 会话将在 24 小时后过期

### 升级至 0.7.x 版本 {/* #upgrading-to-version-07x */}

#### 自动变更内容 {/* #what-changes-automatically-2 */}

- `machines` 表已重命名为 `servers`
- `machine_id` 字段已重命名为 `server_id`
- 已添加新字段：`alias`、`notes`、`created_at`、`updated_at`

#### 您必须执行的操作 {/* #what-you-must-do-2 */}

1. **更新外部 API 集成**：
   - 在 `/api/summary` 中将 `totalMachines` 更改为 `totalServers`
   - 在 API 响应对象中将 `machine` 更改为 `server`
   - 在 `/api/lastbackups/{serverId}` 中将 `backup_types_count` 更改为 `backup_jobs_count`
   - 将端点路径从 `/api/machines/...` 更新为 `/api/servers/...`
2. **更新通知模板**：
   - 将 `{machine_name}` 替换为 `{server_name}`

有关详细的 API 迁移步骤，请参阅 [Backward-incompatible API changes](api-changes.md)。

## 迁移后检查清单 {/* #post-migration-checklist */}

升级后，请验证：

- [ ] 所有服务器在仪表板中显示正常
- [ ] 备份历史完整且可访问
- [ ] 通知功能正常（测试 NTFY/电子邮件）
- [ ] 外部 API 集成正常（如果适用）
- [ ] 设置可访问且正确
- [ ] 备份监控工作正常
- [ ] 已成功登录 (0.9.x+)
- [ ] 已更改默认管理员密码 (0.9.x+)
- [ ] 已为其他用户创建用户帐户 (0.9.x+)
- [ ] 已使用身份验证更新外部 API 集成 (0.9.x+)

## 故障排除 {/* #troubleshooting */}

### 迁移失败 {/* #migration-fails */}

1. 检查磁盘空间（备份需要空间）
2. 验证数据目录的写入权限
3. 查看容器日志以获取特定错误
4. 如有需要，从备份恢复（请参阅下方的回滚）

### 迁移后数据丢失 {/* #data-missing-after-migration */}

1. 验证是否已创建备份（检查数据目录）
2. 查看容器日志中有关备份创建的消息
3. 检查数据库文件完整性

### 身份验证问题 (0.9.x+) {/* #authentication-issues-09x */}

1. 验证默认管理员帐户是否存在（检查日志）
2. 尝试默认凭据：`admin` / `Duplistatus09`
3. 如果被锁定，请使用管理员恢复工具
4. 验证数据库中是否存在 `users` 表

### API 错误 {/* #api-errors */}

1. 查看 [Backward-incompatible API changes](api-changes.md) 以获取端点更新
2. 使用新字段名称更新外部集成
3. 为 API 请求添加身份验证 (0.9.x+)
4. 迁移后测试 API 端点

### 主密钥问题 (0.8.x+) {/* #master-key-issues-08x */}

1. 确保 `.duplistatus.key` 文件可访问
2. 验证文件权限是否为 0400
3. 检查容器日志中是否有密钥生成错误

### Podman DNS 配置 {/* #podman-dns-configuration */}

如果您正在使用 Podman 并在升级后遇到网络连接问题，则可能需要为容器配置 DNS 设置。有关详细信息，请参阅安装指南中的 [DNS 配置部分](../installation/installation.md#configuring-dns-for-podman-containers)。

## 回滚流程 {/* #rollback-procedure */}

如果您需要回滚到以前的版本：

1. **停止容器**：`docker stop <container-name>`（或 `podman stop <container-name>`）
2. **查找备份**：
   - 如果您使用 Web 界面（1.2.1 及以上版本）创建了备份，请使用该下载的备份文件
   - 如果您创建了手动卷备份，请先将其解压
   - 自动迁移备份位于数据目录中（带有时间戳的 `.db` 文件）
3. **恢复数据库**：
   - **对于 Web 界面备份（1.2.1 及以上版本）**：使用 **设置 → 数据库维护** 中的恢复功能（请参阅 [数据库维护](../user-guide/settings/database-maintenance.md#database-restore)）
   - **对于手动备份**：将数据目录/卷中的 `backups.db` 替换为备份文件
4. **使用之前的镜像版本**：拉取并运行之前的容器镜像
5. **启动容器**：使用以前的版本启动

:::warning
如果较新的架构与旧版本不兼容，回滚可能会导致数据丢失。在尝试回滚之前，请务必确保您拥有最新的备份。
:::

### 还原/回滚故障排除 {/* #troubleshooting-your-restore--rollback */}

如果应用程序在还原或回滚后无法启动或数据未显示，请检查以下常见问题：

#### 1. 数据库文件权限（Linux/Podman） {/* #1-database-file-permissions-linuxpodman */}

如果您以 `root` 用户身份还原了该文件，容器内的应用程序可能没有读取或写入该文件的权限。

* **症状：** 日志显示“Permission Denied”（权限被拒绝）或“Read-only database”（只读数据库）。
* **解决方法：** 重置容器内文件的权限，以确保其可访问。

```bash
# Set ownership (usually UID 1000 or the app user)
docker exec -u 0 duplistatus chown 1000:1000 /app/data/backups.db
# Set read/write permissions
docker exec -u 0 duplistatus chmod 664 /app/data/backups.db
```

#### 2. 文件名不正确 {/* #2-incorrect-filename */}

应用程序专门查找名为 `backups.db` 的文件。

* **症状：** 应用程序启动了，但看起来是“空的”（就像全新安装一样）。
* **解决方法：** 检查 `/app/data/` 目录。如果您的文件名为 `duplistatus-backup-2024.db` 或具有 `.sqlite` 扩展名，应用程序将忽略它。使用 `mv` 命令或 Docker Desktop GUI 将其重命名为 `backups.db`。

#### 3. 容器未重启 {/* #3-container-not-restarted */}

在某些系统上，在容器运行时使用 `docker cp` 可能不会立即“刷新”应用程序与数据库的连接。

* **解决方法：** 还原后务必执行完全重启：

```bash
docker restart duplistatus
```

#### 4. 数据库版本不匹配 {/* #4-database-version-mismatch */}

如果您将来自较新版本 duplistatus 的备份还原到较旧版本的应用程序中，数据库架构可能不兼容。

* **解决方法：** 请务必确保您运行的 duplistatus 镜像版本与创建备份时的版本相同（或更新）。使用以下命令检查您的版本：

```bash
docker inspect duplistatus --format '{{.Config.Image}}'
```

## 数据库架构版本 {/* #database-schema-versions */}

| 应用程序版本 | 架构版本 | 关键变更 |
|----------------------------|----------------|----------------------------------------------------|
| 0.6.x 和更早版本 | v1.0 | 初始架构 |
| 0.7.x | v2.0, v3.0 | 添加了配置，将 machines 重命名为 servers |
| 0.8.x | v3.1 | 增强了备份字段，支持加密 |
| 0.9.x–1.4.x                | v4.0           | 用户访问控制、身份验证、审计日志 |
| 1.5.x                      | v4.1–v4.3      | API 密钥、每日摘要和按用户分配的服务器访问权限 |
| 1.6.0                      | v4.4, v4.5     | 服务器组、组每日摘要和备份邮件收件人，以及组范围的 API 密钥 |

## 获取帮助 {/* #getting-help */}

- **文档**: [User Guide](../user-guide/overview.md)
- **API 参考**: [API Documentation](../api-reference/overview.md)
- **API 变更**: [Backward-incompatible API changes](api-changes.md)
- **发行说明**: 查看 [release notes](../release-notes.md) 以获取详细变更
- **社区**：[GitHub 讨论](https://github.com/wsj-br/duplistatus/discussions)
- **问题**：[GitHub 问题](https://github.com/wsj-br/duplistatus/issues)
