

# Core Operations {/* #core-operations */}

## Get Dashboard Data (Consolidated) - `/api/dashboard` {/* #get-dashboard-data-consolidated---apidashboard */}
- **Endpoint**: `/api/dashboard`
- **Method**: GET
- **Description**: Returns the server summaries and totals visible to the signed-in user, plus the active group scope. Chart data is fetched separately.
- **Authentication**: Requires an authenticated session. No CSRF token is needed for this GET.
- **Query Parameters**:
  - `group` (optional): A server group ID, `ungrouped`, or `all`. Omit it or use `all` to include all servers visible to the signed-in user. Selecting a group never expands that user's server access.
- **Response**:
  ```json
  {
    "serversSummary": [
      {
        "id": "server-id",
        "name": "Server Name",
        "server_url": "https://duplicati.example.com",
        "alias": "",
        "note": "",
        "groupId": "group-id",
        "groupName": "Office",
        "hasPassword": false,
        "backupInfo": [
          {
            "name": "Backup Name",
            "lastBackupDate": "2024-03-20T10:00:00Z",
            "lastBackupId": "backup-id",
            "lastBackupStatus": "Success",
            "lastBackupDuration": "00:38:31",
            "lastBackupListCount": 1,
            "backupCount": 15,
            "statusHistory": ["Warning", "Success"],
            "fileCount": 1500,
            "fileSize": 126089687807,
            "storageSize": 43346796938,
            "uploadedSize": 2397229507,
            "warnings": 0,
            "errors": 0,
            "isBackupOverdue": false,
            "notificationEvent": "warnings",
            "expectedBackupDate": "2024-03-21T10:00:00Z",
            "expectedBackupElapsed": "22 hours",
            "lastNotificationSent": "N/A",
            "availableBackups": ["2024-03-20T10:00:00Z"],
            "duplicatiVersion": {
              "raw": "2.4.0.0",
              "versionNumber": "2.4.0.0",
              "channel": null,
              "latestVersionNumber": null,
              "comparison": "unavailable"
            }
          }
        ],
        "totalBackupCount": 15,
        "totalStorageSize": 43346796938,
        "totalFileCount": 1500,
        "totalFileSize": 126089687807,
        "totalUploadedSize": 2397229507,
        "haveOverdueBackups": false,
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastBackupStatus": "Success",
        "lastBackupDuration": "00:38:31",
        "lastBackupListCount": 1,
        "lastBackupName": "Backup Name",
        "lastBackupId": "backup-id",
        "lastOverdueCheck": "2024-03-20T12:00:00Z",
        "backupNames": ["Backup Name"],
        "backendVersion": "2.4.0.0",
        "duplicatiVersion": {
          "raw": "2.4.0.0",
          "versionNumber": "2.4.0.0",
          "channel": null,
          "latestVersionNumber": null,
          "comparison": "unavailable"
        }
      }
    ],
    "overallSummary": {
      "totalServers": 1,
      "totalBackups": 1,
      "totalBackupsRuns": 15,
      "totalUploadedSize": 2397229507,
      "totalStorageUsed": 43346796938,
      "totalBackupSize": 126089687807,
      "overdueBackupsCount": 0,
      "secondsSinceLastBackup": 7200
    },
    "groupScope": {
      "status": "group",
      "groupId": "group-id",
      "groupName": "Office"
    }
  }
  ```
- **Error Responses**:
  - `401`: Missing or invalid authenticated session
  - `500`: Server error fetching dashboard data
- **Notes**:
  - `groupScope.status` is `all`, `group`, `ungrouped`, or `unavailable`. A missing or inaccessible requested group returns `unavailable` with an empty server list and zero totals.
  - `secondsSinceLastBackup` is measured within the current scope and is `null` when it contains no backup.
  - Use [aggregated chart data](chart-data-apis.md#get-aggregated-chart-data---apichart-dataaggregated) for charts and [external summary](external-apis.md) for integrations.

## Get All Servers - `/api/servers` {/* #get-all-servers---apiservers */}
- **Endpoint**: `/api/servers`
- **Method**: GET
- **Description**: Lists the servers visible to the signed-in user. Optionally includes backup information.
- **Authentication**: Requires an authenticated session. No CSRF token is needed for this GET.
- **Query Parameters**:
  - `includeBackups` (optional): Set to `true` to include backup information for each server
- **Response** (without parameters):
  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "groupId": "group-id",
      "groupName": "Office"
    }
  ]
  ```
- **Response** (with `includeBackups=true`):
  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "backupName": "Backup Name",
      "server_url": "http://localhost:8200",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "groupId": "group-id",
      "groupName": "Office",
      "hasPassword": true
    }
  ]
  ```
- **Error Responses**:
  - `401`: Missing or invalid authenticated session
  - `500`: Server error fetching servers
- **Notes**:
  - `groupId` and `groupName` are `null` for ungrouped servers.
  - When `includeBackups=true`, returns server-backup combinations with URLs and password status
  - Consolidates the previous `/api/servers-with-backups` endpoint (which has been removed)
  - Used for server selection, display, and configuration purposes
  - Includes `hasPassword` field to indicate if server has stored password

## Get Server Details - `/api/servers/:id` {/* #get-server-details---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Method**: GET
- **Description**: Retrieves information about a specific server. Can return basic server info or detailed information including backups and chart data.
- **Authentication**: Requires valid session and CSRF token
- **Parameters**:
  - `id`: the server identifier
- **Query Parameters**:
  - `includeBackups` (optional): Set to `true` to include backup data
  - `includeChartData` (optional): Set to `true` to include chart data
