# Cron 服务 {/* #cron-service */}

该应用程序包含一个用于处理计划任务的独立 cron 服务：

## 在开发模式下启动 cron 服务 {/* #start-cron-service-in-development-mode */}

`pnpm dev` 已经与 Next.js 一起启动了 cron 服务。若要单独运行 cron（例如在第二个终端中）：

```bash
pnpm cron:dev
```

## 在生产模式下启动 cron 服务 {/* #start-cron-service-in-production-mode */}

```bash
pnpm cron:start
```

## 本地启动 cron 服务（用于测试） {/* #start-cron-service-locally-for-testing */}

```bash
pnpm cron:start-local
```

cron 服务运行在独立的端口上（开发环境下为 8667，生产环境下为 9667），并处理诸如逾期备份通知之类的计划任务。该端口可以使用 `CRON_PORT` 环境变量进行配置。

cron 服务包括：
- **健康检查端点**：`/health` - 返回服务状态和活动任务
- **手动触发任务**：`POST /trigger/:taskName` - 手动执行计划任务。`daily-summary-dispatch` 任务在此路由上会被拒绝；请改用 设置 → 每日摘要 **立即发送摘要**
- **任务管理**：`POST /start/:taskName` 和 `POST /stop/:taskName` - 控制单个任务
- **配置重新加载**: `POST /reload-config` - 从数据库重新加载配置
- **自动重启**: 如果服务崩溃，它会自动重启（在 Docker 部署中由 `docker-entrypoint.sh` 管理）
- **监视模式**: 开发模式包含文件监视功能，以便在代码更改时自动重启
- **逾期备份监控**: 逾期备份的自动检查和通知（默认每 10 分钟运行一次）
- **每日摘要发送**: 在存储的每日摘要 UTC 时间（`minute hour * * *`）每天发送一次当前状态快照。新安装的默认时间为 01:00 UTC。更改发送时间会重新加载此计划。同一运行会发送每个已启用的组摘要，包括在每日摘要为关闭时。当每日摘要开启时会发送完整摘要，且不会重新检查时钟。
- **审计日志清理**: 自动清理旧的审计日志条目（每天 UTC 时间凌晨 2 点运行）
- **数据库压缩**: 每周日 UTC 时间 04:00。删除服务器已不存在的备份行、没有剩余备份的服务器行、残留的 `backup_settings` 和 `overdue_notifications` 键、残留的 `user.<userId>` 首选项行，修剪旧的每日摘要交付行，并运行 SQLite `VACUUM`
- **duplicati 版本刷新**: 从 GitHub Releases 更新缓存的最新 duplicati 通道版本。默认时间为每天 UTC 时间凌晨 3 点；管理员可以在 [设置 → duplicati 版本](../user-guide/settings/duplicati-versions.md) 中更改间隔和开始时间。
- **灵活调度**：针对不同任务可配置 cron 表达式
- **数据库集成**：与主应用程序共享同一个 SQLite 数据库
- **RESTful API**：用于服务管理和监控的完整 API
- **本地绑定**：默认监听 `127.0.0.1`（`CRON_BIND_HOST`）。非回环绑定需要 `CRON_SERVICE_SECRET`
