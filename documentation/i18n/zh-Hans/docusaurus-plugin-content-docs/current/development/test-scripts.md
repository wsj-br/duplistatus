# 测试脚本 {/* #test-scripts */}

该项目包含多个测试脚本，以辅助开发和测试：

> [!NOTE]
> 用于逾期调试、SMTP 矩阵测试和 cron 端口检查的旧版仓库根目录 `pnpm` 辅助程序已被移除。请使用应用程序 UI（**设置 → 备份监控**）、已认证的 HTTP API 以及针对 cron 服务的 `curl`，具体操作如下文所述。

## 生成测试数据 {/* #generate-test-data */}

```bash
pnpm generate-test-data --servers=N
```

此脚本为多台服务器和备份生成测试备份数据。

`--servers=N` 参数是 **强制性** 的，用于指定要生成的服务器数量（1-30）。

使用选项 `--upload` 将生成的数据发送至 `/api/upload`

```bash
pnpm generate-test-data --servers=N --upload
pnpm generate-test-data --servers=N --upload --api-key=YOUR_UPLOAD_KEY
```

当“设置 → API 密钥”被设置为需要密钥时，`--api-key` 是必需的。脚本会在遇到 HTTP 429 时重试一次，因此大规模的 `--upload` 运行仍可保持在默认速率限制内。

**示例：**

```bash
# Generate data for 5 servers
pnpm generate-test-data --servers=5

# Generate data for 1 server with upload mode
pnpm generate-test-data --upload --servers=1

# Generate data for all 30 servers
pnpm generate-test-data --servers=30
```

该脚本还会创建三个服务器组，并将每台生成的服务器分配给其中一个组：

- **生产**：应用程序服务器，例如 `DB-PROD-01`、`WEB-PROD-01` 和 `API-PROD-01`
- **基础设施**：服务器，例如 `BK-DR-01`、`MON-PROD-01`、`LB-PROD-01` 和 `DNS-PROD-01`
- **办公室**：`MAIL-PROD-01`、`CRM-PROD-01`、`DOC-PROD-01`、`HR-PROD-01` 和 `COMP-PROD-01`
- **未分组**：`DEV-TEST-01` 和 `QA-TEST-01`

仅当至少有一台生成的服务器属于某个组时，才会创建该组。直接数据库模式会先移除现有组。组范围的 API 密钥会被禁用，这与应用程序中的组删除操作相匹配。

脚本会 **按服务器** 分配 duplicati 版本（相同的报告字符串会被写入该服务器的每个备份中）：

- **70–80% 当前版本**：在可用时使用来自 `configurations.duplicati_versions` 的最新缓存稳定版本，否则使用固定的回退版本（`2.1.0.5_stable`）。
- **剩余旧版本**：严格使用上一个稳定版本，以便仪表板徽章显示为过时（黄色）。
- 直接数据库模式会先清除 `configurations`，然后恢复或植入版本缓存，以便当前/过时版本的比较能立即生效。
- 较小的数量并不总能达到 70–80%：`--servers=1` 为 100% 当前版本；`--servers=2` 或 `3` 至少保留一台旧版本服务器；`--servers=6` 为 5 台当前版本（83%）。`--servers=12`（由 `pnpm take-screenshots` 使用）为 **9 台当前版本 / 3 台旧版本**。
- 当 `pnpm take-screenshots` 随后将数据集减少到三台服务器时，它会保留受保护的逾期服务器和 **至少一台旧版本服务器**。

>[!CAUTION]
> 此脚本会删除数据库中的所有先前数据，并将其替换为测试数据。
> 在运行此脚本之前，请备份您的数据库。

## 逾期检查和 cron 连接（开发） {/* #overdue-checks-and-cron-connectivity-development */}

### 运行备份逾期检查 {/* #run-an-overdue-backup-check */}

在应用程序运行时：

- **UI（推荐）：** 打开 **设置 → 备份监控** 并使用 **测试逾期备份**。这将通过已认证的 `POST /api/notifications/check-overdue` 运行与计划任务相同的逻辑。

### Cron 服务运行状况 {/* #cron-service-health */}