- **Response** (without parameters):
  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200"
  }
  ```
- **Response** (with parameters):
  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200",
    "backups": [
      { ... }
    ],
    "chartData": [
      { ... }
    ]
  }
  ```
- **Error Responses**:
  - `401`: Unauthorized - Invalid session or CSRF token
  - `404`: Server not found
  - `500`: Server error fetching server details
- **Notes**:
  - Returns basic server information when no query parameters are provided
  - Setting either `includeBackups` or `includeChartData` to `true` returns full server data including backups and chartData
  - Used for server settings and detail views

## Update Server - `/api/servers/:id` {/* #update-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Method**: PATCH
- **Description**: Updates server details including alias, note, and server URL.
- **Authentication**: Requires valid session and CSRF token
- **Parameters**:
  - `id`: the server identifier
- **Request Body**:
  ```json
  {
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```
- **Response**:
  ```json
  {
    "message": "Server updated successfully",
    "serverId": "server-id",
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```
- **Error Responses**:
  - `401`: Unauthorized - Invalid session or CSRF token
  - `404`: Server not found
  - `500`: Server error during update
- **Notes**:
  - Updates server alias, note, and server URL
  - All fields are optional
  - Empty strings are allowed for all fields

## Delete Server - `/api/servers/:id` {/* #delete-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Method**: DELETE
- **Description**: Deletes a server and all its associated backups.
- **Authentication**: Requires valid session and CSRF token
- **Parameters**:
  - `id`: the server identifier

- **Response**:
  ```json
  {
    "message": "Successfully deleted server and 15 backups",
    "status": 200,
    "changes": {
      "backupChanges": 15,
      "serverChanges": 1
    }
  }
  ```
- **Error Responses**:
  - `401`: Unauthorized - Invalid session or CSRF token
  - `404`: Server not found
  - `500`: Server error during deletion
- **Notes**: 
  - This operation is irreversible
  - All backup data associated with the server will be permanently deleted
  - The server record itself will also be removed
  - Returns count of deleted backups and servers

## Get Server Data with Overdue Info - `/api/detail/:serverId` {/* #get-server-data-with-overdue-info---apidetailserverid */}
- **Endpoint**: `/api/detail/:serverId`
- **Method**: GET
- **Description**: Retrieves detailed server information including overdue backup status.
- **Parameters**:
  - `serverId`: the server identifier

- **Response**:
  ```json
  {
    "server": {
      "id": "server-id",
      "name": "Server Name",
      "backups": [...]
    },
    "overdueBackups": [
      {
        "serverName": "Server Name",
        "backupName": "Backup Name",
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastNotificationSent": "2024-03-20T12:00:00Z",
        "notificationEvent": "all",
        "expectedBackupDate": "2024-03-21T10:00:00Z",
        "expectedBackupElapsed": "2 hours ago"
      }
    ],
    "lastOverdueCheck": "2024-03-20T12:00:00Z"
  }
  ```
- **Error Responses**:
  - `404`: Server not found
  - `500`: Server error fetching server details
- **Notes**:
  - Returns server data with overdue backup information
  - Includes overdue backup details and timestamps
  - Used for overdue backup management and monitoring

## Get Duplicate Servers - `/api/servers/duplicates` {/* #get-duplicate-servers---apiserversduplicates */}
- **Endpoint**: `/api/servers/duplicates`
- **Method**: GET
- **Description**: Retrieves a list of duplicate servers based on machine ID. Duplicate servers are servers that share the same machine ID but are stored as separate records in the database.
- **Authentication**: Requires valid session, CSRF token, and administrator access
- **Response**:
  ```json
  [
    {
      "machineId": "machine-id-123",
      "servers": [
        {
          "id": "server-id-1",
          "name": "Server Name 1",
          "alias": "Server Alias 1",
          "server_url": "http://localhost:8200",
          "backupCount": 5
        },
        {
          "id": "server-id-2",
          "name": "Server Name 2",
          "alias": "Server Alias 2",
          "server_url": "http://localhost:8200",
          "backupCount": 3
        }
      ]
    }
  ]
  ```
- **Error Responses**:
  - `401`: Unauthorized - Invalid session or CSRF token
  - `403`: Administrator access required
  - `500`: Server error fetching duplicate servers
- **Notes**:
  - Only administrators can access this endpoint
  - Returns groups of servers that share the same machine ID
  - Each group contains all servers with the same machine ID
  - Used for identifying and merging duplicate server records
  - Includes server details and backup counts for each duplicate

## Merge Servers - `/api/servers/merge` {/* #merge-servers---apiserversmerge */}
- **Endpoint**: `/api/servers/merge`
- **Method**: POST
- **Description**: Merges multiple servers into a target server. All backups from the source servers are transferred to the target server, and the source servers are deleted.
- **Authentication**: Requires valid session, CSRF token, and administrator access
- **Request Body**:
  ```json
  {
    "oldServerIds": ["server-id-1", "server-id-2"],
    "targetServerId": "server-id-3"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Successfully merged 2 server(s) into target server",
    "backupIdsNormalized": 1
  }
  ```
- **Error Responses**:
  - `400`: Invalid request body, missing required fields, or target server is in the list of servers to merge
  - `401`: Unauthorized - Invalid session or CSRF token
  - `403`: Administrator access required
  - `500`: Server error during merge operation
- **Notes**:
  - Only administrators can perform merge operations
  - The target server must not be in the list of servers to merge
  - All backups from source servers are transferred to the target server
  - Duplicate `backup_id` values for the same `backup_name` on the merged server are normalized to the ID from the most recent backup row
  - Source servers are deleted after successful merge
  - This operation is irreversible
  - Used for consolidating duplicate server records
  - Validates that oldServerIds is a non-empty array
  - Validates that targetServerId is provided and is a string
