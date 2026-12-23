# 工作区管理脚本和命令 {/* #workspace-admin-scripts--commands */}

## 清理数据库 {/* #clean-database */}

```bash
./scripts/clean-db.sh
```

通过删除全部数据来清理数据库，同时保留数据库架构和结构。

>[!CAUTION]
> 请谨慎使用，因为这将删除所有现有数据。

## 清理构建产物和依赖项 {/* #clean-build-artefacts-and-dependencies */}

```bash
scripts/clean-workspace.sh
```

删除所有构建产物、node_modules 目录以及其他生成的文件，以确保处于干净的状态。当您需要执行全新安装或解决依赖项问题时，这非常有用。该命令将删除：
- `node_modules/` 目录
- `.next/` 构建目录
- `dist/` 目录
- `out/` 目录
- `.turbo/` 目录
- `pnpm-lock.yaml`
- `data/*.json` (开发 JSON 备份文件)
- `public/documentation`
- `documentation/.docusaurus`, `.cache`, `.cache-*`, `build`, `node_modules`, `pnpm-lock.yaml`
- `.genkit/` 目录
- `*.tsbuildinfo` 文件
- pnpm 存储缓存 (通过 `pnpm store prune`)
- Docker 构建缓存和系统清理 (镜像、网络、卷)

## 清理 Docker Compose 和 Docker 环境 {/* #clean-docker-compose-and-docker-environment */}

```bash
scripts/clean-docker.sh
```

执行完整的 Docker 清理，这对于以下情况非常有用：
- 释放磁盘空间
- 删除旧的/未使用的 Docker 产物
- 在开发或测试会话后进行清理
- 维护一个干净的 Docker 环境

## 将软件包更新到最新版本 {/* #update-the-packages-to-the-latest-version */}

您可以手动使用以下命令更新软件包：

```bash
ncu --upgrade
pnpm update
```

或者使用自动化脚本（推荐 `source`，以便 **nvm** 应用于您当前的 shell；对于 **CI** 或非交互式运行，请使用 `CI=1` 或 `UPGRADE_ALLOW_EXEC=1`）：

```bash
source ./scripts/upgrade-dependencies.sh
```

`upgrade-dependencies.sh` 脚本可自动完成整个依赖项升级过程。它与项目无关：软件包管理器、工作区软件包以及每个软件包的验证命令都会被自动检测（因此根目录和 `documentation/` 软件包都会被升级，且没有硬编码路径）。它：
- 通过 `upgrade-tools.sh` 引入工具设置 (nvm / Node LTS, 全局 `pnpm`, `npm-check-updates`, `doctoc`)
- 为每个软件包执行 **build-safe** 升级：`npm-check-updates` 解析最新版本，然后从工作区根目录运行安装和 `typecheck`/`lint`。验证失败的升级会通过编辑 `package.json` 进行二分查找（而不是 `pnpm add`，pnpm 会拒绝在工作区根目录使用该文件）。当 `eslint-plugin-react` / `typescript-eslint` 尚不允许使用最新主版本时，嵌入式对等网关会锁定 `eslint` 和 `typescript`。
- 更新工作区 pnpm 锁定文件并安装依赖项
- 更新 browserslist 数据库
- 检查漏洞 (`pnpm audit`) 并应用非破坏性修复 (`pnpm audit --fix`)
- 当存在该脚本时运行 `pnpm check:domutils-compat`，并打印是否可以移除临时 `packages/domutils-compat` 包装器
- **优先考虑安全性**：如果某个易受攻击的直接依赖项只能通过破坏构建的升级来修复，则会强制应用安全版本并报告构建错误，以便更新代码以实现兼容性
- 打印摘要（已升级与跳过的破坏构建包、已修复/剩余的漏洞，以及用于手动回滚的清单快照路径）
- 复制 `package.json` 和带有 `/usr/bin/cp` 的锁文件，以便源交互式 `cp` 别名（例如 `cp -i`）不会提示覆盖这些文件

此脚本提供了一个完整的工作流程，用于保持依赖项的最新和安全。

## 检查未使用的软件包 {/* #check-for-unused-packages */}

```bash
pnpm depcheck
```

## 更新版本信息 {/* #update-version-information */}

```bash
./scripts/update-version.sh
```

此脚本会自动更新多个文件中的版本信息以保持同步。它：
- 从 `package.json` 中提取版本
- 使用 `VERSION` 变量更新 `.env` 文件（如果不存在则创建）
- 使用 `VERSION` 变量更新 `Dockerfile`（如果存在）
- 更新 `documentation/package.json` 版本字段（如果存在）
- 仅在版本发生更改时更新
- 提供每次操作的反馈

## 发布 GitHub 发行版 {/* #publish-a-github-release */}

```bash
pnpm release:github:dry
pnpm release:github
```

`pnpm release:github:dry` 会重写 `README.md` 和被 git 忽略的 `RELEASE_NOTES_github_<version>.md`，如果跟踪的文件发生更改则会停止，以便您可以先提交它们。`pnpm release:github` 仅刷新该说明文件，在 HEAD 处标记 `v<package.json version>`，发布 GitHub 发行版，并部署 Docusaurus 站点。请参阅 [发布管理](./release-management.md)。

## 预检查脚本 {/* #pre-checks-script */}

```bash
./scripts/pre-checks.sh
```

