# 模板 {/* #templates */}

**duplistatus** 使用四个模板来发送通知消息。电子邮件正文采用 Markdown 格式（支持标题、列表、链接和表格）。NTFY 的“成功”、“警告/错误”和“备份逾期”通知使用相同的 Markdown 正文，并以 `Markdown: yes` 格式发送，以便 ntfy 客户端进行渲染。任何 GFM 表格都会省略其标题行，并将正文作为纯文本发送，因为 ntfy 不支持渲染表格。每日摘要仅适用于电子邮件。

该页面包含一个 **模板语言** 选择器，用于设置默认模板的区域设置。更改语言会更新新默认值的区域设置，但**不会**更改现有模板的文本。若要将新语言应用于您的模板，请手动编辑它们，或使用 **将此模板重置为默认值**（针对当前选项卡）或 **全部重置为默认值**（针对所有模板）。

![通知模板](../../assets/screen-settings-templates.png)

| 模板           | 描述                                         |
| :----------------- | :-------------------------------------------------- |
| **成功**        | 在备份成功完成时使用。            |
| **警告/错误**  | 在备份完成时出现警告或错误时使用。 |
| **备份逾期** | 在备份逾期时使用。                      |
| **每日摘要**  | 用于可选每日快照的 Markdown 电子邮件模板。 |

<br/>

## 模板语言 {/* #template-language */}

页面顶部的 **模板语言** 选择器允许您选择默认模板的语言（英语、德语、法语、西班牙语、葡萄牙语、印地语和简体中文）。更改语言会更新默认值的区域设置，但现有的自定义模板将保留其当前文本，直到您更新它们或使用重置按钮之一。

<br/>

## 可用操作 {/* #available-actions */}

| 按钮                                                              | 描述                                                                                         |
|:--------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton label="保存模板设置" />                      | 在更改模板时保存设置。此按钮保存当前显示的模板（成功、警告/错误、备份逾期或每日摘要）。 |
| <IconButton icon="lucide:send" label="发送测试通知"/>     | 在更新模板后对其进行检查。测试时变量将被替换为其名称。对于电子邮件通知，模板标题将成为电子邮件主题行。每日摘要选项卡不可用。 |
| <IconButton icon="lucide:rotate-ccw" label="将此模板重置为默认值"/> | 恢复**所选模板**（当前选项卡）的默认模板。请记住在重置后进行保存。 |
| <IconButton icon="lucide:rotate-ccw" label="全部重置为默认值"/> | 将所有模板（成功、警告/错误、备份逾期和每日摘要）恢复为所选模板语言的默认值。请记住在重置后进行保存。 |

<br/>

## 变量 {/* #variables */}

电子邮件正文采用 Markdown 格式。支持标题、列表、链接和表格。占位符值将作为转义文本插入，且不能引入 Markdown 或 HTML。之前在自定义模板中嵌入的原始 HTML 现在会被转义。NTFY 接收相同的 Markdown，但 GFM 表格除外：标题行会被省略，正文行将作为纯文本发送，适用于任何列布局。

默认的“成功”、“警告/错误”和“逾期”标题以 `{server_group}` 结尾，其正文使用与“每日摘要”相同的 Markdown 样式：一个标题、加粗的值，以及一个包含“服务器组”行的概览表格。未修改的已存储默认值会在加载时升级；自定义模板则会保留。

所有“成功”、“警告/错误”和“备份逾期”模板均支持将被替换为实际值的变量。下表显示了可用的变量：

