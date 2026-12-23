# Administração {/* #administration */}

## Coletar backups - `/api/backups/collect` {/* #collect-backups---apibackupscollect */}
- **Endpoint**: `/api/backups/collect`
- **Method**: POST
- **Description**: Coleta dados de backup diretamente de um servidor duplicati via sua API. Este endpoint detecta automaticamente o melhor protocolo de conexão (HTTPS com validação SSL, HTTPS com certificados autoassinados ou HTTP como fallback) e conecta-se ao servidor duplicati para recuperar as Informações do backup e processá-las no banco de dados local.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "downloadJson": false
  }
  ```

- **Resposta**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "serverAlias": "My Server",
    "stats": {
      "processed": 5,
      "skipped": 2,
      "errors": 0
    },
    "backupSettings": {
      "added": 2,
      "total": 7
    }
  }
  ```

- **Error Responses**:
  - `400`: Parâmetros de solicitação inválidos ou Falha na conexão
  - `500`: Erro no servidor durante a coleta de backup
- **Notes**: 
  - O endpoint detecta automaticamente o protocolo de conexão ideal (HTTPS → HTTPS com autoassinado → HTTP)
  - As tentativas de detecção de protocolo são feitas na ordem de preferência de segurança
  - Os timeouts de conexão são configuráveis via variáveis de ambiente
  - Registra dados coletados em modo de desenvolvimento para depuração
  - Garante que as Configurações de backup estejam completas para Todos os servidores e backups
  - Usa a Porta Padrão 8200 se não especificada
  - O protocolo detectado e a URL do servidor são armazenados automaticamente no banco de dados
  - `serverAlias` é recuperado do banco de dados e pode estar vazio se nenhum Alias estiver definido
  - O frontend deve usar `serverAlias || serverName` para fins de exibição
  - Suporta métodos de Download de JSON e coleta direta via API

## Limpeza de backups - `/api/backups/cleanup` {/* #cleanup-backups---apibackupscleanup */}
- **Endpoint**: `/api/backups/cleanup`
- **Method**: POST
- **Description**: Exclui dados de backup antigos com base no período de retenção. Este endpoint ajuda a gerenciar o tamanho do banco de dados removendo registros de backup desatualizados enquanto preserva dados recentes e importantes.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "retentionPeriod": "6 months"
  }
  ```

- **Retention Periods**: `"6 months"`, `"1 year"`, `"2 years"`, `"Delete all data"`
- **Response**:

  ```json
  {
    "message": "Successfully deleted 15 old backups",
    "status": 200
  }
  ```

Para a opção "Delete all data":

  ```json
  {
    "message": "Successfully deleted all 15 backups and 3 servers, and cleared configuration settings",
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `400`: Período de retenção inválido especificado
  - `500`: Erro no servidor durante a operação de limpeza com informações detalhadas de erro
- **Notes**: 
  - A operação de limpeza é irreversível
  - Os dados de backup são excluídos permanentemente do banco de dados
  - Os registros da máquina são preservados mesmo se Todos os backups forem excluídos
  - Quando "Delete all data" é selecionado, todas as máquinas e backups são removidos e a configuração é limpa
  - O relatório de erros aprimorado inclui Detalhes e rastreamento de pilha no modo de desenvolvimento
  - Suporta tanto a retenção baseada em tempo quanto a exclusão completa de dados

## Excluir tarefa de backup - `/api/backups/delete-job` {/* #delete-backup-job---apibackupsdelete-job */}
- **Endpoint**: `/api/backups/delete-job`
- **Method**: DELETE
- **Description**: Exclui todos os registros de backup para uma combinação específica de servidor-backup. Este endpoint só está disponível no modo de desenvolvimento.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "serverId": "server-id",
    "backupName": "Backup Name"
  }
  ```

- **Resposta**:

  ```json
  {
    "message": "Successfully deleted 5 backup record(s) for \"Files\" from server \"My Server\"",
    "status": 200,
    "deletedCount": 5,
    "serverName": "My Server",
    "backupName": "Files"
  }
  ```

- **Error Responses**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: A exclusão da tarefa de backup só está disponível no modo de desenvolvimento
  - `400`: ID do servidor e Nome do backup são obrigatórios
  - `404`: Nenhum backup encontrado para excluir
  - `500`: Erro no servidor durante a exclusão com informações detalhadas de erro
- **Notes**: 
  - Esta operação só está disponível no modo de desenvolvimento
  - Esta operação é irreversível
  - Todos os registros de backup para a combinação de servidor-backup especificada serão excluídos permanentemente
  - Retorna a contagem de backups excluídos e informações do servidor
  - Usa o Alias do servidor para exibição se disponível, caso contrário, usa o Nome do servidor

## Sincronizar agendamentos de backup - `/api/backups/sync-schedule` {/* #sync-backup-schedules---apibackupssync-schedule */}
- **Endpoint**: `/api/backups/sync-schedule`
- **Method**: POST
- **Description**: Sincroniza as informações de agendamento de backup de um servidor duplicati. Este endpoint conecta-se ao servidor, recupera informações de agendamento para Todos os backups e atualiza as Configurações de backup locais com detalhes do agendamento, incluindo intervalos de repetição, dias da semana permitidos e Hora do agendamento.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "serverId": "optional-server-id"
  }
  ```

