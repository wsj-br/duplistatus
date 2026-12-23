

# Backup Monitoring {/* #backup-monitoring */}

![Backup alerts](../../assets/screen-settings-monitoring.png)

## Server Filtering {/* #server-filtering */}

**Show group** appears when at least one group contains a server. It offers **All groups**, each group that has a visible server, and **Ungrouped** when some visible servers have no group. Empty groups are omitted. Until then, the page stays a plain list. **All groups** shows a collapsible header for each group. Collapsing a group or changing the filter keeps unsaved monitoring edits.

The server list on this page can also be filtered using the filter field.

When **Daily Summary** is enabled, overdue detection continues but overdue email to the default Email recipient is suppressed. Additional email destinations continue for matching events (overdue counts as a Warning). See [Daily Summary](daily-summary-settings.md).

**Filter Matches:**
- Server ID
- Server URL
- Backup job names

This makes it easy to quickly locate specific servers or backups in the monitoring settings when managing many systems.


## Configure Per-Backup Monitoring Settings {/* #configure-per-backup-monitoring-settings */}

-  **Server Name**: The name of the server to monitor for overdue backups. 
   - Click <SvgIcon svgFilename="duplicati_logo.svg" height="18"/> to open the Duplicati server's web interface
   - Click <IIcon2 icon="lucide:download" height="18"/> to collect backup logs from this server.
- **Backup Name**: The name of the backup to monitor for overdue backups.
- **Next Run**: The next scheduled backup time displayed in green if scheduled in the future, or in red if overdue. Hovering over the "Next Run" value displays a tooltip showing the last backup timestamp from the database, formatted with full date/time and relative time.
- **Backup Monitoring**: Enable or disable backup monitoring for this backup.
- **Expected Backup Interval**: The expected backup interval.
- **Unit**: The unit of the expected interval.
- **Allowed Days**: The allowed weekdays for the backup.

If the icons on the side of the server name are greyed out, the server is not configured in the [Settings → Server Settings](/user-guide/settings/server-settings).

:::note
When you collect backup logs from a Duplicati server, **duplistatus** automatically updates the backup monitoring intervals and configurations.
:::

:::tip
For best results, collect backup logs after changing backup job intervals configuration in your Duplicati server. This ensures **duplistatus** stays synchronised with your current configuration.
:::

## Global Configurations {/* #global-configurations */}

These settings apply to all backups:

| Setting                         | Description                                                                                                                                                                                                                                                                                                                             |
|:--------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Backup Tolerance**            | The grace period (extra time allowed) added to the expected backup time before marking as overdue. The default is **1 hour**.                                                                                                                                                                                                             |
| **Backup Monitoring Interval** | How often the system checks for overdue backups. The default is **10 minutes**.                                                                                                                                                                                                                                                           |
| **Notification Frequency**      | How often to send overdue notifications: <br/> **One time**: Send **just one** notification when the backup becomes overdue. <br/> **Every day**: Send **daily** notifications while overdue (default). <br/> **Every week**: Send **weekly** notifications while overdue. <br/> **Every month**: Send **monthly** notifications while overdue. <br/> A failed channel is logged, and the frequency window still applies when another channel was delivered. Alerts repeat on every monitoring check only when every enabled channel fails. |

## Available Actions {/* #available-actions */}

| Button                                                              | Description                                                                                                                           |
|:--------------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------|
| <IconButton label="Save Backup Monitoring Settings" />              | Saves the settings, clears timers for any disabled backups, and runs an overdue check.                                                |
| <IconButton icon="lucide:import" label="Collect All (#)"/>          | Collect backup logs from all configured servers, in brackets the number of servers to collect from.                                   |
| <IconButton icon="lucide:download" label="Download CSV"/>           | Downloads a CSV file containing all backup monitoring settings and the "Last Backup Timestamp (DB)" from the database.               |
| <IconButton icon="lucide:refresh-cw" label="Check now"/>            | Runs the overdue backup check immediately. This is useful after changing configurations. It also triggers a "Next Run" recalculation. |
| <IconButton icon="lucide:timer-reset" label="Reset notifications"/> | Resets the last overdue notification sent for all backups.                                                                            |