```bash
curl http://localhost:8667/health
curl http://localhost:8666/api/cron/health
```

### 模拟特定日期或时间 {/* #simulating-a-specific-date-or-time */}

目前没有用于注入模拟“当前”时间的内置 CLI。有关算法和手动测试思路，请参阅仓库文件 `dev/OVERDUE_DETECTION_ALGORITHM.md` 以及 `src/lib/overdue-backup-checker.ts` 中的实现。

## 验证 CSV 导出 {/* #validate-csv-export */}

```bash
pnpm validate-csv-export
```

此脚本用于验证 CSV 导出功能。它：
- 测试 CSV 导出生成
- 验证数据格式和结构
- 检查导出文件中的数据完整性

有助于确保 CSV 导出在发布前能正常工作。

## 临时阻止 NTFY 服务器（用于测试） {/* #temporarily-block-ntfy-server-for-testing */}

```bash
sudo ./scripts/temporary_ntfy.sh_block.sh
```

此脚本会暂时阻止对 NTFY 服务器 (`ntfy.sh`) 的传出网络访问，以测试通知重试机制。它：
- 解析 NTFY 服务器的 IP 地址
- 添加 iptables 规则以阻止传出流量
- 阻塞 10 秒（可配置）
- 退出时自动移除阻止规则
- 需要 root 权限 (sudo)

>[!CAUTION]
> 此脚本会修改 iptables 规则并需要 root 权限。仅用于测试通知重试机制。

## 数据库迁移测试 {/* #database-migration-testing */}

该项目包含用于测试从旧版本到当前版本数据库迁移的脚本。这些脚本可确保数据库迁移正常工作并保持数据完整性。

### 生成迁移测试数据 {/* #generate-migration-test-data */}

```bash
./scripts/generate-migration-test-data.sh
```

此脚本为应用程序的多个历史版本生成测试数据库。它：

1. **停止并移除**任何现有的 Docker 容器
2. **对于每个版本** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21)：
   - 移除现有的数据库文件
   - 创建版本标签文件
   - 启动具有特定版本的 Docker 容器
   - 等待容器就绪
   - 使用 `pnpm generate-test-data` 生成测试数据
   - 对包含测试数据的 UI 进行截图
   - 停止并移除容器
   - 刷新 WAL 文件并保存数据库架构
   - 将数据库文件复制到 `scripts/migration_test_data/`

**要求：**
- 必须安装并配置 Docker
- 必须安装 Chromium（通过 Playwright）
- Docker 操作需要 root/sudo 权限
- Docker 卷 `duplistatus_data` 必须存在

**输出：**
- 数据库文件：`scripts/migration_test_data/backups_<VERSION>.db`
- 架构文件：`scripts/migration_test_data/backups_<VERSION>.schema`
- 截图：`scripts/migration_test_data/duplistatus_test_data_<VERSION>.png`

**配置：**
- 服务器数量：通过 `SERVERS` 变量设置（默认：3）
- 数据目录：`/var/lib/docker/volumes/duplistatus_data/_data`
- 端口：9666（Docker 容器端口）

>[!CAUTION]
> 此脚本需要 Docker，并将停止/移除现有容器。它还需要 sudo 权限以进行 Docker 操作和文件系统访问。如果尚未安装，请先运行 `pnpm take-screenshots:install` 来安装 Playwright Chromium 浏览器。

>[!IMPORTANT]
> 此脚本仅应运行一次，因为对于新版本，开发者可以直接将数据库文件和截图复制到 `scripts/migration_test_data/` 目录。在开发过程中，只需运行 `./scripts/test-migrations.sh` 脚本来测试迁移即可。

### 测试数据库迁移 {/* #test-database-migrations */}

```bash
./scripts/test-migrations.sh
```

此脚本用于测试从旧版本到当前版本 (4.0) 的数据库迁移。它执行以下操作：

1. **针对每个版本** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21)：
   - 创建测试数据库的临时副本
   - 使用 `test-migration.ts` 运行迁移流程
   - 验证迁移后的数据库结构
   - 检查所需的表和列
   - 核实数据库版本是否为 4.0
   - 清理临时文件

