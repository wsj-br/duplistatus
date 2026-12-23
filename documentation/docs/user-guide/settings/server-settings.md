

# Server {/* #server */}

Use this page to give each server an alias, add a note describing it, and set the web address of its Duplicati interface.

Administrators can also click [**Set up new server**](#set-up-new-server), beside **Manage server groups**, to connect to a Duplicati server, apply the HTTP reporting settings, and optionally collect its existing backup logs.

![server settings](../../assets/screen-settings-server.png)

| Setting                         | Description                                                                                                                                                                                  |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Server Name**                 | The server name configured in Duplicati. A <IIcon2 icon="lucide:key-round" color="#42A5F5"/> icon appears when a password is set for the server. The name comes from the `--machine-name` reported in backup logs and is updated whenever it changes in Duplicati; [collecting backup logs](../collect-backup-logs.md#how-the-collection-process-works) does not rename an existing server. If two servers report the same name, the later one is stored with a numbered suffix (for example, `oc-micro (2)`). To change how a server is displayed, set an **Alias**. |
| **Alias**                       | A friendly, human-readable name for the server. Hovering over an alias shows the server name. Where it helps to avoid confusion, both are shown as **Alias (Server Name)**.                     |
| **Note**                        | Free text describing the server, such as its purpose or location. When set, it is displayed next to the server name or alias.                                                               |
| **Version**                     | The Duplicati version from the latest backup log, with the same colour and tooltip as on the [dashboard](../dashboard.md#duplicati-server-version). Muted text means the version is current or unknown; yellow means it is outdated. |
| **Web Interface Address (URL)** | The URL of the Duplicati server's web interface. Both `HTTP` and `HTTPS` URLs are supported.                                                                                                 |
| **Status**                      | The result of the last connection test or backup log collection.                                                                                                                             |
| **Actions**                     | Test the connection, open the Duplicati interface, collect backup logs, or set a password. See [Available Actions for each server](#available-actions-for-each-server).                       |

<br/>

:::note
If the Web Interface Address (URL) is not set, the <SvgIcon svgFilename="duplicati_logo.svg" /> button 
is disabled on every page, and the server is not listed in [Duplicati Configuration](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/>.
:::

<br/>

## Set up new server {/* #set-up-new-server */}

Administrators can connect **duplistatus** to a Duplicati server directly from this page. Click **Set up new server** beside **Manage server groups**. The button is also shown when no servers are registered yet, and the empty dashboard links here. You can use the same dialog to update the reporting settings of a server that is already registered.

![Set up new server](../../assets/screen-setup-server-modal.png)

1. In **Select Server**, keep **+ New Server**, or choose a registered server to update its reporting settings.
2. Enter the Duplicati **Hostname** (name or IP address) and **Port** (default `8200`).
3. Enter the Duplicati **Password**. For a registered server that already has a stored password, leave this field empty unless the password has changed.
4. Check the **Duplistatus URL**. It defaults to the `/api/upload` address of this **duplistatus** server, and Duplicati must be able to reach it. If [API keys](api-keys-settings.md) are required, append `?api_key=` followed by an upload-scope key.
5. Optionally, change **Max log lines** (default `500`). Enter `0` for no limit.
6. Keep **Collect backup logs now** turned on to import the existing backup history straight away.
7. Click **Set up server**.

**duplistatus** then connects to Duplicati, writes the HTTP reporting options that match its Duplicati version, and registers the server. It sets `--send-http-log-level=Information` and `--allow-paths-in-log-messages=True`, and configures JSON reporting with either `--send-http-json-urls` or `--send-http-url`. If you prefer to apply these options yourself, see [Duplicati Server Configuration](../../installation/duplicati-server-configuration.md).

On Duplicati 2.4 and later, a fresh installation may not have a `machine-id` yet. In that case, **Set up new server** registers the server under its reported machine name, and replaces this temporary ID when the first backup report arrives. See [Collect Backup Logs](../collect-backup-logs.md#troubleshooting-collection-issues).

## Server groups {/* #server-groups */}

Once at least one group contains a server, the list is shown in the same collapsible groups as Backup Monitoring. Until then, it is a plain list. **Manage server groups**, beside **Collect All**, opens [Server Groups](server-groups-settings.md).

New servers start ungrouped, unless their first report arrives through a [group-scoped upload key](api-keys-settings.md); in that case, they are added directly to that group. If a server is first registered through **Collect Backup Logs**, assign it to the group before using that group's upload key. You can also [filter the dashboard by group](../dashboard.md#server-filtering).

## Available Actions for each server {/* #available-actions-for-each-server */}

| Button                                                                                                      | Description                                                                                         |
|:------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="Test"/>                                                               | Test the connection to the Duplicati server.                                                        |
| <SvgButton svgFilename="duplicati_logo.svg" />                                                              | Open the Duplicati server's web interface in a new browser tab.                                     |
| <IconButton icon="lucide:download" />                                                                       | Collect backup logs from the Duplicati server.                                                      |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; or <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Set or change the password used to collect backup logs. The key icon is shown when a password is set. |

<br/>

:::info[IMPORTANT]

For security, you can only:
- Set a new password for the server
- Remove (delete) the existing password

The password is stored encrypted in the database and is never shown in the user interface.
:::

<br/>

## Available Actions for all servers {/* #available-actions-for-all-servers */}

| Button                                                     | Description                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Save Changes" />                        | Save your changes to the server settings.       |
| <IconButton icon="lucide:fast-forward" label="Test All"/>  | Test the connection to all Duplicati servers.   |
| <IconButton icon="lucide:import" label="Collect All (#)"/> | Collect backup logs from all Duplicati servers. The number shows how many servers will be collected. |
| <IconButton icon="lucide:server-plus" label="Set up new server"/> | Connect to a Duplicati server, apply the HTTP reporting settings, and optionally collect backup logs. Available to administrators only. See [Set up new server](#set-up-new-server). |
| <IconButton icon="lucide:folder-tree" label="Manage server groups"/> | Open [Server Groups](server-groups-settings.md). Available to administrators only. |


<br/>

