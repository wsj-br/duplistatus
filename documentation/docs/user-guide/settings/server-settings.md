

# Server {/* #server */}

You can configure an alternative name (alias) for your servers, a note to describe its function and the web addresses of your Duplicati Servers here.

![server settings](../../assets/screen-settings-server.png)

| Setting                         | Description                                                                                                                                                                                  |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Server Name**                 | Server name configured in the Duplicati server. A <IIcon2 icon="lucide:key-round" color="#42A5F5"/> will appear if a password is set for the server. The name follows the `--machine-name` reported in backup logs and is updated when it changes in Duplicati; [collecting backup logs](../collect-backup-logs.md#how-the-collection-process-works) does not rename an existing server. When two servers report the same name, the later one is stored with a numbered suffix (for example `oc-micro (2)`). Use the **Alias** to change how the server is displayed. |
| **Alias**                       | A nickname or human-readable name of your server. When hovering over an alias it will show its name; in some cases to make it clear it will display the alias and the name between brackets. |
| **Note**                        | Free text to describe the server functionality, installation place, or any other information. When configured, it will be displayed next to the name or alias of the server.                 |
| **Version**                     | The Duplicati version from the latest backup log, with the same colour and tooltip as the [dashboard](../dashboard.md#duplicati-server-version). Muted text is current or unavailable; warning yellow is outdated. |
| **Web Interface Address (URL)** | Configure the URL to access the Duplicati Server's UI. Both `HTTP` and `HTTPS` URLs are supported.                                                                                           |
| **Status**                      | Display the test or collect backup logs results                                                                                                                                              |
| **Actions**                     | You can test, open Duplicati interface, collect logs and set a password, see below for more details.                                                                                         |

<br/>
:::note
If the Web Interface Address (URL) is not configured, the <SvgIcon svgFilename="duplicati_logo.svg" /> button 
will be disabled in all pages and the server will not be shown in [Duplicati Configuration](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/>  list.
:::

<br/>

## Server groups {/* #server-groups */}

Above the server list, **Groups** creates a named group, renames it, or deletes it. Each server belongs to one group or stays **Ungrouped**. Newly discovered servers start ungrouped. The group name is shown beside the server, and **Change group** moves that one server. Before a move or a deletion, the dialog lists users who will gain or lose access and any enabled group summary that will change.

Deleting a group does not delete servers, backups, or Daily Summary delivery history. Those servers become ungrouped. Users who were limited to that group see no servers until an administrator assigns access again. An enabled summary for that group is retired.

The dashboard can filter by these groups. See [Server filtering](../dashboard.md#server-filtering).

## Available Actions for each server {/* #available-actions-for-each-server */}

| Button                                                                                                      | Description                                                             |
|:------------------------------------------------------------------------------------------------------------|:------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="Test"/>                                                               | Test the connection to the Duplicati server.                            |
| <SvgButton svgFilename="duplicati_logo.svg" />                                                              | Open the Duplicati server's web interface in a new browser tab.         |
| <IconButton icon="lucide:download" />                                                                       | Collect backup logs from the Duplicati server.                          |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; or <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Change or set a password for the Duplicati server to collected backups. |

<br/>

:::info[IMPORTANT]

To protect your security, you can only perform the following actions:
- Set a password for the server
- Remove (delete) the password entirely
 
The password is stored encrypted in the database and is never displayed in the user interface.
:::

<br/>

## Available Actions for all servers {/* #available-actions-for-all-servers */}

| Button                                                     | Description                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Save Changes" />                        | Save the changes made to the server settings.   |
| <IconButton icon="lucide:fast-forward" label="Test All"/>  | Test the connection to all Duplicati servers.   |
| <IconButton icon="lucide:import" label="Collect All (#)"/> | Collect backup logs from all Duplicati servers. |

<br/>