Ou apenas com serverId (usa a Senha armazenada):

  ```json
  {
    "serverId": "server-id"
  }
  ```

Ou com serverId e credenciais atualizadas:

  ```json
  {
    "serverId": "server-id",
    "hostname": "new-hostname.local",
    "port": 8200,
    "password": "new-password"
  }
  ```

- **Resposta**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 5,
      "errors": 0
    }
  }
  ```

Com Erros:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 3,
      "errors": 2
    },
    "errors": [
      "Backup Name 1: Error message",
      "Backup Name 2: Error message"
    ]
  }
  ```

- **Respostas de erro**:
  - `400`: Parâmetros de solicitação inválidos, falta de Nome de host/Senha quando serverId não é fornecido, ou Falha na conexão
  - `404`: Servidor não encontrado (quando serverId é fornecido) ou nenhuma senha armazenada para o servidor
  - `500`: Erro de servidor durante a sincronização de agendamento
- **Notas**: 
  - O endpoint detecta automaticamente o protocolo de conexão ideal (HTTPS → HTTPS com autoassinado → HTTP)
  - Pode ser chamado apenas com serverId para usar credenciais de servidor armazenadas
  - Pode ser chamado com serverId e novas credenciais para atualizar os Detalhes de conexão do servidor
  - Pode ser chamado com Nome de host/Porta/Senha sem serverId para novos Servidores
  - Atualiza as Configurações de backup com informações de agendamento, incluindo:
    - `expectedInterval`: O intervalo de repetição (por exemplo, "Diário", "Semanal", "Mensal")
    - `allowedWeekDays`: Matriz de dias da semana permitidos (0=Domingo, 1=Segunda-feira, etc.)
    - `time`: A Hora agendada para o Backup
  - Processa Todos os backups encontrados no servidor
  - Retorna Estatísticas sobre backups processados e quaisquer Erros encontrados
  - Registra eventos de auditoria para operações de sincronização com Sucesso e com Falha
  - Usa a Porta Padrão 8200 se não especificada