| 变量               | 描述                                     | 可用范围     |
|:-----------------------|:------------------------------------------------|:-----------------|
| `{server_name}`        | 服务器名称。                             | 成功、警告、逾期 |
| `{server_alias}`       | 服务器别名。                            | Success, Warning, Overdue |
| `{server_note}`        | 服务器备注。                            | Success, Warning, Overdue |
| `{server_group}`       | 服务器组的服务器名称。`-` 当没有组包含服务器时，或者当服务器未分组时。 | 成功，警告，逾期 |
| `{server_url}`         | duplicati 服务器的 URL web 配置   | Success, Warning, Overdue |
| `{backup_name}`        | 备份名称。                             | Success, Warning, Overdue |
| `{status}`             | 备份状态（成功、警告、错误、Fatal）。 | Success, Warning |
| `{backup_date}`        | 备份的日期和时间。                    | Success, Warning |
| `{duration}`           | 备份持续时间。                         | Success, Warning |
| `{uploaded_size}`      | 已上传的数据量。                        | Success, Warning |
| `{storage_size}`       | 存储使用信息。                      | Success, Warning |
| `{available_versions}` | 可用的备份版本数量。            | Success, Warning |
| `{file_count}`         | 已处理文件数。                      | Success, Warning |
| `{file_size}`          | 已备份文件的总大小。                  | Success, Warning |
| `{messages_count}`     | 消息数量。                             | Success, Warning |
| `{warnings_count}`     | 警告数量。                             | Success, Warning |
| `{errors_count}`       | 错误数量。                               | Success, Warning |
| `{log_text}`           | 仅警告和错误日志行（不包含完整的“信息”日志）。NTFY 使用简短摘要，可能会进行截断。 | Success, Warning |
| `{last_backup_date}`   | 上次备份日期。                        | Overdue          |
| `{last_elapsed}`       | 自上次备份以来经过的时间。             | Overdue          |
| `{expected_date}`      | 预期备份日期。                           | Overdue          |
| `{expected_elapsed}`   | 自预期日期以来经过的时间。           | Overdue          |
| `{backup_interval}`    | 间隔字符串（例如：“1D”、“2W”、“1M”）。       | 逾期          |
| `{overdue_tolerance}`  | 逾期容差设置。                      | 逾期          |

每日摘要模板为当前状态快照使用了一组不同的变量：

| 变量 | 描述 |
|:---------|:------------|
| `{summary_date}` | 快照的本地日历日期 |
| `{generated_at}` | 快照生成时间 |
| `{time_zone}` | 已保存 IANA 时区 |
| `{server_group}` | 服务器组的服务器名称。`-` 除非快照中的每台服务器都属于同一个命名组。 |
| `{server_count}` / `{job_count}` | 服务器和已知作业 |
| `{success_count}` / `{warning_count}` / `{error_count}` / `{fatal_count}` / `{unknown_count}` / `{no_report_count}` | 互斥的状态桶 |
| `{overdue_count}` | 逾期作业（与状态正交；可与上述桶重叠） |
| `{problem_table}` / `{all_jobs_table}` | 生成的需要注意的作业和全部作业表格。列：服务器、备份、逾期、上次状态、上次结果、持续时间、警告、错误、已上传。 |
| `{duplistatus_link}` | 指向 duplistatus 仪表板的链接（未配置公共 URL 时省略）。建议使用此项而非手动构建的 Markdown 链接。 |
| `{duplistatus_url}` | 与纯文本相同的 URL（未配置公共 URL 时为空）。 |
| `{latest_uploaded_size}` / `{latest_source_size}` / `{latest_storage_size}` / `{latest_file_count}` / `{total_warnings}` / `{total_errors}` | 最新结果总计 |

默认的每日摘要电子邮件主题为：

```text
Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal
```

未修改的已存储默认主题将升级为此格式。自定义主题保持不变。`{unknown_count}` 和 `{no_report_count}` 保留在电子邮件正文中，而非默认主题中。

默认的“每日摘要”正文标题和概览表格包含 `{server_group}`。未修改的已存储默认正文会升级为此格式；自定义正文则会保留。

使用 **预览** 可在不发送的情况下渲染电子邮件主题、电子邮件 HTML 和纯文本。成功、警告/错误和逾期预览还包含 NTFY Markdown 有效负载。预览将在对话框中打开。电子邮件 HTML / 纯文本 / NTFY 按钮位于主题上方。电子邮件 HTML 遵循当前浅色或深色主题。纯文本表格会根据显示宽度填充每一列，因此表情符号和其他宽字符在等宽视图中保持对齐。
