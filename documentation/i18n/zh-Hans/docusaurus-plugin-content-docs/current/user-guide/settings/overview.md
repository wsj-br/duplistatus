# 概览 {/* #overview */}

“设置”页面提供了一个统一的界面，用于配置 **duplistatus** 的所有方面。您可以通过点击 [应用程序工具栏](../overview.md#application-toolbar) 中的 <IconButton icon="lucide:settings" /> **设置** 按钮来访问它。请注意，与管理员相比，普通用户将看到一个选项较少的简化菜单。

## 管理员视图 {/* #administrator-view */}

管理员可以看到所有可用的设置。

<table>
  <tr>
    <td>
      ![设置侧边栏 - 管理员视图](../../assets/screen-settings-left-panel-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>通知</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">备份通知</a>：配置每个备份的通知设置</li>
            <li><a href="backup-monitoring-settings.md">备份监控</a>：配置逾期备份检测和警报</li>
            <li><a href="daily-summary-settings.md">每日摘要</a>：可选的每日快照，用于替代发送给默认收件人的电子邮件（其他目标位置将继续发送）</li>
            <li><a href="notification-templates.md">模板</a>：自定义通知消息模板</li>
          </ul>
        </li><br/>
        <li>
          <strong>集成</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>：配置 NTFY 推送通知服务</li>
            <li><a href="email-settings.md">电子邮件</a>：配置 SMTP 电子邮件通知</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">系统</strong>
          <ul>
            <li><a href="server-settings.md">服务器</a>：管理 duplicati 服务器配置</li>
            <li><a href="server-groups-settings.md">服务器组</a>：在组之间移动服务器并设置组备份邮件收件人（仅限管理员）</li>
            <li><a href="display-settings.md">显示设置</a>：配置主题、图表时间范围、图表样式、格式区域设置、自动刷新间隔、卡片排序顺序、按组卡片顺序、仪表板组名称和周起始日</li>
            <li><a href="duplicati-versions.md">duplicati 版本</a>：查看缓存的 duplicati 发布版本并配置版本检查计划</li>
            <li><a href="database-maintenance.md">数据库维护</a>：执行数据库清理（仅限管理员）</li>
            <li><a href="api-keys-settings.md">API 密钥</a>：管理作用域密钥和外部 API 保护（仅限管理员）</li>
            <li><a href="ip-allowlist-settings.md">IP 白名单</a>：限制管理界面和外部 API（仅限管理员）</li>
            <li><a href="user-management-settings.md">用户</a>：管理用户帐户（仅限管理员）</li>
            <li><a href="audit-logs-viewer.md">审计日志</a>：查看系统审计日志</li>
            <li><a href="audit-logs-retention.md">审计日志保留</a>：配置审计日志保留（仅限管理员）</li>
            <li><a href="application-logs-settings.md">应用程序日志</a>：查看并导出应用程序日志（仅限管理员）</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## 非管理员视图 {/* #non-administrator-view */}

普通用户只能看到有限的设置。这些页面中的服务器名称和备份数据遵循 [用户](user-management-settings.md#server-visibility) 中授予的服务器权限。

<table>
  <tr>
    <td>
      ![设置侧边栏 - 非管理员视图](../../assets/screen-settings-left-panel-non-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>通知</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">备份通知</a>：查看每个备份的通知设置（只读）</li>
            <li><a href="backup-monitoring-settings.md">备份监控</a>：查看备份逾期设置（只读）</li>
            <li><a href="daily-summary-settings.md">每日摘要</a>：查看每日摘要设置（只读）</li>
            <li><a href="notification-templates.md">模板</a>：查看通知模板（只读）</li>
          </ul>
        </li><br/>
        <li>
          <strong>集成</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>：查看 NTFY 设置（只读）</li>
            <li><a href="email-settings.md">电子邮件设置</a>：查看电子邮件设置（只读）</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">系统</strong>
          <ul>
            <li><a href="server-settings.md">服务器</a>：查看服务器配置（只读）</li>
            <li><a href="display-settings.md">显示</a>：配置主题、图表时间范围、图表样式、格式区域设置、自动刷新间隔、卡片排序顺序和周起始日</li>
            <li><a href="duplicati-versions.md">duplicati 版本</a>：查看缓存的 duplicati 发布版本（计划更改仅限管理员）</li>
            <li><a href="audit-logs-viewer.md">审计日志</a>：查看系统审计日志（只读）</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## 状态图标 {/* #status-icons */}

侧边栏在 **NTFY** 和 **电子邮件设置** 集成设置旁边显示状态图标：
- <IIcon2 icon="lucide:message-square" color="green"/> <IIcon2 icon="lucide:mail" color="green"/> **绿色图标**：您的设置有效且配置正确
- <IIcon2 icon="lucide:message-square" color="yellow"/> <IIcon2 icon="lucide:mail" color="yellow"/> **黄色图标**：您的设置无效或未配置

当配置无效时，[备份通知](backup-notifications-settings.md) 选项卡中的相应复选框将变为灰色并被禁用。有关更多详细信息，请参阅 [NTFY 设置](ntfy-settings.md) 和 [电子邮件设置](email-settings.md) 页面。

<br/>

:::important
绿色图标并不一定意味着通知功能正常。在依赖通知之前，请务必使用可用的测试功能来确认您的通知是否正常工作。
:::

<br/>
