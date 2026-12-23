# 开发参考 {/* #development-reference */}

## 代码组织 {/* #code-organisation */}

- **组件**：`src/components/` 包含子目录：
  - `ui/` - shadcn/ui 组件和可复用 UI 元素
  - `dashboard/` - 仪表板专用组件
  - `settings/` - 设置页面组件
  - `server-details/` - 服务器详情页面组件
- **API 路由**：`src/app/api/` 采用 RESTful 端点结构（参见 [API 参考](../api-reference/overview)）
- **数据库**：使用 better-sqlite3 的 SQLite，工具位于 `src/lib/db-utils.ts`，迁移文件位于 `src/lib/db-migrations.ts`
- **类型**：TypeScript 接口位于 `src/lib/types.ts`
- **配置**：默认配置位于 `src/lib/default-config.ts`
- **Cron 服务**：`src/cron-service/`（开发环境运行在 8667 端口，生产环境运行在 9667 端口）
- **脚本**：工具脚本位于 `scripts/` 目录
- **安全性**：CSRF 保护位于 `src/lib/csrf-middleware.ts`，受保护的端点请使用 `withCSRF` 中间件

## 测试与调试 {/* #testing--debugging */}

- 测试数据生成：`pnpm generate-test-data --servers=N`
- 通知测试：`/api/notifications/test` 端点
- Cron 健康检查：`curl http://localhost:8667/health` 或 `curl http://localhost:8666/api/cron/health`
- 备份逾期测试：**设置 → 备份监控**（**测试逾期备份**），或使用带有身份验证的 `POST /api/notifications/check-overdue`
- 开发模式：详细日志记录和 JSON 文件存储
- 数据库维护：使用维护菜单进行清理操作
- 预检查：`scripts/pre-checks.sh` 用于排查启动问题

## 开发参考资料 {/* #development-references */}

- API 端点：参见 [API 参考](../api-reference/overview)
- 数据库架构：参见 [数据库架构](database)
- 数据库操作请遵循 `src/lib/db-utils.ts` 中的模式

## 框架与库 {/* #frameworks--libraries */}

:::info
有关确切版本，请参阅 [`package.json`](https://github.com/wsj-br/duplistatus/blob/master/package.json)（`dependencies`、`devDependencies`、`engines` 和 `packageManager`）。以下列表特意省略了版本号，以确保在依赖项升级后依然准确。
:::

### 运行时与包管理 {/* #runtime--package-management */}
- Node.js（参见 `engines.node`）
- pnpm（通过 `preinstall` 脚本强制执行；参见 `engines.pnpm` / `packageManager`）

### 核心框架与库 {/* #core-frameworks--libraries */}
- Next.js (App Router)
- React 和 React-DOM
- Radix UI（`@radix-ui/react-*` 原语）
- Tailwind CSS v4 + tailwindcss-animate
- better-sqlite3
- Recharts, react-day-picker, react-hook-form, react-datepicker
- lucide-react, clsx, class-variance-authority
- date-fns, uuid
- bcrypt
- express (Cron 服务), node-cron
- nodemailer, qrcode
- `@css-inline/css-inline` (电子邮件 CSS 内联)
- ai-i18n-tools, i18next, react-i18next (UI 和文档翻译流水线)

### 类型检查与 Linting {/* #type-checking--linting */}
- TypeScript（严格模式）
- TSX（用于运行 TypeScript 脚本）
- ESLint（扁平配置 `eslint.config.mjs` + `eslint-config-next`；通过 `pnpm lint` → `eslint .` 运行）
- webpack

### 构建和部署 {/* #build--deployment */}
- Next.js 独立输出 (`output: 'standalone'`)，容器入口点启动 `server.js`。文件追踪仍会在 Docker 运行时镜像中运行；`outputFileTracingExcludes` 在 `next.config.ts` 中会剔除仅用于构建的包（webpack、SWC 编译器原生库、esbuild、CSS 压缩工具）以及非 Linux `better-sqlite3` 预构建版本和 css-inline 二进制文件。请勿排除 `@swc/helpers`、`sharp`、Linux sqlite 预构建版本或 Linux css-inline 原生库。
- Docker (node:alpine 基础镜像)，支持多架构构建 (AMD64, ARM64)。该镜像仅构建 Next.js 应用（不包含 Docusaurus 站点）；pnpm 版本取自 `packageManager` 中的 `package.json`
- 用于 CI/CD 的 GitHub Actions 工作流
- Inkscape 用于徽标和图片
- Docusaurus 用于文档
- Greenfish Icon Editor 用于图标

### 项目配置 {/* #project-configuration */}
- `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`
- `pnpm-workspace.yaml`, `components.json` (shadcn/ui)

## 系统功能 {/* #system-features */}

- **Cron 服务**: 用于计划任务的独立服务，在 Docker 部署中由 `docker-entrypoint.sh` 启动
- **通知**: NTFY 集成和 SMTP 电子邮件 (nodemailer)，支持可配置模板
- **自动刷新**: 仪表板和详细信息页面的可配置自动刷新
