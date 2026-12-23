# Daily Summary {/* #daily-summary */}

Daily Summary is an optional notification mode that sends **one** localized snapshot of every known backup job at an exact local time. While it is enabled, backup and overdue emails to the default Email recipient (Settings → Email → Recipient Email) are paused. Additional email destinations configured in [Backup Notifications](backup-notifications-settings.md) continue to receive matching events. Per-job NTFY notifications continue. Those settings stay stored and become active again as soon as Daily Summary is turned off.

The snapshot is the **current** status at send time (the latest result for each job). It is not a history of the previous day’s runs.

![Daily Summary settings](../../assets/screen-settings-daily-summary.png)

## Requirements {/* #requirements */}

- SMTP must be configured. Email is sent once, to the **Override SMTP recipient** if one is saved, otherwise to the SMTP recipient from [Email settings](/user-guide/settings/email-settings). The override may be a comma-separated list. Each address receives the same full summary, and the list replaces the default recipient.
- Check your SMTP configuration and ensure it is working before relying on Daily Summary.
- Scheduled delivery requires the cron service. The dispatcher fires once per day at the stored UTC send time.

## What is included {/* #what-is-included */}

Known jobs are the **latest observed backup** for each server and backup name — the same set as the dashboard and Settings → Backup Monitoring.

Status buckets (Success, Warning, Error, Fatal, Unknown) are mutually exclusive and add up to the job count. **Overdue** is counted separately: an overdue successful job is still Success and also overdue.

## Schedule {/* #schedule */}

Choose an exact `HH:mm` time in your **browser timezone**. duplistatus stores the schedule as UTC and shows both values on the page (same pattern as **Duplicati Versions**). Changes on this page are saved automatically. The default send time for new installations is **01:00 UTC**.

- Enabling or changing the schedule starts at the **next future** occurrence, never an immediate surprise send.
- The scheduled clock time always sends when the cron job fires. **Send summary now**, a retry, or an earlier send the same day does not skip it.

## Public dashboard URL {/* #public-dashboard-url */}

Optional **Public dashboard URL** on this page feeds the `{duplistatus_link}` placeholder in Daily Summary emails. Use an `http://` or `https://` URL with no trailing slash. Leave it empty to omit the link.

When `DUPLISTATUS_PUBLIC_URL` is set in the environment, it overrides the saved setting (see [Environment Variables](/installation/environment-variables)).

## Override SMTP recipient {/* #override-smtp-recipient */}

Optional **Override SMTP recipient** sends the Daily Summary to a different address than the recipient in Email settings. Leave it empty to keep using that default. You can also enter comma-separated addresses. Each address receives the same full summary. The list replaces the default recipient, so include your own address if you want to keep getting it. The value is stored in the `daily_summary` configuration key (`smtpRecipient`) and is used for scheduled sends, **Send summary now**, and retries. The send APIs still do not accept a recipient in the request.

## Replacement behaviour {/* #replacement-behaviour */}

When Daily Summary is on:

- upload and overdue email to the default Email recipient are not sent
- additional email destinations in Backup Notifications still receive matching events (overdue counts as a Warning for that filter)
- per-job NTFY notifications continue
- overdue timestamps are not advanced when nothing was sent, so overdue alerts can resume immediately when the mode is turned off
- template preview, transport tests, and **Send summary now** still work

**Send summary now** is an extra delivery. It does not consume the next scheduled occurrence.

## Group summaries {/* #group-summaries */}

Beside the full summary, **Group summaries** can send a separate email for one server group. Each group has at most one report. It uses the same UTC send time as the full summary, and it can be enabled while the full summary is off. It does not pause per-job email and it does not replace the administrator's full summary.

Add a report by choosing the group, entering one or more email addresses, and saving. The group list shows each group's server count, the same way as the dashboard group filter. Addresses are checked individually, and each recipient gets their own copy. The subject starts with the group name. The body uses the same Daily Summary template, with counts and tables limited to that group's jobs. An empty group, or a group with no backup jobs yet, is skipped and the reason is shown on the report. **Preview** shows the current scope. **Send now** confirms the group, the recipients, and the server count before sending. **Retry failed** resends the stored message only to recipients who did not receive it. Changing membership or recipients, or disabling or deleting the report, stops a pending retry instead of sending the old scope.

Scheduled, **Send summary now**, and retry deliveries are recorded in the [audit log](audit-logs-viewer.md) as `daily_summary_sent` (System Operations). Saving settings is `daily_summary_updated` (Configuration).

## Templates {/* #templates */}

Edit the Daily Summary email template (Markdown) under [Settings → Templates](/user-guide/settings/notification-templates). The default subject includes `{summary_date}` plus Success, Warning, Overdue, Error, and Fatal counts so the inbox line summarizes the snapshot. Overdue can overlap the status counts. Email bodies for Success, Warning/Error, Overdue, and Daily Summary all use Markdown. The default Daily Summary body includes `{server_group}` in the heading and overview table. The default template includes `{duplistatus_link}` at the end when a public dashboard URL is configured on this page or via `DUPLISTATUS_PUBLIC_URL`. Unmodified stored default bodies are upgraded; customized templates are kept.

**Generate preview** on this page opens the same preview dialog as [Settings → Templates](/user-guide/settings/notification-templates): email subject plus Email HTML and plain text. Email HTML follows the current light or dark theme. Plain-text overview and job tables keep their columns aligned when labels include emoji.
