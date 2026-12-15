

# Overview {/* #overview */}

The Settings page offers a unified interface for configuring all aspects of **duplistatus**. You can access it by clicking the <IconButton icon="lucide:settings" /> **Settings** button in the [Application Toolbar](../overview.md#application-toolbar). Note that regular users will see a simplified menu with fewer options compared to administrators.



## Administrator View {/* #administrator-view */}

Administrators see all available settings.

<table>
  <tr>
    <td>
      ![Settings Sidebar - Admin View](../../assets/screen-settings-left-panel-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Notifications</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Backup Notifications</a>: Configure per-backup notification settings</li>
            <li><a href="backup-monitoring-settings.md">Backup Monitoring</a>: Configure overdue backup detection and alerts</li>
            <li><a href="daily-summary-settings.md">Daily Summary</a>: Optional daily snapshot that replaces emails to the default recipient (additional destinations continue)</li>
            <li><a href="notification-templates.md">Templates</a>: Customise notification message templates</li>
          </ul>
        </li><br/>
        <li>
          <strong>Integrations</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: Configure NTFY push notification service</li>
            <li><a href="email-settings.md">Email</a>: Configure SMTP email notifications</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">System</strong>
          <ul>
            <li><a href="server-settings.md">Servers</a>: Manage Duplicati server configurations</li>
            <li><a href="server-groups-settings.md">Server Groups</a>: Move servers between groups and set group backup email recipients (admin only)</li>
            <li><a href="display-settings.md">Display Settings</a>: Configure theme, chart time range, chart style, format locale, auto-refresh interval, card sort order, by-group card order, the dashboard group name, and week start</li>
            <li><a href="duplicati-versions.md">Duplicati Versions</a>: View cached Duplicati release versions and configure the version check schedule</li>
            <li><a href="database-maintenance.md">Database Maintenance</a>: Perform database cleanup (admin only)</li>
            <li><a href="api-keys-settings.md">API Keys</a>: Manage scoped keys and external API protection (admin only)</li>
            <li><a href="ip-allowlist-settings.md">IP Allowlist</a>: Restrict the admin interface and external APIs (admin only)</li>
            <li><a href="user-management-settings.md">Users</a>: Manage user accounts (admin only)</li>
            <li><a href="audit-logs-viewer.md">Audit Log</a>: View system audit logs</li>
            <li><a href="audit-logs-retention.md">Audit Log Retention</a>: Configure audit log retention (admin only)</li>
            <li><a href="application-logs-settings.md">Application Logs</a>: View and export application logs (admin only)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Non-Administrator View {/* #non-administrator-view */}

Regular users see a limited set of settings. Server names and backup data in those pages follow the server grant from [Users](user-management-settings.md#server-visibility).

<table>
  <tr>
    <td>
      ![Settings Sidebar - Non-Admin View](../../assets/screen-settings-left-panel-non-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Notifications</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Backup Notifications</a>: View per-backup notification settings (read-only)</li>
            <li><a href="backup-monitoring-settings.md">Backup monitoring</a>: View overdue backup settings (read-only)</li>
            <li><a href="daily-summary-settings.md">Daily Summary</a>: View daily summary settings (read-only)</li>
            <li><a href="notification-templates.md">Templates</a>: View notification templates (read-only)</li>
          </ul>
        </li><br/>
        <li>
          <strong>Integrations</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: View NTFY settings (read-only)</li>
            <li><a href="email-settings.md">Email</a>: View email settings (read-only)</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">System</strong>
          <ul>
            <li><a href="server-settings.md">Servers</a>: View server configurations (read-only)</li>
            <li><a href="display-settings.md">Display</a>: Configure theme, chart time range, chart style, format locale, auto-refresh interval, card sort order, and week start</li>
            <li><a href="duplicati-versions.md">Duplicati Versions</a>: View cached Duplicati release versions (schedule changes are administrator-only)</li>
            <li><a href="audit-logs-viewer.md">Audit Log</a>: View system audit logs (read-only)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Status Icons {/* #status-icons */}

The sidebar displays status icons next to the **NTFY** and **Email** integration settings:
- <IIcon2 icon="lucide:message-square" color="green"/> <IIcon2 icon="lucide:mail" color="green"/> **Green icon**: Your settings are valid and configured correctly
- <IIcon2 icon="lucide:message-square" color="yellow"/> <IIcon2 icon="lucide:mail" color="yellow"/> **Yellow icon**: Your settings are not valid or not configured

When the configuration is invalid, the corresponding checkboxes in the [Backup Notifications](backup-notifications-settings.md) tab will be greyed out and disabled. For more details, see the [NTFY Settings](ntfy-settings.md) and [Email Settings](email-settings.md) pages.

<br/>

:::important
A green icon does not necessarily mean that notifications are functioning correctly. Always use the available test features to confirm your notifications are working before relying on them. 
:::

<br/>