## Configurar servidor - `/api/servers/setup` {/* #set-up-server---apiserverssetup */}
- **Endpoint**: `/api/servers/setup`
- **Método**: POST
- **Descrição**: Conecta-se a um servidor duplicati, aplica as configurações de relatório HTTP que o duplistatus precisa e registra ou atualiza o servidor no banco de dados local.
- **Autenticação**: Requer uma sessão de administrador e um token CSRF
- **Corpo da solicitação**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "duplistatusUrl": "http://duplistatus.local:9666/api/upload",
    "maxLogLines": 500
  }
  ```

Para atualizar um servidor existente, envie `serverId` e omita `password` para reutilizar a senha do duplicati armazenada.
- **Resposta**:

  ```json
  {
    "success": true,
    "serverId": "duplicati-machine-id",
    "serverName": "Server Name",
    "serverAlias": "",
    "serverUrl": "http://duplicati-server.local:8200",
    "requireApiKey": false,
    "appliedSettings": {
      "--send-http-json-urls": "http://duplistatus.local:9666/api/upload",
      "--send-http-log-level": "Information",
      "--send-http-max-log-lines": "500",
      "--allow-paths-in-log-messages": "true"
    }
  }
  ```

- **Respostas de erro**:
  - `400`: Parâmetros de solicitação inválidos ou Senha ausente
  - `401`: Autenticação necessária ou Falha no login do duplicati
  - `403`: Acesso de administrador necessário
  - `404`: Servidor não encontrado
  - `500`: Falha na conexão, atualização de configurações ou verificação
- **Notas**:
  - O duplicati 2.0.9.106 e versões posteriores recebem `--send-http-json-urls`. Versões mais antigas recebem `--send-http-url` e `--send-http-result-output-format=Json`.
  - `--send-http-log-level=Information` é sempre aplicado. `--allow-paths-in-log-messages=true` é aplicado no duplicati 2.4.1.0 e versões posteriores.
  - As Chaves de API na string de consulta na URL do duplistatus são omitidas nos logs de auditoria.
  - A interface do usuário pode Coletar logs de backup após a configuração com `/api/backups/collect`.

## Testar conexão do servidor - `/api/servers/test-connection` {/* #test-server-connection---apiserverstest-connection */}
- **Endpoint**: `/api/servers/test-connection`
- **Método**: POST
- **Descrição**: Testa a conexão com um servidor duplicati para verificar se ele está acessível.
- **Corpo da solicitação**:

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Resposta**:

  ```json
  {
    "success": true,
    "message": "Connection successful"
  }
  ```

- **Respostas de erro**:
  - `400`: Formato de URL inválida ou falta de URL do servidor
  - `500`: Erro de servidor durante o teste de conexão
- **Notas**: 
  - O endpoint valida o formato da URL e testa a conectividade
  - Retorna Sucesso se o servidor responder com um status 401 (esperado para endpoint de login sem credenciais)
  - Testa a conexão com o endpoint de login do servidor duplicati
  - Suporta protocolos HTTP e HTTPS
  - Usa Configurações de tempo limite para teste de conexão

## Obter URL do servidor - `/api/servers/:serverId/server-url` {/* #get-server-url---apiserversserveridserver-url */}
- **Endpoint**: `/api/servers/:serverId/server-url`
- **Método**: GET
- **Descrição**: Recupera a URL do servidor para um servidor específico.
- **Parâmetros**:
  - `serverId`: o identificador do servidor

- **Resposta**:

  ```json
  {
    "serverId": "server-id",
    "server_url": "http://localhost:8200"
  }
  ```

- **Respostas de erro**:
  - `404`: Servidor não encontrado
  - `500`: Erro de servidor
- **Notas**:
  - Retorna a URL do servidor para um servidor específico
  - Usado para gerenciamento de conexão de servidor
  - Retorna uma string vazia se nenhuma URL de servidor estiver definida

## Atualizar URL do servidor - `/api/servers/:serverId/server-url` {/* #update-server-url---apiserversserveridserver-url */}
- **Endpoint**: `/api/servers/:serverId/server-url`
- **Método**: PATCH
- **Descrição**: Atualiza a URL do servidor para um servidor específico.
- **Autenticação**: Requer sessão válida e token CSRF
- **Parâmetros**:
  - `serverId`: o identificador do servidor
- **Corpo da solicitação**:

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Resposta**:

  ```json
  {
    "message": "Server URL updated successfully",
    "serverId": "server-id",
    "serverName": "Server Name",
    "server_url": "http://localhost:8200"
  }
  ```

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `400`: URL inválida
  - `404`: Servidor não encontrado
  - `500`: Erro de servidor durante a atualização
- **Notas**: 
  - O endpoint valida o formato da URL antes de atualizar
  - URLs de servidor vazias ou nulas são permitidas
  - Suporta protocolos HTTP e HTTPS
  - Retorna informações atualizadas do servidor

## Obter Senha do servidor - `/api/servers/:serverId/password` {/* #get-server-password---apiserversserveridpassword */}
- **Endpoint**: `/api/servers/:serverId/password`
- **Método**: GET
- **Descrição**: Recupera um token CSRF para operações de Senha do servidor.
- **Autenticação**: Requer sessão válida
- **Parâmetros**:
  - `serverId`: o identificador do servidor
- **Resposta**:

  ```json
  {
    "csrfToken": "csrf-token-string",
    "serverId": "server-id"
  }
  ```

- **Respostas de erro**:
  - `401`: Sessão inválida ou Expirado
  - `500`: Falha ao gerar token CSRF
- **Notas**:
  - Retorna token CSRF para uso com operações de atualização de Senha
  - A sessão deve ser válida para gerar o token

## Atualizar Senha do servidor - `/api/servers/:serverId/password` {/* #update-server-password---apiserversserveridpassword */}
- **Endpoint**: `/api/servers/:serverId/password`
- **Método**: PATCH
- **Descrição**: Atualiza a Senha para um servidor específico.
- **Autenticação**: Requer sessão válida e token CSRF
- **Parâmetros**:
  - `serverId`: o identificador do servidor
- **Corpo da solicitação**:

  ```json
  {
    "password": "new-password"
  }
  ```

- **Resposta**:

  ```json
  {
    "message": "Password updated successfully",
    "serverId": "server-id"
  }
  ```

- **Respostas de erro**:
  - `400`: A Senha deve ser uma string
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Falha ao atualizar a senha
- **Notas**:
  - A Senha pode ser uma string vazia para Limpar a Senha
  - A Senha é armazenada de forma segura usando o Sistema de gerenciamento de segredos

## Gerenciamento de usuários {/* #user-management */}

### Grupos de servidores - `/api/server-groups` {/* #server-groups---apiserver-groups */}
- **Endpoint**: `/api/server-groups`
- **Método**: GET, POST
- **Descrição**: GET retorna os grupos visíveis para o usuário conectado, incluindo contagens de membros. POST cria um grupo. O Nome tem de 1 a 80 caracteres e é único, ignorando maiúsculas e minúsculas. Um Servidor pertence a um grupo ou a Nenhum.
- **Authentication**: Listar grupos visíveis requer uma sessão autenticada. POST e as rotas de administração relacionadas exigem um administrador; apenas solicitações que alteram o estado exigem um token CSRF.
- **Rotas relacionadas**:
  - `GET`, `PATCH` e `DELETE` `/api/server-groups/:id` leem o impacto da exclusão, renomeiam ou excluem. A exclusão remove os Servidores do grupo, limpa o acesso do Usuário ao grupo sem restaurar o acesso a todos os servidores e encerra o Resumo diário desse grupo. Servidores, Backup e histórico de entrega permanecem
  - `GET /api/server-groups/roster` retorna todos os grupos com seus Destinatários de e-mail de backup e todos os Servidores, incluindo servidores Sem grupo. Requer uma sessão de administrador
  - `GET /api/server-groups/:id/recipients` lê os Endereços de e-mail de backup do grupo. `PUT` os substitui usando uma string `recipients`. Os endereços são separados por vírgula, ponto e vírgula ou nova linha; uma string vazia limpa a lista. Esses destinatários são adicionados a e-mails de backup e atrasados elegíveis e são separados do Resumo diário
  - `POST /api/server-groups/moves/preview` com `{ "serverIds", "groupId" }` visualiza uma movimentação em massa. `groupId` pode ser nulo para Sem grupo. Servidores já no Destino são omitidos. A resposta inclui um `revision` da associação Atual
  - `POST /api/server-groups/moves` com `{ "serverIds", "groupId", "revision" }` confirma essa Visualizar em uma transação. Um `revision` obsoleto retorna `409` e não grava nada
  - `POST /api/server-groups/impact` com `{ "serverId", "groupId" }` visualiza quem ganha ou perde o Acesso ao servidor
  - `PATCH /api/servers/:serverId/group` com `{ "groupId" }` (ou `null` para sem grupo) move um servidor. Isso é separado da atualização de metadados do servidor, que ainda limpa os campos de URL, Alias e Nota omitidos
  - Excluir um grupo também desabilita as Chaves de API de Leitura e Upload vinculadas a ele. O id de grupo armazenado delas é mantido, portanto, elas não podem ser reabilitadas como chaves irrestritas
  - A mesclagem de servidores falha quando o Destino e as origens pertencem a mais de um grupo nomeado

### Listar usuários - `/api/users` {/* #list-users---apiusers */}
- **Endpoint**: `/api/users`
- **Método**: GET
- **Descrição**: Lista todos os usuários com paginação e filtragem de pesquisa (opcional). Retorna informações do usuário, incluindo histórico de login e Status da conta.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Parâmetros de consulta**:
  - `page` (opcional): Número da Página (Padrão: 1)
  - `limit` (opcional): Itens por Página (Padrão: 50)
  - `search` (opcional): Termo de pesquisa para Filtrar por nome de usuário
- **Resposta**:

  ```json
  {
    "users": [
      {
        "id": "user-id",
        "username": "admin",
        "isAdmin": true,
        "accessAllServers": true,
        "accessMode": "all",
        "accessGroupId": null,
        "serverIds": [],
        "mustChangePassword": false,
        "createdAt": "2024-01-01T00:00:00Z",
        "lastLoginAt": "2024-01-15T10:30:00Z",
        "lastLoginIp": "192.168.1.100",
        "failedLoginAttempts": 0,
        "lockedUntil": null,
        "isLocked": false
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 5,
      "totalPages": 1
    }
  }
  ```

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `500`: Erro interno do servidor
- **Notas**:
  - Acessível apenas para usuários Admin
  - Suporta paginação e filtragem de pesquisa
  - Retorna o Status da conta de usuário, incluindo o status de bloqueio

### Criar usuário - `/api/users` {/* #create-user---apiusers */}
- **Endpoint**: `/api/users`
- **Método**: POST
- **Descrição**: Cria uma nova conta de usuário. Pode gerar uma Senha temporária ou usar uma senha fornecida.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Corpo da requisição**:

  ```json
  {
    "username": "newuser",
    "password": "optional-password",
    "isAdmin": false,
    "requirePasswordChange": true,
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- `username`: Obrigatório, deve ter de 3 a 50 caracteres, único
  - `password`: (opcional), se não fornecida, uma Senha temporária segura é gerada
  - `isAdmin`: (opcional), Padrão false. Usuários Admin sempre recebem todos os servidores
  - `requirePasswordChange`: (opcional), Padrão true
  - `accessAllServers`: (opcional), Padrão true. Quando false, `serverIds` é o único conjunto de servidores que o usuário pode ver. Omitir `accessMode` para manter esse comportamento legado
  - `accessMode`: (opcional) `all`, `servers` ou `group`. Os modos são mutuamente exclusivos. Administradores são sempre armazenados como `all`
  - `accessGroupId`: Obrigatório quando `accessMode` é `group`. Grupos desconhecidos são rejeitados. O acesso ao grupo não armazena `serverIds` e segue a associação Atual em cada solicitação
  - `serverIds`: Array (opcional) de ids de servidores existentes. Ids desconhecidos são rejeitados. Ignorado quando o usuário é um Admin ou o acesso é `all`. Rejeitado junto com um grupo
- **Resposta**:

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "newuser",
      "isAdmin": false,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "generated-password-123"
  }
  ```

- `temporaryPassword` é incluído apenas se uma senha foi gerada automaticamente
- **Erros**: 
  - `400`: Formato de nome de usuário inválido, violação da política de senha ou erros de validação
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `409`: Nome de usuário já existe
  - `500`: Erro interno do servidor
- **Notas**:
  - Acessível apenas para usuários Admin
  - O nome de usuário não diferencia maiúsculas de minúsculas e é armazenado em letras minúsculas
  - Se a senha não for fornecida, uma senha segura de 12 caracteres é gerada
  - Senhas temporárias geradas são retornadas apenas uma vez na resposta
  - A criação de usuário é registrada no Log de auditoria

### Atualizar Usuário - `/api/users/:id` {/* #update-user---apiusersid */}
- **Endpoint**: `/api/users/:id`
- **Método**: PATCH
- **Descrição**: Atualiza as informações do usuário, incluindo nome de usuário, status de Admin, requisito de alteração de senha e redefinição de senha.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Parâmetros**:
  - `id`: ID do usuário a ser atualizado
- **Corpo da solicitação**:

  ```json
  {
    "username": "updated-username",
    "isAdmin": true,
    "requirePasswordChange": false,
    "resetPassword": true,
    "password": "optional-custom-password",
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- Todos os campos são opcionais
  - `accessAllServers`, `accessMode`, `accessGroupId` e `serverIds`: Mesmas regras da criação. Promover um usuário a Admin armazena o acesso a Todos os servidores. Rebaixar um Admin reinicia em Todos os servidores, a menos que uma lista Personalizado ou grupo seja enviado na mesma solicitação. Excluir um grupo limpa `accessGroupId` e deixa esse usuário sem nenhum servidor
  - `resetPassword`: Se verdadeiro, define uma nova senha. `password`, quando fornecido, é usado após as verificações de política. Quando `password` é omitido, uma senha temporária é gerada
  - `requirePasswordChange`: Com `resetPassword`, o padrão é verdadeiro. Envie `false` para limpar a flag de obrigatoriedade de alteração de senha
- **Resposta** (com Redefinição de senha):

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "new-temp-password-456"
  }
  ```

- **Resposta** (sem Redefinição de senha):

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": false,
      "accessAllServers": true,
      "serverIds": []
    }
  }
  ```

- **Erros**:
  - `400`: Entrada inválida ou erros de validação
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `404`: Usuário não encontrado
  - `409`: Nome de usuário já existe (se estiver alterando o nome de usuário)
  - `500`: Erro interno do servidor
- **Notas**:
  - Acessível apenas para usuários Admin
  - Alterações de nome de usuário são validadas quanto à exclusividade
  - Uma Redefinição de senha omitida gera uma senha temporária segura de 12 caracteres, retornada uma vez
  - Uma Redefinição de senha fornecida deve atender à política de senha e não é retornada
  - Todas as alterações são registradas no Log de auditoria

### Excluir usuário - `/api/users/:id` {/* #delete-user---apiusersid */}
- **Endpoint**: `/api/users/:id`
- **Método**: DELETE
- **Descrição**: Exclui uma conta de usuário. Impede a exclusão de si mesmo ou da última conta de administrador.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Parâmetros**:
  - `id`: ID do usuário a ser excluído
- **Resposta**:

  ```json
  {
    "success": true,
    "message": "User deleted successfully"
  }
  ```

- **Erros**:
  - `400`: Não é possível excluir a última conta de administrador
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `404`: Usuário não encontrado
  - `500`: Erro interno do servidor
- **Notas**:
  - Acessível apenas para usuários Admin
  - Não é possível excluir sua própria conta
  - Não é possível excluir a última conta de administrador (pelo menos um Admin deve permanecer)
  - A exclusão de usuário é registrada no Log de auditoria
  - Sessões associadas são excluídas automaticamente (em cascata)

## Gerenciamento de Log de auditoria {/* #audit-log-management */}

### Listar Logs de auditoria - `/api/audit-log` {/* #list-audit-logs---apiaudit-log */}
- **Endpoint**: `/api/audit-log`
- **Método**: GET
- **Descrição**: Recupera entradas do Log de auditoria com recursos de filtragem, paginação e pesquisa. Suporta paginação baseada em Página e baseada em deslocamento (offset).
- **Autenticação**: Requer sessão válida e token CSRF (usuário logado obrigatório)
- **Parâmetros de consulta**:
  - `page` (opcional): Número da página para paginação baseada em página
  - `offset` (opcional): Offset para paginação baseada em offset (tem precedência sobre a página)
  - `limit` (opcional): Itens por página (padrão: 50)
  - `startDate` (opcional): Filtrar logs a partir desta data (formato ISO)
  - `endDate` (opcional): Filtrar logs até esta data (formato ISO)
  - `userId` (opcional): Filtrar por ID de usuário
  - `username` (opcional): Filtrar por nome de usuário
  - `action` (opcional): Filtrar por nome da ação
  - `category` (opcional): Filtrar por categoria (`auth`, `user_management`, `config`, `backup`, `server`)
  - `status` (opcional): Filtrar por status (`success`, `failure`, `error`)
- **Resposta**:

  ```json
  {
    "logs": [
      {
        "id": 1,
        "timestamp": "2024-01-15T10:30:00Z",
        "userId": "user-id",
        "username": "admin",
        "action": "login",
        "category": "auth",
        "targetType": "user",
        "targetId": "user-id",
        "status": "success",
        "ipAddress": "192.168.1.100",
        "userAgent": "Mozilla/5.0...",
        "details": {
          "is_admin": true
        },
        "errorMessage": null
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 150,
      "totalPages": 3
    }
  }
  ```

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Erro interno do servidor
- **Notas**:
  - Suporta paginação baseada em página (`page`) e baseada em offset (`offset`)
  - O campo `details` contém JSON analisado com contexto adicional
  - Todas as consultas de log de auditoria são registradas

### Obter Valores de Filtro do Log de Auditoria - `/api/audit-log/filters` {/* #get-audit-log-filter-values---apiaudit-logfilters */}
- **Endpoint**: `/api/audit-log/filters`
- **Método**: GET
- **Descrição**: Recupera valores de filtro exclusivos disponíveis para filtrar logs de auditoria. Retorna todas as ações, categorias e status distintos que existem no banco de dados de log de auditoria. Útil para preencher menus suspensos de filtro na interface.
- **Autenticação**: Requer sessão válida e token CSRF (usuário logado obrigatório)
- **Resposta**:

  ```json
  {
    "actions": [
      "login",
      "logout",
      "user_created",
      "user_updated",
      "config_updated"
    ],
    "categories": [
      "auth",
      "user_management",
      "config",
      "backup",
      "server"
    ],
    "statuses": [
      "success",
      "failure",
      "error"
    ]
  }
  ```

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Erro interno do servidor
- **Notas**:
  - Retorna arrays de valores exclusivos do banco de dados de log de auditoria
  - Os valores são classificados alfabeticamente
  - Arrays vazios são retornados se não houver dados ou em caso de erro
  - Usado pelo Visualizador de Log de Auditoria para preencher menus suspensos de filtro dinamicamente

### Download de Logs de Auditoria - `/api/audit-log/download` {/* #download-audit-logs---apiaudit-logdownload */}
- **Endpoint**: `/api/audit-log/download`
- **Método**: GET
- **Descrição**: Faz o download de logs de auditoria no formato CSV ou JSON com filtragem opcional. Útil para análise externa e relatórios.
- **Autenticação**: Requer sessão válida e token CSRF (usuário logado obrigatório)
- **Parâmetros de consulta**:
  - `format` (opcional): Formato de exportação - `csv` ou `json` (padrão: `csv`)
  - `startDate` (opcional): Filtrar logs a partir desta data (formato ISO)
  - `endDate` (opcional): Filtrar logs até esta data (formato ISO)
  - `userId` (opcional): Filtrar por ID de usuário
  - `username` (opcional): Filtrar por nome de usuário
  - `action` (opcional): Filtrar por nome da ação
  - `category` (opcional): Filtrar por categoria
  - `status` (opcional): Filtrar por status
- **Resposta** (CSV):
  - Content-Type: `text/csv`
  - Content-Disposition: `attachment; filename="audit-log-YYYY-MM-DD.csv"`
  - Arquivo CSV com cabeçalhos: ID, Data/Hora, ID de usuário, Nome de usuário, Ação, Categoria, Tipo de destino, ID de destino, Status, Endereço IP, User Agent, Descrição, Mensagem de erro
- **Resposta** (JSON):
  - Content-Type: `application/json`
  - Content-Disposition: `attachment; filename="audit-log-YYYY-MM-DD.json"`
  - Array JSON de entradas de log de auditoria
- **Respostas de erro**:
  - `400`: Nenhum log para exportar
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Erro interno do servidor
- **Notas**:
  - O limite de exportação é de 10.000 registros
  - O formato CSV escapa caracteres especiais corretamente
  - O campo de descrição no CSV é uma string JSON
  - O nome do arquivo inclui a data atual

### Limpeza de Logs de Auditoria - `/api/audit-log/cleanup` {/* #cleanup-audit-logs---apiaudit-logcleanup */}
- **Endpoint**: `/api/audit-log/cleanup`
- **Método**: POST
- **Descrição**: Aciona manualmente a limpeza de logs de auditoria antigos com base no período de retenção. Suporta modo de simulação (dry-run) para visualizar o que seria excluído.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Corpo da requisição**:

  ```json
  {
    "retentionDays": 90,
    "dryRun": false
  }
  ```

- `retentionDays` (opcional): Substitui os dias de retenção (30-365), caso contrário, usa o valor configurado
  - `dryRun` (opcional): Se ativado, retorna apenas o que seria excluído sem realmente excluir
- **Resposta** (simulação):

  ```json
  {
    "dryRun": true,
    "wouldDeleteCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90,
    "cutoffDate": "2024-01-01"
  }
  ```

- **Resposta** (limpeza real):

  ```json
  {
    "success": true,
    "deletedCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90
  }
  ```

- **Respostas de erro**:
  - `400`: Dias de retenção inválidos (deve ser entre 30 e 365)
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `500`: Erro interno do servidor
- **Notas**:
  - Acessível apenas para usuários Admin
  - A retenção Padrão é de 90 dias se não configurado
  - A operação de limpeza é registrada no Log de auditoria
  - O modo de simulação (dry-run) é útil para visualizar o impacto da limpeza

### Obter Retenção de log de auditoria - `/api/audit-log/retention` {/* #get-audit-log-retention---apiaudit-logretention */}
- **Endpoint**: `/api/audit-log/retention`
- **Método**: GET
- **Descrição**: Recupera a configuração Atual de Retenção de log de auditoria em dias.
- **Autenticação**: Requer sessão válida e token CSRF (não é necessário um usuário logado)
- **Resposta**:

  ```json
  {
    "retentionDays": 90
  }
  ```

- **Respostas de erro**:
  - `500`: Erro interno do servidor
- **Notas**:
  - A retenção Padrão é de 90 dias se não configurado
  - Pode ser acessado sem autenticação (somente Leitura)

### Atualizar Retenção de log de auditoria - `/api/audit-log/retention` {/* #update-audit-log-retention---apiaudit-logretention */}
- **Endpoint**: `/api/audit-log/retention`
- **Método**: PATCH
- **Descrição**: Atualiza o período de Retenção de log de auditoria em dias. Esta configuração determina por quanto tempo os logs de auditoria são mantidos antes da limpeza automática.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Corpo da requisição**:

  ```json
  {
    "retentionDays": 120
  }
  ```

- `retentionDays`: Obrigatório, deve estar entre 30 e 365 dias
- **Resposta**:

  ```json
  {
    "success": true,
    "retentionDays": 120
  }
  ```

- **Respostas de erro**:
  - `400`: Dias de retenção inválidos (deve ser entre 30 e 365)
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `500`: Erro interno do servidor
- **Notas**:
  - Acessível apenas para usuários Admin
  - A alteração de configuração é registrada no Log de auditoria
  - O período de retenção afeta as operações de limpeza automática e manual

## Chaves de API {/* #api-keys */}

### Listar Chaves de API - `/api/api-keys` {/* #list-api-keys---apiapi-keys */}
- **Endpoint**: `/api/api-keys`
- **Método**: GET
- **Descrição**: Lista Todos as Chaves de API. Segredos nunca são retornados; cada chave inclui uma Impressão digital (`Qk7v…3xTa`).
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `500`: Erro interno do servidor

### Criar chave de API - `/api/api-keys` {/* #create-api-key---apiapi-keys */}
- **Endpoint**: `/api/api-keys`
- **Método**: POST
- **Descrição**: Cria uma chave de API com Escopo. O segredo em texto simples é retornado apenas nesta resposta.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Corpo da requisição**:

  ```json
  {
    "name": "Duplicati uploads",
    "scope": "upload",
    "description": "Optional",
    "expiresAt": null,
    "groupId": null
  }
  ```

- `groupId`: Opcional. Omitir ou enviar `null` para Todos os Servidor. Um id de grupo limita esta nova chave de Leitura ou Upload a esse grupo. O limite é fixo na criação.
- **Respostas de erro**:
  - `400`: Nome ausente, Escopo inválido (`upload` ou `read`), ou `groupId` Desconhecido
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `500`: Erro interno do servidor

### Atualizar chave de API - `/api/api-keys/:id` {/* #update-api-key---apiapi-keysid */}
- **Endpoint**: `/api/api-keys/:id`
- **Método**: PATCH
- **Descrição**: Habilita ou desabilita uma chave.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF

### Excluir chave de API - `/api/api-keys/:id` {/* #delete-api-key---apiapi-keysid */}
- **Endpoint**: `/api/api-keys/:id`
- **Método**: DELETE
- **Descrição**: Exclui uma chave. Clientes existentes usando esse segredo perdem o acesso imediatamente.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF

## Gerenciamento de banco de dados {/* #database-management */}

### Backup de banco de dados - `/api/database/backup` {/* #backup-database---apidatabasebackup */}
- **Endpoint**: `/api/database/backup`
- **Método**: GET
- **Descrição**: Cria um Backup do banco de dados no formato binário (.db) ou SQL (.sql). O arquivo de Backup é baixado automaticamente com um nome de arquivo contendo carimbo de data/hora.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Parâmetros de consulta**:
  - `format` (opcional): Formato de backup - `db` (binário) ou `sql` (dump SQL). Padrão: `db`
- **Resposta**:
  - Content-Type: `application/octet-stream` (para .db) ou `text/plain` (para .sql)
  - Content-Disposition: `attachment; filename="duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db"` ou `.sql`
  - Conteúdo de arquivo binário (para .db) ou conteúdo de texto SQL (para .sql)
- **Respostas de erro**:
  - `400`: Formato inválido (deve ser "db" ou "sql")
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `500`: Falha ao criar backup de banco de dados
- **Notas**:
  - Acessível apenas para usuários Admin
  - O formato binário usa o método de backup do SQLite para integridade
  - O formato SQL cria um dump de texto de todo o conteúdo do banco de dados
  - A Data/Hora no nome do arquivo usa o fuso horário local do Servidor
  - A operação de Backup é registrada no Log de auditoria
  - Arquivos temporários são limpos automaticamente após o Download

### Restaurar banco de dados - `/api/database/restore` {/* #restore-database---apidatabaserestore */}
- **Endpoint**: `/api/database/restore`
- **Método**: POST
- **Descrição**: Restaura o banco de dados a partir de um arquivo de backup (formato .db ou .sql). Cria um backup de segurança antes da restauração e limpa todas as sessões após a restauração por segurança.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Corpo da requisição**: FormData com um campo de arquivo chamado `database`
  - O arquivo deve ser `.db`, `.sqlite`, `.sqlite3` (formato binário) ou `.sql` (formato SQL)
  - Tam. do arquivo máximo: 200MB
- **Resposta**:

  ```json
  {
    "success": true,
    "message": "Database restored successfully from DB file",
    "safetyBackupPath": "duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db",
    "requiresReauth": true
  }
  ```

- **Respostas de erro**:
  - `400`: Nenhum arquivo fornecido, Tam. do arquivo excede o limite, formato de arquivo inválido ou falha na Verificar de integridade do banco de dados
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `500`: Falha ao restaurar banco de dados (banco de dados original restaurado a partir do backup de segurança se a restauração falhar)
- **Notas**:
  - Acessível apenas para usuários Admin
  - Cria automaticamente um backup de segurança antes da restauração
  - Suporta formatos binário (.db) e SQL (.sql)
  - Valida a integridade do banco de dados após a restauração
  - Se a restauração falhar, restaura automaticamente a partir do backup de segurança
  - Todas as sessões são limpas após uma restauração bem-sucedida por segurança
  - Retorna `requiresReauth: true` para indicar que o Usuário precisa Entrar novamente
  - A operação de restauração é registrada no Log de auditoria
  - Para o formato SQL, valida o conteúdo SQL antes da execução
  - A conexão com o banco de dados é reinicializada após a restauração
  - Todos os caches são invalidados após a restauração

## Data/Hora de backup {/* #backup-timestamps */}

### Obter Últ. backup Data/Hora - `/api/backups/last-timestamps` {/* #get-last-backup-timestamps---apibackupslast-timestamps */}
- **Endpoint**: `/api/backups/last-timestamps`
- **Método**: GET
- **Descrição**: Recupera a Data/Hora do Últ. backup para cada combinação de Servidor-backup. Retorna um mapa para consulta fácil.
- **Autenticação**: Requer sessão válida e token CSRF
- **Resposta**:

  ```json
  {
    "timestamps": {
      "server-id-1:Backup Name 1": "2024-03-20T10:00:00Z",
      "server-id-1:Backup Name 2": "2024-03-20T11:00:00Z",
      "server-id-2:Backup Name 1": "2024-03-20T12:00:00Z"
    },
    "raw": [
      {
        "server_name": "Server Name",
        "server_id": "server-id-1",
        "backup_name": "Backup Name 1",
        "date": "2024-03-20T10:00:00Z"
      }
    ]
  }
  ```

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Falha ao buscar Data/Hora do Últ. backup
- **Notas**:
  - Retorna um mapa (para consulta fácil por `server_id:backup_name`) e formato de array bruto
  - Inclui cabeçalhos de controle de cache para evitar cache
  - Útil para rastrear horários de Últ. backup em todas as combinações de Servidor-backup
  - Data/Hora estão no formato ISO

## Gerenciamento de Logs do aplicativo {/* #application-logs-management */}

### Obter Logs do aplicativo - `/api/application-logs` {/* #get-application-logs---apiapplication-logs */}
- **Endpoint**: `/api/application-logs`
- **Método**: GET
- **Descrição**: Recupera entradas de Logs do aplicativo a partir de arquivos de log. Suporta leitura de arquivos de log atuais e rotacionados com funcionalidade de tail.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Parâmetros de consulta**:
  - `file` (opcional): Nome do arquivo de log para ler - `application.log`, `application.log.1`, `application.log.2`, etc. Se não fornecido, retorna a lista de Arquivos disponíveis
  - `tail` (opcional): Número de linhas para retornar do final do arquivo (padrão: 1000, min: 1, max: 10000)
- **Resposta** (com parâmetro de arquivo):

  ```json
  {
    "logs": "log content as string...",
    "fileSize": 1024000,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 5000,
    "currentFile": "application.log",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **Resposta** (sem parâmetro de arquivo):

  ```json
  {
    "logs": "",
    "fileSize": 0,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 0,
    "currentFile": "",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **Respostas de erro**:
  - `400`: Parâmetro tail inválido (deve ser 1-10000) ou formato de parâmetro de arquivo inválido
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `404`: Arquivo de log não encontrado
  - `500`: Falha ao ler o arquivo de log
- **Notas**:
  - Acessível apenas para usuários Admin
  - Suporta a leitura do arquivo de log Atual e arquivos de log rotacionados (até 10 arquivos rotacionados)
  - Retorna as últimas N linhas (tail) do arquivo de log especificado
  - O Nome do arquivo de log é determinado pela variável de ambiente (Padrão: `application.log`)
  - Retorna uma lista de Arquivos de log disponíveis quando o parâmetro de arquivo não é fornecido
  - Os nomes dos arquivos são validados para evitar ataques de travessia de diretório
  - Os arquivos rotacionados são numerados sequencialmente (`.1`, `.2`, etc.)

### Exportar Logs do aplicativo - `/api/application-logs/export` {/* #export-application-logs---apiapplication-logsexport */}
- **Endpoint**: `/api/application-logs/export`
- **Método**: GET
- **Descrição**: Exporta entradas de log do aplicativo em formato de texto filtrado. Suporta filtragem por nível de log e string de Pesquisar.
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
- **Parâmetros de consulta**:
  - `file` (obrigatório): Nome do arquivo de log para exportar - `application.log`, `application.log.1`, `application.log.2`, etc.
  - `logLevels` (opcional): Lista separada por vírgulas de níveis de log para incluir - `INFO`, `WARN`, `ERROR` (Padrão: `INFO,WARN,ERROR`)
  - `search` (opcional): String de Pesquisar para filtrar linhas de log (insensível a maiúsculas/minúsculas)
- **Resposta**:
  - Content-Type: `text/plain`
  - Content-Disposition: `attachment; filename="duplistatus-logs-YYYY-MM-DDTHH-MM-SS.txt"`
  - Conteúdo de log filtrado como Texto sem formatação
- **Respostas de erro**:
  - `400`: O parâmetro de arquivo é obrigatório ou o formato do parâmetro de arquivo é inválido
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `403`: Proibido - Privilégios de Admin necessários
  - `500`: Falha ao exportar logs
- **Notas**:
  - Acessível apenas para usuários Admin
  - Exporta entradas de log filtradas com base no nível de log e critérios de Pesquisar
  - Suporta filtragem por níveis de log: `INFO`, `WARN`, `ERROR`
  - A filtragem por string de Pesquisar é insensível a maiúsculas/minúsculas
  - Linhas vazias são filtradas automaticamente
  - O Nome do arquivo de log é determinado pela variável de ambiente (Padrão: `application.log`)
  - Os nomes dos arquivos são validados para evitar ataques de travessia de diretório
  - O arquivo exportado inclui Data/Hora no nome do arquivo
  - Útil para análise externa e solução de problemas
