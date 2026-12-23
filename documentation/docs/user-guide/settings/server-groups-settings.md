# Server Groups {/* #server-groups */}

Administrators manage groups on **Settings → Server Groups**. Each server belongs to one group or stays **Ungrouped**. Use groups to filter the dashboard, limit a user or an [API key](api-keys-settings.md), and send backup email or a [Daily Summary](daily-summary-settings.md#group-summaries) to the people responsible for that group.

![Server Groups](../../assets/screen-settings-server-groups.png)

## View and move servers {/* #view-and-move-servers */}

The page lists every group, including empty groups and **Ungrouped**. Expand a group to see and select individual servers. A group checkbox selects every server in that group, even when it’s collapsed. **Select all** selects every server, including ungrouped servers and servers in collapsed groups. **New group** and **Create group** sit on that same row, with a wider gap after **Move selected to…**. A group checkbox shows a mixed mark when only some of its servers are selected.

Drag a server by its handle onto a group header. A collapsed group is still a drop target. Dragging a selected server moves the whole selection. Dragging a server that is not selected moves only that server. Dropping the selection where those servers already belong does nothing. **Move selected to…** is the list of groups. Choosing one opens the same confirmation as a drag. Nothing is written until you confirm, so a wrong group can be cancelled there.

The confirmation lists who gains or loses access, including access to existing backup history, which Daily Summaries change, and whether read API keys gain or lose those servers. The destination group's backup email recipients replace the previous group's recipients. Recipients configured on the server or backup job stay. Nothing is written until you confirm. If the membership changed after the preview, the move is rejected and you review it again.

## Group actions {/* #group-actions */}

Each named group has rename, backup-email, and delete icons beside its name. Deleting a group ungroups its servers and keeps their backup history. Users who were limited to that group see no servers until an administrator assigns access again. An enabled Daily Summary for that group stops, and past deliveries stay. Read and upload API keys created for that group are disabled and are not turned into keys for every server.

**Backup email recipients** is separate from the Daily Summary recipient list. Addresses here are added to eligible backup-result and overdue emails. If an address is already receiving the same alert through the existing notification settings, the group does not add another copy. An empty list changes nothing. NTFY is unchanged.

## Servers page {/* #servers-page */}

**Settings → Servers** lists servers under their group once a group contains a server. **Manage server groups**, next to **Collect All**, opens this page.