**要求：**
- 测试数据库必须存在于 `scripts/migration_test_data/`
- 需先运行 `generate-migration-test-data.sh` 生成

**输出：**
- 颜色编码的测试结果（绿色表示通过，红色表示失败）
- 已通过和失败版本的汇总
- 迁移失败的详细错误信息
- 如果所有测试通过，退出代码为 0；如果有任何失败，则为 1

**验证内容：**
- 迁移后数据库版本为 4.0
- 所有必需的表均存在：`servers`, `backups`, `configurations`, `users`, `sessions`, `audit_log`, `db_version`
- 每个表中均存在必需的列
- 数据库结构正确

**输出示例：**

```
==========================================
Database Migration Test Suite
==========================================

Testing migrations from old versions to version 4.0
Test data directory: /path/to/migration_test_data
Temporary directory: /path/to/migration_test_data/.tmp

----------------------------------------
Testing version: v0.4.0
----------------------------------------
  Copying database file to temporary location...
  Running migration test...
✅ Version v0.4.0: Migration test PASSED

==========================================
Test Summary
==========================================

✅ Passed versions (5):
  ✓ v0.4.0
  ✓ v0.5.0
  ✓ v0.6.1
  ✓ 0.7.27
  ✓ 0.8.21

All migration tests passed!
```

**用法：**

```bash
# Run all migration tests
./scripts/test-migrations.sh

# Check exit code
echo $?  # 0 = all passed, 1 = some failed
```

>[!NOTE]
> 此脚本在内部使用 TypeScript 迁移测试脚本 (`test-migration.ts`)。该测试脚本会在迁移后验证数据库结构并确保数据完整性。

## SMTP 和电子邮件（开发） {/* #smtp-and-email-development */}

在 **设置 → 电子邮件** 下配置 SMTP，并使用应用内的电子邮件测试和通知流程。之前的 `pnpm set-smtp-test-config` 和 `pnpm test-smtp-connections` 辅助脚本已从仓库中移除。

## 测试 Docker 入口点脚本 {/* #test-docker-entrypoint-script */}

```bash
pnpm test-entrypoint
```

此脚本为本地开发中的 `docker-entrypoint.sh` 提供了一个测试包装器。它设置了用于测试入口点日志记录功能的环境，并确保日志被写入 `data/logs/`，以便应用程序可以访问它们。

**功能：**

1. **始终构建新版本**：在测试前自动运行 `pnpm build-local` 以创建新构建（无需手动构建）
2. **构建 cron 服务**：确保构建 cron 服务 (`dist/cron-service.cjs`)
3. **设置类似 Docker 的结构**：创建必要的符号链接和目录结构以模拟 Docker 环境
4. **运行入口点脚本**：使用正确的环境变量执行 `docker-entrypoint.sh`
5. **清理**：退出时自动删除临时文件

**用法：**

```bash
# Run the test (builds fresh version automatically)
pnpm test-entrypoint
```

**环境变量：**
- `PORT=8666` - Next.js 服务器的端口（与 `start-local` 匹配）
- `CRON_PORT=8667` - cron 服务的端口
- `VERSION` - 自动设置为 `test-YYYYMMDD-HHMMSS` 格式

**输出：**
- 日志被写入 `data/logs/application.log`（可由应用程序访问）
- 控制台输出显示入口点脚本的执行情况
- 按 Ctrl+C 停止并测试日志刷新

**要求：**
- 脚本必须从仓库根目录运行（pnpm 会自动处理此项）
- 脚本会自动处理所有先决条件（构建、cron 服务等）

**用例：**
- 在 Docker 部署前本地测试入口点脚本更改
- 验证日志轮转和日志记录功能
- 测试正常关闭和信号处理
- 在本地环境中调试入口点脚本行为

## 每日摘要验证 {/* #daily-summary-validation */}

```bash
pnpm validate-daily-summary
```

针对每日摘要调度（包括夏令时）、快照聚合（仅限最新备份作业）、清理残留的通知设置、孤立的备份/服务器行、Markdown 清理、纯文本表格列对齐、交付账本声明以及带有自定义模板的模式 4.1 → 4.2 迁移运行确定性检查。不会发送电子邮件或 NTFY。
