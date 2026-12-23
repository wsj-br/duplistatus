# 我是如何使用 AI 工具构建此应用程序的 {/* #how-i-build-this-application-using-ai-tools */}

# 动机 {/* #motivation */}

我开始使用 duplicati 作为家庭服务器的备份工具。我尝试了官方的 [Duplicati dashboard](https://app.duplicati.com/) 和 [Duplicati Monitoring](https://www.duplicati-monitoring.com/)，但我有两个主要需求：(1) 自托管；(2) 提供用于与 [Homepage](https://gethomepage.dev/) 集成的 API，因为我将其用于家庭实验室的 Homepage。

我还尝试直接连接到网络上的每个 duplicati 服务器，但身份验证方法与 Homepage 不兼容（或者我无法正确配置它）。

由于我当时也在尝试 AI 代码工具，我决定尝试使用 AI 来构建这个工具。以下是我使用的流程……

# 使用的工具 {/* #tools-used */}

1. UI 方面：[Google's Firebase Studio](https://firebase.studio/)
2. 实现方面：Cursor (https://www.cursor.com/)

:::note
我使用 Firebase 进行 UI 设计，但你也可以使用 [v0.app](https://v0.app/) 或任何其他工具来生成原型。我使用 Cursor 来生成实现，但你也可以使用其他工具，例如 VS Code/Copilot、Windsurf 等。
:::

# UI {/* #ui */}

我在 [Firebase Studio](https://studio.firebase.google.com/) 中创建了一个新项目，并在“使用 AI 构建应用原型”功能中使用了以下提示词：

> 一个使用 tailwind/react 的 Web 仪表板应用程序，用于在 sqllite3 数据库中汇总由 duplicati 备份解决方案发送的备份结果。该方案使用多台机器的 --send-http-url 选项（JSON 格式），并跟踪备份状态、大小、已上传大小。
> 
> 仪表板首页应包含一个表格，显示每台机器的上次备份，包括机器名称、数据库中存储的备份数量、上次备份状态、持续时间 (hh:mm:ss)、警告数量和错误数量。
> 
> 点击机器行时，显示所选机器的详情页面，其中包含存储的备份列表（分页），包括备份名称、备份日期和时间、距离备份的时间、状态、警告数量和错误数量、文件数量、文件大小、已上传大小和已用存储总量。此外，在详情页面中包含一个使用 Tremor 的图表，显示以下字段的演变：已上传大小；持续时间（分钟）、检查的文件数量、检查的文件大小。图表应一次绘制一个字段，并带有一个下拉框来选择要绘制的目标字段。此外，图表必须呈现数据库中存储的所有备份，而不仅仅是分页表格中显示的那些。
> 
> 应用程序必须公开一个 API 端点以接收来自 duplicati 服务器的 POST 请求，以及另一个用于以 JSON 格式检索机器上次备份所有详情的 API 端点。
> 
> 设计应现代、响应式，并包含图标和其他视觉辅助工具，以便于阅读。代码必须简洁、精炼且易于维护。使用 pnpm 等现代工具来处理依赖项。
> 
> 应用程序必须具有可选择的深色和浅色主题。
> 
> 数据库应存储 duplicati JSON 接收到的这些字段：

```json
"{ "Data": { "DeletedFiles": 0, "DeletedFolders": 0, "ModifiedFiles": 0, "ExaminedFiles": 15399, "OpenedFiles": 1861, "AddedFiles": 1861, "SizeOfModifiedFiles": 0, "SizeOfAddedFiles": 13450481, "SizeOfExaminedFiles": 11086692615, "SizeOfOpenedFiles": 13450481, "NotProcessedFiles": 0, "AddedFolders": 419, "TooLargeFiles": 0, "FilesWithError": 0, "ModifiedFolders": 0, "ModifiedSymlinks": 0, "AddedSymlinks": 0, "DeletedSymlinks": 0, "PartialBackup": false, "Dryrun": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "EndTime": "2025-04-21T23:46:38.3568274Z", "BeginTime": "2025-04-21T23:45:46.9712217Z", "Duration": "00:00:51.3856057", "WarningsActualLength": 0, "ErrorsActualLength": 0, "BackendStatistics": { "BytesUploaded": 8290314, "BytesDownloaded": 53550393, "KnownFileSize": 9920312634, "LastBackupDate": "2025-04-22T00:45:46+01:00", "BackupListCount": 6, "ReportedQuotaError": false, "ReportedQuotaWarning": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "BeginTime": "2025-04-21T23:45:46.9712252Z", "Duration": "00:00:00", "WarningsActualLength": 0, "ErrorsActualLength": 0 } }, "Extra": { "OperationName": "Backup", "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", "machine-name": "WSJ-SER5", "backup-name": "WSJ-SER5 Local files", "backup-id": "DB-2" } } "
```

这生成了一个应用蓝图，我在点击 **Prototype this App** 之前对其进行了轻微修改（如下所示）：

![appblueprint](/img/app-blueprint.png)

后来，我使用了这些提示词来调整和优化设计与行为：

> 从仪表板概览页面移除“查看详情”按钮以及机器名称上的链接，如果用户点击行中的任何位置，它将显示详情页面。

> 以字节显示大小时，使用自动缩放（KB、MB、GB、TB）。

> 在详情页面中，将图表移至表格下方。将条形图的颜色更改为与浅色和深色主题兼容的其他颜色。

> 在详情页面中，减少行数，每页显示 5 个备份。

> 在仪表板概览中，在顶部放置一个摘要，显示数据库中的机器数量、所有机器的备份总数、所有备份的已上传总量以及所有机器的已用存储总量。包含图标以方便可视化。

> 请持久化用户选择的主题。此外，添加一些侧边距，并使 UI 使用 90% 的可用宽度。

> 在机器详细信息标题卡片中，包含一个摘要，显示该机器存储的备份总数、备份状态统计、上次备份的警告和错误数量、平均持续时间（格式为 hh:mm:ss）、所有备份的已上传总量以及根据接收到的上次备份信息计算出的已使用的存储空间。

> 使摘要更小、更紧凑，以减少占用的空间。

> 在显示上次备份日期时，在同一单元格中以灰色小字体显示备份发生的时间间隔（例如，x 分钟前、x 小时前、x 天前、x 周前、x 个月前、x 年前）。

> 在仪表板概览中，将上次备份日期置于上次备份状态之前。

在迭代这些提示词后，Firebase 生成了如下方截图所示的原型：

![原型](/img/screen-prototype.png)

![原型详情](/img/screen-prototype-detail.png)

:::note
一个有趣的现象是，自首次交互以来，Firebase Studio 就生成了随机数据来填充页面/图表，使原型能够像实时应用程序一样运行。
:::

完成初步原型后，我通过点击界面中的 `</>` 按钮访问了源代码。然后，我使用 Git 扩展导出了代码，并将其推送到 [GitHub](https://www.github.com) 上的私有仓库。

# 后端 {/* #backend */}

## 设置 {/* #setup */}

我从 GitHub 下载了代码（使用 `git clone` 命令）到本地文件夹（我使用的是运行 Linux 的 Raspberry Pi 5），并安装了 Node.js、npm 和 pnpm 依赖项。更多详细信息请参阅 [DEVELOPMENT.md](../development/setup.md)。

我设置了 Cursor，以便通过 SSH 连接从我的 Windows 机器访问该代码文件夹。

我将 duplicati 发送的 JSON 样本复制到一个文件中（请参阅 [sample backup report](../api-reference/database-values) 文档），并清理了一些不需要的字段。

## 实现 {/* #implementation */}

我使用了一个初始提示词来开始实现，重点关注持久化、修复和新功能。这是一个漫长但非常有趣的过程。

### 使用 AI 生成提示词 {/* #using-ai-to-generate-the-prompt */}

我使用 Cursor Chat 创建了一个详细的提示词（**Manual** 模式，**Auto** 模型）：

> 优化这段文字，作为 Cursor AI 工具的提示词，以生成应用程序原型的实现：
> 
> 请制定一个计划，根据此代码库生成 Next.js 应用程序原型的完整实现。你的实现应彻底分析所提供的代码库，以保持完全一致的视觉美感、用户体验和导航流程。对于数据存储，请使用 SQLite3。根据 [sample backup report](../api-reference/database-values) 文档中的结构和内容生成数据库并进行填充，确保 JSON 中的每个字段都得到充分集成和持久化。

AI 生成了以下提示词：

>为 Next.js 应用程序原型制定全面的实施计划，需满足以下要求：
>
>1. 技术栈：
>   - Next.js 14+ 搭配 App Router
>   - TypeScript 确保类型安全
>   - SQLite3 实现数据持久化
>   - TailwindCSS 进行样式设计
>   - 适当使用 React 服务器组件
>   - 交互元素使用客户端组件
>
>2. 数据库设计：
>   - 分析示例备份报告文档，创建最优 SQLite 模式
>   - 设计数据表以高效存储所有备份数据
>   - 为常用查询添加索引
>   - 实现数据验证和类型安全
>
>3. 应用程序结构：
>   - 按照提供的代码库精确实现 UI/UX
>   - 为通用元素创建可复用组件
>   - 使用 App Router 设置正确的路由
>   - 实现响应式布局
>   - 添加深色/浅色主题支持
>
>4. 核心功能：
>   - 仪表盘概览，包含机器状态表
>   - 详细机器视图，包含备份历史
>   - 使用图表进行数据可视化
>   - 实时备份状态更新
>   - 适当的错误处理和加载状态
>
>5. 数据管理：
>   - 创建用于数据操作的 API 路由
>   - 实现高效的数据获取策略
>   - 添加适当的数据验证
>   - 包含数据库操作的错误处理
>
>请提供涵盖所有这些方面的详细实施计划，同时保持现有的视觉设计和用户体验。

我已将生成的提示词复制到剪贴板。

### 开始实施之旅 {/* #start-the-implementation-journey */}

我通过点击 **+** 按钮创建了一个新聊天，切换到 **Agent** 模式，并使用 Ctrl+Shift+V（作为文本）粘贴了该提示词。

计划生成后，我在聊天中输入 `please, implement this plan` 以开始实施。

:::note
我只包含了起点，因为我没有记录所使用的所有提示词。提示词非常多。
:::

# 注意事项 {/* #notes */}

- 某些模型在修复错误时可能会卡住。"claude-3.5" 和 "claude-4" 通常表现更好，但有时你必须尝试其他模型（GPT、Gemini 等）。
对于复杂的错误或故障，请使用提示词来分析错误的可能原因，而不是简单地要求修复它。
- 进行复杂修改时，请使用提示词来制定计划，然后要求 AI 代理执行。这样效果总是更好。
- 修改源代码时要具体。如果可能，在编辑器中选择代码的相关部分并按 Ctrl+L 将其作为上下文包含在聊天中。
- 同时在聊天中包含对所提及文件的引用，以帮助 AI 代理专注于代码的相关部分，并避免对代码的其他部分进行更改。
- 我倾向于将 AI 代理拟人化，因为它坚持使用“我们”、“我们的代码”以及“你想让我……吗”。这也是为了提高我在天网（Skynet）产生自我意识并发明终结者时的生存几率（或者说 [当](https://ai-2027.com/) 那一天到来时）。
- 有时，可以使用 [Gemini](https://gemini.google.com/app)、[Deepseek](https://chat.deepseek.com/)、[ChatGPT](https://chat.openai.com/)、[Manus](https://manus.im/app)... 来为 AI 代理生成更好的指令提示词。
