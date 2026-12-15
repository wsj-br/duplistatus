

# API Keys {/* #api-keys */}

Administrators can create scoped API keys for the external HTTP APIs that Duplicati and Homepage use. Keys are optional by default so existing Duplicati jobs keep working.

![API Keys](../../assets/screen-settings-api-keys.png)

## Scopes {/* #scopes */}

| Scope | Endpoints |
|-------|-----------|
| Upload | `POST /api/upload` |
| Read | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

An upload key cannot call the read APIs, and a read key cannot upload reports.

A new read or upload key can cover **All servers** or one server group. That choice is fixed when the key is created. Existing keys stay on **All servers**. A group-scoped read key sees only that group's servers: summary totals count those servers, and a server outside the group looks the same as a missing server. A group-scoped upload key can report only that group's servers. The first report for a new server creates it in the key's group. Deleting the group disables its keys. They are not widened to every server.

## Creating a key {/* #creating-a-key */}

1. Open **Settings → API Keys**.
2. Click **Create API Key** at the bottom of the API Keys card.
3. Enter a name, choose a scope, and optionally set an expiry (`YYYY-MM-DD`). Choose **Server access**. The default is **All servers**, and it cannot be changed later. The choice is hidden until a group contains a server.
4. Generate the key and copy the secret immediately. It is shown only once in the dialog.
5. The list afterwards shows a fingerprint such as `Qk7v…3xTa` (first and last four characters), the expiry date, and status. The same fingerprint appears in the audit log.

### Disable or delete {/* #disable-or-delete */}

Use the checkbox in the **Actions** column to disable a key without deleting it. Disabled keys cannot authenticate. Tick the checkbox again to re-enable the key. Expired keys cannot be enabled; create a new key instead. Delete removes the key permanently.

### Expiry {/* #expiry */}

An optional expiry date is the last calendar day the key remains valid. It expires at **23:59:59 on that day in the browser’s local timezone**, not at midnight at the start of the day.

Choosing `2026-12-01` builds `2026-12-01T23:59:59` locally, then stores that instant as UTC. For a browser in UTC+1 that is `2026-12-01T22:59:59.000Z`. The key stays valid through 1 December and is treated as expired from 23:59:59 local onward (`expires_at <= now`). The API Keys table shows the expiry date (or **Never** if none was set). After that instant the Status badge changes to **Expired** (grey); expired keys cannot authenticate even if they were left enabled.

## Using a key {/* #using-a-key */}

Duplicati cannot set custom headers. Put the key in the report URL:

```bash
--send-http-json-urls=https://your-host/api/upload?api_key=YOUR_KEY
```

Homepage widgets can use the same query parameter:

```yaml
url: http://your-host/api/summary?api_key=YOUR_READ_KEY
```

Clients that can send headers may use `X-Api-Key` or `Authorization: Bearer` instead. Query-string keys appear in reverse-proxy access logs.

## Require keys {/* #require-keys */}

The **Require API keys for external APIs** switch is off by default. While it is off, requests without a key are allowed and can read every server. If a client still sends a key, a valid matching-scope key is accepted and recorded. A valid read or upload key that is limited to a group stays limited to that group even while keys are optional. An invalid, disabled, expired, or wrong-scope key is ignored and the request is still allowed. When you turn the switch on, the four external data APIs return `401` without a valid key (and reject bad keys). Turn it on if anonymous reads must not see every server. Enable at least one upload key and one read key first, or Duplicati uploads and Homepage widgets will stop. Changes save automatically.

## External API protection {/* #external-api-protection */}

The same page can require API keys for the public upload and read APIs, and configures a maximum body size (default 5 MB) and per-IP rate limits for `/api/upload`. Size and rate limits apply even when keys are optional and are the main defence against flooding. Switches and limit fields save automatically; there is no separate Save button.

See also [IP Allowlist](ip-allowlist-settings.md). IP Allowlist and API Keys are independent features; you can use either one or both together. Enabling both increases security by restricting access based on IP address and requiring an API key.
