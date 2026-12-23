# Operações principais {/* #core-operations */}

## Obter dados do painel (Consolidado) - `/api/dashboard` {/* #get-dashboard-data-consolidated---apidashboard */}
- **Endpoint**: `/api/dashboard`
- **Método**: GET
- **Descrição**: Retorna os resumos e totais de servidores visíveis para o usuário conectado, além do escopo do grupo ativo. Os dados do gráfico são buscados separadamente.
- **Autenticação**: Requer uma sessão autenticada. Nenhum token CSRF é necessário para este GET.
- **Parâmetros de consulta**:
  - `group` (opcional): Um ID de grupo de servidores, `ungrouped`, ou `all`. Omita-o ou use `all` para incluir todos os servidores visíveis para o usuário conectado. Selecionar um grupo nunca expande o acesso ao servidor desse usuário.
- **Resposta**:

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

- **Respostas de erro**:
  - `401`: Sessão autenticada ausente ou inválida
  - `500`: Erro do servidor ao buscar dados do painel
- **Notas**:
  - `groupScope.status` é `all`, `group`, `ungrouped`, ou `unavailable`. Um grupo solicitado ausente ou inacessível retorna `unavailable` com uma lista de servidores vazia e totais zero.
  - `secondsSinceLastBackup` é medido dentro do escopo atual e é `null` quando não contém nenhum backup.
  - Use [dados de gráfico agregados](chart-data-apis.md#get-aggregated-chart-data---apichart-dataaggregated) para gráficos e [resumo externo](external-apis.md) para integrações.

## Obter todos os servidores - `/api/servers` {/* #get-all-servers---apiservers */}
- **Endpoint**: `/api/servers`
- **Método**: GET
- **Descrição**: Lista os servidores visíveis para o usuário conectado. Opcionalmente inclui informações do backup.
- **Autenticação**: Requer uma sessão autenticada. Nenhum token CSRF é necessário para este GET.
- **Parâmetros de consulta**:
  - `includeBackups` (opcional): Defina como `true` para incluir informações do backup para cada servidor
- **Resposta** (sem parâmetros):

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

- **Resposta** (com `includeBackups=true`):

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

- **Respostas de erro**:
  - `401`: Sessão autenticada ausente ou inválida
  - `500`: Erro do servidor ao buscar servidores
- **Notas**:
  - `groupId` e `groupName` são `null` para servidores sem grupo.
  - Quando `includeBackups=true`, retorna combinações de servidor-backup com URLs e status da senha
  - Consolida o endpoint `/api/servers-with-backups` anterior (que foi removido)
  - Usado para fins de seleção, exibição e configuração de servidor
  - Inclui o campo `hasPassword` para indicar se o servidor possui senha armazenada

## Obter detalhes do servidor - `/api/servers/:id` {/* #get-server-details---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Método**: GET
- **Descrição**: Recupera informações sobre um servidor específico. Pode retornar informações básicas do servidor ou informações detalhadas, incluindo backups e dados de gráficos.
- **Autenticação**: Requer sessão válida e token CSRF
- **Parâmetros**:
  - `id`: o identificador do servidor
- **Parâmetros de consulta**:
  - `includeBackups` (opcional): Defina como `true` para incluir dados de backup
  - `includeChartData` (opcional): Defina como `true` para incluir dados de gráficos
- **Resposta** (sem parâmetros):

  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200"
  }
  ```

- **Resposta** (com parâmetros):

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

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `404`: Servidor não encontrado
  - `500`: Erro do servidor ao buscar detalhes do servidor
- **Notas**:
  - Retorna informações básicas do servidor quando nenhum parâmetro de consulta é fornecido
  - Definir `includeBackups` ou `includeChartData` como `true` retorna dados completos do servidor, incluindo backups e chartData
  - Usado para Configurações do servidor e visualizações de Detalhes

## Atualizar servidor - `/api/servers/:id` {/* #update-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Método**: PATCH
- **Descrição**: Atualiza detalhes do servidor, incluindo Alias, Descrição e URL do servidor.
- **Autenticação**: Requer sessão válida e token CSRF
- **Parâmetros**:
  - `id`: o identificador do servidor
- **Corpo da solicitação**:

  ```json
  {
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **Resposta**:

  ```json
  {
    "message": "Server updated successfully",
    "serverId": "server-id",
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `404`: Servidor não encontrado
  - `500`: Erro do servidor durante a atualização
- **Notas**:
  - Atualiza Alias, Descrição e URL do servidor
  - Todos os campos são opcionais
  - Strings vazias são permitidas para todos os campos

## Excluir servidor - `/api/servers/:id` {/* #delete-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Método**: DELETE
- **Descrição**: Exclui um servidor e todos os seus backups associados.
- **Autenticação**: Requer sessão válida e token CSRF
- **Parâmetros**:
  - `id`: o identificador do servidor

- **Resposta**:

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

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `404`: Servidor não encontrado
  - `500`: Erro do servidor durante a exclusão
- **Notas**: 
  - Esta operação é irreversível
  - Todos os dados de backup associados ao servidor serão excluídos permanentemente
  - O registro do servidor em si também será removido
  - Retorna a contagem de backups e servidores excluídos

## Obter dados do servidor com informações de atraso - `/api/detail/:serverId` {/* #get-server-data-with-overdue-info---apidetailserverid */}
- **Endpoint**: `/api/detail/:serverId`
- **Método**: GET
- **Descrição**: Recupera informações detalhadas do servidor, incluindo o status de backup atrasado.
- **Parâmetros**:
  - `serverId`: o identificador do servidor

- **Resposta**:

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

- **Respostas de erro**:
  - `404`: Servidor não encontrado
  - `500`: Erro de servidor ao buscar detalhes do servidor
- **Notas**:
  - Retorna dados do servidor com informações de backup atrasado
  - Inclui detalhes e carimbos de data/hora de backup atrasado
  - Usado para gerenciamento e monitoramento de backup atrasado

## Obter Servidores duplicados - `/api/servers/duplicates` {/* #get-duplicate-servers---apiserversduplicates */}
- **Endpoint**: `/api/servers/duplicates`
- **Método**: GET
- **Descrição**: Recupera uma lista de Servidores duplicados com base no ID da máquina. Servidores duplicados são servidores que compartilham o mesmo ID de máquina, mas são armazenados como registros separados no banco de dados.
- **Autenticação**: Requer sessão válida, token CSRF e acesso de administrador
- **Resposta**:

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

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Acesso de administrador necessário
  - `500`: Erro de servidor ao buscar Servidores duplicados
- **Notas**:
  - Apenas administradores podem acessar este endpoint
  - Retorna grupos de servidores que compartilham o mesmo ID de máquina
  - Cada grupo contém todos os servidores com o mesmo ID de máquina
  - Usado para identificar e Mesclar servidores duplicados
  - Inclui Detalhes do servidor e contagens de Backup para cada duplicata

## Mesclar servidores - `/api/servers/merge` {/* #merge-servers---apiserversmerge */}
- **Endpoint**: `/api/servers/merge`
- **Método**: POST
- **Descrição**: Mescla vários servidores em um servidor de Destino. Todos os backups dos servidores de origem são transferidos para o servidor de Destino, e os servidores de origem são excluídos.
- **Autenticação**: Requer sessão válida, token CSRF e acesso de administrador
- **Corpo da solicitação**:

  ```json
  {
    "oldServerIds": ["server-id-1", "server-id-2"],
    "targetServerId": "server-id-3"
  }
  ```

- **Resposta**:

  ```json
  {
    "success": true,
    "message": "Successfully merged 2 server(s) into target server",
    "backupIdsNormalized": 1
  }
  ```

- **Respostas de erro**:
  - `400`: Corpo da solicitação inválido, campos obrigatórios ausentes ou servidor de Destino está na lista de servidores para mesclar
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Acesso de administrador necessário
  - `500`: Erro de servidor durante a operação de mesclagem
- **Notas**:
  - Apenas administradores podem realizar operações de mesclagem
  - O servidor de Destino não deve estar na lista de servidores para mesclar
  - Todos os backups dos servidores de origem são transferidos para o servidor de Destino
  - Valores duplicados de `backup_id` para o mesmo `backup_name` no servidor mesclado são normalizados para o ID da linha de backup mais recente
  - Servidores de origem são excluídos após a mesclagem bem-sucedida
  - Esta operação é irreversível
  - Usado para consolidar registros de servidores duplicados
  - Valida se oldServerIds é um array não vazio
  - Valida se targetServerId é fornecido e é uma string
