# 翻译维护工作流 {/* #translation-maintenance-workflow */}

有关常规文档命令（构建、部署、截图、README 生成），请参阅 [文档工具](documentation-tools.md)。

## 概览 {/* #overview */}

本文档使用 Docusaurus i18n，并以英语作为默认语言区域。源文档位于 `docs/`；翻译内容编写在 `i18n/{locale}/` 下。支持的语言区域：en-GB（默认）、fr、de、es、pt-BR、hi、zh-Hans。

**AI 翻译** 用于应用 UI、Docusaurus markdown/JSON、SVG 资源以及 **默认通知模板**，由 **repository root** 中的 [**ai-i18n-tools**](https://www.npmjs.com/package/ai-i18n-tools) 处理，并在 `ai-i18n-tools.config.json` 中配置（而非 `documentation/` 内部）。运行翻译命令时请设置 `OPENROUTER_API_KEY`。

若要在同一台机器上尝试未发布的检出版本（默认 `../ai-i18n-tools`），请使用 `pnpm i18n:tools --local` 或 `./scripts/link-ai-i18n-tools.sh --local` 切换依赖项。这会同时链接 CLI (`pnpm i18n:*`) 和 `ai-i18n-tools/runtime` 导入。Next.js 开发服务器会自动跟踪该同级检出；切换后请重启 `pnpm dev`。在源文件更改后，请重新构建 tools 软件包（在该检出中使用 `pnpm build`）。使用 `--remote` 恢复最新的 npm 软件包。请勿提交 `link:` 说明符。

## 当英语文档发生变更时 {/* #when-english-documentation-changes */}

1. **编辑源文件** 在 `documentation/docs/` 中（仅限英语）。落地页文案位于 `documentation/src/landing/landing.html`。
2. **Docusaurus UI 字符串**（主题标签、导航栏等）：如果需要，在 `documentation/` 中运行 `pnpm write-translations`，以便 `i18n/en/*.json` 获取新键值。
3. **标题 ID**：`pnpm write-heading-ids`（来自 `documentation/`）。
4. **翻译** 来自 **repo root**（或使用下方来自 `documentation/` 的快捷方式）：
   - `pnpm i18n:extract` — 从 Next.js 应用中的 `t('…')` 刷新 `src/locales/strings.json`。
   - `pnpm i18n:translate:docs` — 根据配置将 markdown、Docusaurus shell JSON 和落地页 HTML 翻译为 `documentation/i18n/` 和 `documentation/src/landing/i18n/`。
   - `pnpm i18n:translate:svg` — 根据配置翻译 `documentation/static/img` 下的 SVG。
   - `pnpm i18n:translate:json` — 从 `en-GB.json` 翻译 `src/locales/templates/` 中的默认通知模板。
   - 或运行全部：`pnpm i18n:translate`。
5. **构建**：`cd documentation && pnpm build`（所有语言区域）。

在 `documentation/` 内部，相同的流程被连接为 `pnpm translate` → 根目录 `i18n:translate`，外加 `pnpm translate:docs`、`translate:ui`、`translate:svg`、`translate:status`、`i18n:extract`、`i18n:sync`。

## UI 复数形式 {/* #ui-plurals */}

Next.js 应用中的基数复数形式使用 **ai-i18n-tools**，而非手写的 `_one` / `_other` 键值。

编写一个英语源字符串（通常为复数形式），并传递一个带有 `plurals: true` 和数字 `count` 的 **纯对象字面量**：

```tsx
t("{{count}} backups selected", { plurals: true, count: selectedBackups.size })
```

规则：

- 请勿使用 `item(s)` 限制或 `count === 1 ? t('…') : t('…')` 对。
- 独立的 **数字** 计数需要单独的 `t()` 调用 — 一个复数轴无法同时处理两个数字（例如 1 个成功和 2 个失败）。请连接这些片段：

```tsx
`${t("Tested {{count}} connections:", { plurals: true, count: total })} ` +
  `${t("{{count}} successful,", { plurals: true, count: successCount })} ` +
  `${t("{{count}} failed", { plurals: true, count: failureCount })}`
```

- 非数字插值（名称、标签等）可以与 `{{count}}` 位于同一个复数字符串中。
- `pnpm i18n:extract` 标记目录行 `"plural": true`。`pnpm i18n:translate:ui` 填充 CLDR 格式并写入 `src/locales/en-GB.json`（仅限复数键）。
- `src/i18n.ts` 和 `src/lib/i18n-server.ts` 将该文件加载为 `sourcePluralFlatBundle`，以便在运行时解析英语单数/复数形式。

## 默认通知模板 {/* #default-notification-templates */}

设置 → 模板 → **重置** 从 `src/locales/templates/{locale}.json`（硬编码在 `src/lib/default-notification-templates.ts` 中）加载默认值。已存储的模板位于 `notification_templates` 配置键中。加载时，`getNotificationTemplates()` 在 `src/lib/db-utils.ts` 中仅当其文本仍与 `src/lib/previous-defaults.ts` 中的先前默认值匹配时，才会替换已存储的模板。自定义模板将被保留。

当您更改默认模板时，请先记录 **当前** 默认值，然后编辑英语源文件：

1. 将 `src/locales/templates/` 中每个文件的当前成功、警告/错误 和 逾期 **消息** 正文复制到 `previousTemplatesMessages`。在该数组顶部为每个区域设置添加一个对象。使用 `version` 标签 `{package.json version}-{locale}`，例如 `1.6.0-en-GB`，并保持与现有 `1.5.0-*` 条目相同的区域设置顺序：`en-GB`、`de`、`es`、`fr`、`pt-BR`、`hi`、`zh-Hans`。请完整复制字符串，包括末尾的换行符。存储的字段名称为 `sucess`。
2. 将每个区域设置文件中的当前 每日摘要 **消息** 复制到 `previousDailySummaryEmailMessages`。如果默认 每日摘要 **主题** 也发生了更改，请将当前主题复制到 `previousDailySummaryEmailTitles`。
3. 仅编辑 **`src/locales/templates/en-GB.json`**（英语源文件）。
4. 从仓库根目录运行 **`pnpm i18n:translate:json`**（或 **`pnpm i18n:translate`**）。
5. 查看差异 — 诸如 `{backup_name}`、`{server_group}` 和 `{problem_table}` 之类的占位符必须保持不变；`priority` 和 `tags` 会被 `ai-i18n-tools.config.json` 中的 `keyPolicy` 跳过。
6. 运行 **`pnpm i18n:status`** 以查看 JSON 块覆盖范围。

升级匹配使用存储的文本，而非版本标签：

- 成功、警告/错误 和 逾期 仅通过 **消息** 进行比较。匹配项将使用已保存 模板语言 的当前默认值替换整个模板，包括标题。
- 每日摘要 首先通过 **消息** 进行比较。匹配项将替换整个 每日摘要 模板。如果仅存储的主题与先前的默认标题匹配，则仅替换主题。

包含每个区域设置。已存储的德语默认值仅在 `previous-defaults.ts` 中列出该德语正文时才会升级。

有关标志（`--locale`、`--force` 等），请参阅 [ai-i18n-tools JSON 指南](https://wsj-br.github.io/ai-i18n-tools/guide/json.html)。

## 落地页 HTML {/* #landing-page-html */}

文档 Homepage 正文是一个单一的英语 HTML 文件，而非 React 节组件。

1. 编辑 **`documentation/src/landing/landing.html`**（以及用于布局的 `documentation/src/landing/landing.css`）。保留哈希 ID `features`、`dashboard`、`workflow`、`security` 和 `install`。
2. 从仓库根目录运行 **`pnpm i18n:translate:docs`**（或从 `documentation/` 运行 `pnpm translate:docs`）。
3. 生成的副本将写入 **`documentation/src/landing/i18n/{locale}/landing.html`**。请勿手动编辑这些文件。

`translate-docs` 使用 [HTML 页面](https://wsj-br.github.io/ai-i18n-tools/guide/documents/html-pages.html) 流水线：可见文本以及 `alt` / `title` / `aria-label` 会被翻译；`<pre>` 和 `<code>` 保持为英语。导航栏标签和页面标题保留在 Docusaurus `Translate`（`homepage.nav.*`，`homepage.meta.*`）中。

请勿向此文件添加 `data-i18n` 标记，也不要将其列在 `ui.sourceRoots` 下。同一个 HTML 文件不得同时存在于文档流水线和 UI 字符串流水线中。

## 术语表 {/* #glossary */}

- 文档的 **UI 术语** 来自每个 `ui[]` 目录，且 `uiGlossary` 保持开启（默认设置）。Next.js 应用目录为 `src/locales/strings.json`（由 `pnpm i18n:extract` 生成）。请勿设置 `glossary.uiGlossary`；该键会被拒绝。
- **覆盖** 位于 `documentation/glossary-user.csv`（配置中的 `glossary.userGlossary`）。有关列格式，请参阅 [ai-i18n-tools 术语表文档](https://github.com/wsj-br/ai-i18n-tools/blob/main/docs/GETTING_STARTED.md)。
- 生成 CSV 模板：`pnpm i18n:glossary-generate`（根目录）。

## 缓存 {/* #cache */}

ai-i18n-tools 的翻译缓存位于仓库根目录的 `.translation-cache/` 下（`ai-i18n-tools.config.json` 中的 `cacheDir`）。它已被 gitignore 忽略。当需要完全刷新时，请根据 [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) 文档使用 `pnpm i18n:status` 以及 CLI 的 `--force` / 缓存标志。

## 标题 ID 和锚点 {/* #heading-ids-and-anchors */}

使用显式 ID 以确保链接在不同语言间保持稳定。优先使用 MDX 注释语法（`pnpm write-heading-ids` 使用 `--syntax mdx-comment`）：

```markdown
## This is a heading {/* #this-is-a-heading */}
```

将 ID 放置在 `h2` 及以下位置。Docusaurus `write-heading-ids` 会跳过 `h1`（页面/侧边栏标题）。`documentation/docusaurus.config.ts` 也会从推断出的标题中剥离标题 ID 注释，因为 Docusaurus 元数据提取仍然只移除传统的 `{#id}`。

```bash
cd documentation
pnpm write-heading-ids
```

## 忽略列表 {/* #ignore-lists */}

如果您的工作流需要，请使用仓库根目录下的 `.translate-ignore`（与 `.gitignore` 概念相同）来指定文档翻译器应跳过的路径。

## Docusaurus 主题 JSON {/* #docusaurus-theme-json */}

`pnpm write-translations` 将 Docusaurus UI 字符串提取到 `documentation/i18n/en/` 中。**ai-i18n-tools** 的 `translate-docs` 步骤（配合 `markdownOutput.style: "docusaurus"`）会根据 `ai-i18n-tools.config.json`，在每个语言环境的 Markdown 文件旁填充翻译后的 JSON。

## 故障排除 {/* #troubleshooting */}

- `OPENROUTER_API_KEY` **未设置** — 请导出它或将其添加到仓库根目录的 `.env.local` 中。
- **模型 / 质量** — 调整 `ai-i18n-tools.config.json` 中的 `openrouter.translationModels` 及相关选项。
- **术语表** — 编辑 `documentation/glossary-user.csv` 或重新生成 UI 字符串并重新运行提取和翻译。

## 添加新语言 {/* #adding-a-new-language */}

1. 将该语言环境添加到 `documentation/docusaurus.config.ts` 中的 Docusaurus `i18n.locales` 和 `localeConfigs`。
2. 将相同的语言环境添加到 `ai-i18n-tools.config.json`（仓库根目录）中的 `targetLocales`。
3. 在根目录运行 `pnpm i18n:generate-ui-languages`，然后根据需要运行 `pnpm i18n:extract` / 翻译命令。