此脚本在启动开发服务器、构建或启动生产服务器之前运行预检查。它：
- 确保 `.duplistatus.key` 文件存在（通过 `ensure-key-file.sh`）
- 更新版本信息（通过 `update-version.sh`）

此脚本由 `pnpm dev`、`pnpm build` 和 `pnpm start-local` 自动调用。

## 确保密钥文件存在 {/* #ensure-key-file-exists */}

```bash
./scripts/ensure-key-file.sh
```

此脚本确保 `.duplistatus.key` 文件存在于 `data` 目录中。它：
- 如果 `data` 目录不存在则创建它
- 如果缺失，则生成一个新的 32 字节随机密钥文件
- 将文件权限设置为 0400（所有者只读）
- 如果权限不正确则进行修复

该密钥文件用于应用程序中的加密操作。

## 管理员账户恢复 {/* #admin-account-recovery */}

```bash
./admin-recovery <username> <new-password>
```

此脚本允许在被锁定或忘记密码时恢复管理员账户。它：
- 重置指定用户的密码
- 如果账户被锁定则解锁
- 重置失败登录尝试计数器
- 清除“必须更改密码”标志
- 验证密码是否符合安全要求
- 将操作记录到审计日志

**示例：**

```bash
./admin-recovery admin NewPassword123
```

>[!CAUTION]
> 此脚本直接修改数据库。仅在账户恢复需要时使用。

## 复制图像 {/* #copy-images */}

```bash
./scripts/copy-images.sh
```

将图像文件从 `documentation/static/img` 复制到应用程序中的相应位置：
- 将 `favicon.ico` 复制到 `src/app/`
- 将 `duplistatus_logo.png` 复制到 `public/images/`
- 将 `duplistatus_banner.png` 复制到 `public/images/`

有助于保持应用程序图像与文档图像同步。

## 切换本地或 npm ai-i18n-tools {/* #switch-local-or-npm-ai-i18n-tools */}

```bash
./scripts/link-ai-i18n-tools.sh --local
./scripts/link-ai-i18n-tools.sh --remote
pnpm i18n:tools --local
pnpm i18n:tools --remote
```

将此仓库指向同级的 [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) 检出或回退到已发布的 npm 包，然后打印解析出的版本。`--local` 会写入 `link:../ai-i18n-tools`（使用 `--path` 或 `AI_I18N_TOOLS_PATH` 覆盖路径），以便 `pnpm i18n:*` 和 `ai-i18n-tools/runtime` 均使用该树。Next.js 开发服务器在链接存在时会跟随该检出；切换后请重启 `pnpm dev`。`--remote` 会将最新的 npm 版本安装为 `^x.y.z`。请勿提交 `link:` 说明符。

## 比较开发环境与 Docker 之间的版本 {/* #compare-versions-between-development-and-docker */}

```bash
./scripts/compare-versions.sh
```

此脚本用于比较您的开发环境与正在运行的 Docker 容器之间的版本。它：
- 仅按主版本号比较 SQLite 版本（例如，3.45.1 和 3.51.1 被视为兼容，显示为“✅ (major)”）
- 精确比较 Node、npm 和 duplistatus 版本（必须完全一致）
- 显示一个格式化的表格，展示全部版本比较结果
- 提供带有颜色编码结果的摘要（✅ 表示匹配，❌ 表示不匹配）
- 如果所有版本均匹配，则以代码 0 退出；如果存在不匹配，则以代码 1 退出

**要求：**
- 必须运行名为 `duplistatus` 的 Docker 容器
- 脚本从 Docker 容器日志中读取版本信息

**输出示例：**

```
┌─────────────────────────┬──────────────────────────────┬──────────────────────────────┬──────────────┐
│ Component               │ Development                  │ Docker                       │   Match      │
├─────────────────────────┼──────────────────────────────┼──────────────────────────────┼──────────────┤
│ SQLite                  │ 3.45.1                       │ 3.51.1                       │ ✅ (major)   │
│ Node                    │ 24.12.0                      │ 24.12.0                      │ ✅           │
│ npm                     │ 10.9.2                       │ 10.9.2                       │ ✅           │
│ Duplistatus             │ 1.2.1                        │ 1.2.1                        │ ✅           │
└─────────────────────────┴──────────────────────────────┴──────────────────────────────┴──────────────┘
```

**注意：** SQLite 版本仅按主版本号进行比较，因为同一主版本内的不同补丁版本通常是兼容的。如果 SQLite 版本在主版本级别匹配但在补丁版本上存在差异，脚本将会予以指示。

## 查看数据库 中的配置 {/* #viewing-the-configurations-in-the-database */}

```bash
sqlite3 data/backups.db "SELECT key, value FROM configurations;" | awk -F'|' '
  {print "\n" $1 ": "; 
   if(index($2,"{")>0) {print $2 |"jq -C ."; close("jq -C .")} 
   else {print $2;}}' | less -R
```

```bash
sqlite3 /var/lib/docker/volumes/duplistatus_data/_data/backups.db "SELECT key, value FROM configurations;" | awk -F'|' '
  {print "\n" $1 ": "; 
   if(index($2,"{")>0) {print $2 |"jq -C ."; close("jq -C .")} 
   else {print $2;}}' | less -R
```

## 显示备份设置 {/* #show-backup-settings */}

```bash
./scripts/show-backup-settings.sh [database_path]
```

以格式化表格显示配置表中 `backup_settings` 的内容。这对于调试通知配置非常有用。默认数据库路径：`data/backups.db`。
