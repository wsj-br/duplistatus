# Autenticação e Segurança {/* #authentication--security */}

A API usa uma combinação de autenticação baseada em sessão e proteção CSRF para todas as operações de escrita no banco de dados para evitar acesso não autorizado e possíveis ataques de negação de serviço. APIs externas usadas pelo duplicati e Homepage permanecem isentas de CSRF. Elas podem, opcionalmente, exigir uma chave de API com escopo e/ou uma Lista de permissão de IP (ambas Desativado por Padrão). `/api/upload` também possui um limite de tamanho de corpo e limite de taxa configuráveis.

## Autenticação Baseada em Sessão {/* #session-based-authentication */}

Endpoints protegidos exigem um cookie de sessão válido e um token CSRF. O sistema de sessão fornece autenticação segura para todas as operações protegidas.

### Gerenciamento de Sessão {/* #session-management */}
1. **Criar Sessão**: POST para `/api/session` para criar uma nova sessão
2. **Obter Token CSRF**: GET `/api/csrf` para obter um token CSRF para a sessão
3. **Incluir nas Requisições**: Envie o cookie de sessão e o token CSRF com as requisições protegidas
4. **Validar Sessão**: GET `/api/session` para Verificar se a sessão ainda é válida
5. **Excluir Sessão**: DELETE `/api/session` para sair e Limpar a sessão

### Proteção CSRF {/* #csrf-protection */}
Todas as operações que alteram o estado exigem um token CSRF válido que corresponda à sessão Atual. O token CSRF deve ser incluído no cabeçalho `X-CSRF-Token` para endpoints protegidos.

### Endpoints Protegidos {/* #protected-endpoints */}
Todos os endpoints que modificam dados do banco de dados exigem autenticação de sessão e token CSRF:

- **Gerenciamento de Servidor**: `/api/servers/:id` (PATCH, DELETE), `/api/servers/:id/server-url` (PATCH), `/api/servers/:id/password` (PATCH, GET)
- **Configurações**: `/api/configuration/email` (GET, POST, DELETE), `/api/configuration/unified` (GET), `/api/configuration/ntfy` (GET), `/api/configuration/notifications` (GET, POST), `/api/configuration/backup-settings` (POST), `/api/configuration/templates` (POST), `/api/configuration/overdue-tolerance` (GET, POST), `/api/configuration/daily-summary` (GET, POST), `/api/configuration/daily-summary/send` (POST), `/api/configuration/daily-summary/retry` (POST), `/api/configuration/daily-summary/preview` (POST)
- **Sistema de Notificação**: `/api/notifications/test` (POST), `/api/notifications/preview` (POST), `/api/notification-channel-alerts` (GET, POST) - Admin necessário; POST também exige um token CSRF
- **Configuração de Cron**: `/api/cron-config` (GET, POST)
- **Proxy de Cron**: `/api/cron/*` (GET, POST) - faz proxy de requisições para o serviço de cron. POST exige um Admin. O processo de cron vincula-se a `127.0.0.1` por Padrão; a mutação de rotas do serviço de cron exige `X-Cron-Service-Secret` Quando `CRON_SERVICE_SECRET` está definido.
- **Gerenciamento de Sessão**: `/api/session` (POST, GET, DELETE), `/api/csrf` (GET)
- **Dados de Gráfico**: `/api/chart-data/*` (GET)
- **Dashboard**: `/api/dashboard` (GET)
- **Detalhes do Servidor**: `/api/servers` (GET), `/api/servers/:id` (GET), `/api/detail/:serverId` (GET)
- **Log de auditoria**: `/api/audit-log` (GET), `/api/audit-log/download` (GET), `/api/audit-log/filters` (GET), `/api/audit-log/retention` (PATCH), `/api/audit-log/cleanup` (POST) - Admin necessário para operações de escrita
- **Gerenciamento de usuários**: `/api/users` (GET, POST, PATCH, DELETE) - Admin necessário
- **Gerenciamento de Banco de Dados**: `/api/database/backup` (GET), `/api/database/restore` (POST) - Admin necessário
- **Logs do aplicativo**: `/api/application-logs` (GET), `/api/application-logs/export` (GET) - Admin necessário
- **Coleção de Backup**: `/api/backups/collect` (POST) - exige sessão e token CSRF
- **Sincronização de Agendamento de Backup**: `/api/backups/sync-schedule` (POST) - exige sessão e token CSRF
- **Verificar atrasado**: `/api/notifications/check-overdue` (POST) - exige sessão e token CSRF
- **Limpar Timestamps de atrasado**: `/api/notifications/clear-overdue-timestamps` (POST) - exige sessão e token CSRF

### Endpoints Externos {/* #external-endpoints */}
Essas rotas não usam cookies de sessão ou CSRF. A autenticação é opcional e configurada em Configurações:

- `/api/upload` - Uploads de dados de Backup do duplicati (chave com escopo de upload, limites de tamanho e taxa)
- `/api/lastbackup/:serverId` - Status do Backup mais recente (chave com escopo de Leitura)
- `/api/lastbackups/:serverId` - Status dos Backups mais recentes (chave com escopo de Leitura)
- `/api/summary` - Dados de resumo geral (chave com escopo de Leitura)
- `/api/health` - Endpoint de Verificar de integridade (Nunca usa chave; sonda SQLite leve; limite de taxa por IP)
- `/api/ping` - Sonda de conectividade (Nunca usa chave; limite de taxa por IP)

Quando **Require API keys** está Desativado, as quatro primeiras rotas aceitam requisições com ou sem uma chave: uma chave válida com escopo correspondente é registrada; uma chave incorreta é ignorada. Quando a chave está Ativado, elas retornam `401` sem uma chave válida e `403` Quando o escopo da chave não corresponde. `/api/health` e `/api/ping` Nunca usam chaves. Veja [Chaves de API](../user-guide/settings/api-keys-settings.md) e [Lista de permissão de IP](../user-guide/settings/ip-allowlist-settings.md).

### Exemplo de Usos (Sessão + CSRF) {/* #usage-example-session--csrf */}

```typescript
// 1. Create session
const sessionResponse = await fetch('/api/session', { method: 'POST' });
const { sessionId } = await sessionResponse.json();

// 2. Get CSRF token
const csrfResponse = await fetch('/api/csrf', {
  headers: { 'Cookie': `session=${sessionId}` }
});
const { csrfToken } = await csrfResponse.json();

// 3. Make protected request
const response = await fetch('/api/servers/server-id', {
  method: 'PATCH',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': csrfToken,
    'Cookie': `session=${sessionId}`
  },
  body: JSON.stringify({
    alias: 'Updated Server Name',
    note: 'Updated notes'
  })
});
```

## Endpoints de Autenticação {/* #authentication-endpoints */}

### Login - `/api/auth/login` {/* #login---apiauthlogin */}
- **Endpoint**: `/api/auth/login`
- **Method**: POST
- **Description**: Autentica um usuário e cria uma sessão. Suporta bloqueio de conta após tentativas com falha e requisitos de alteração de senha.
- **Authentication**: Requer sessão válida e token CSRF (mas nenhum usuário logado)
- **Request Body**:

  ```json
  {
    "username": "admin",
    "password": "password123"
  }
  ```

- **Response** (sucesso):

  ```json
  {
    "success": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "keyChanged": false
  }
  ```

- **Error Responses**: Todos os erros de resposta incluem `error` (mensagem em inglês) e `errorCode` (código estável para tradução no lado do cliente).
  - `400`: Nome de usuário ou senha ausentes — `errorCode: "REQUIRED_CREDENTIALS"`
  - `401`: Nome de usuário ou senha inválidos — `errorCode: "INVALID_CREDENTIALS"`
  - `403`: Conta bloqueada devido a muitas tentativas de login com falha — `errorCode: "ACCOUNT_LOCKED"` (inclui `lockedUntil`, `minutesRemaining`)
  - `500`: Erro interno do servidor — `errorCode: "INTERNAL_ERROR"`
  - `503`: Banco de dados não está pronto — `errorCode: "DATABASE_NOT_READY"`
- **Notes**:
  - A conta é bloqueada após 5 tentativas de login com falha por 15 minutos
  - Tentativas de login com falha são rastreadas e registradas
  - O cookie de sessão é definido automaticamente na resposta
  - Se o usuário tiver a flag `mustChangePassword` definida, ele deve ser redirecionado para a página de alteração de senha
  - Todas as tentativas de login (bem-sucedidas e com falha) são registradas no Log de auditoria

### Logout - `/api/auth/logout` {/* #logout---apiauthlogout */}
- **Endpoint**: `/api/auth/logout`
- **Method**: POST
- **Description**: Desconecta o usuário atual e destrói sua sessão.
- **Authentication**: Requer sessão válida e token CSRF
- **Response** (sucesso):

  ```json
  {
    "success": true,
    "message": "Logged out successfully",
    "successCode": "LOGGED_OUT"
  }
  ```

- **Error Responses**: Incluem `error` e `errorCode` para tradução no lado do cliente.
  - `400`: Nenhuma sessão ativa — `errorCode: "NO_ACTIVE_SESSION"`
  - `500`: Erro interno do servidor — `errorCode: "INTERNAL_ERROR"`
- **Notes**:
  - O cookie de sessão é limpo na resposta
  - O logout é registrado no Log de auditoria
  - A sessão é invalidada imediatamente

### Get Current User - `/api/auth/me` {/* #get-current-user---apiauthme */}
- **Endpoint**: `/api/auth/me`
- **Method**: GET
- **Description**: Retorna as informações do usuário autenticado atual ou indica se nenhum usuário está logado.
- **Authentication**: Requer sessão válida (mas não requer usuário logado)
- **Response** (autenticado):

  ```json
  {
    "authenticated": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    }
  }
  ```

- **Response** (não autenticado):

  ```json
  {
    "authenticated": false,
    "user": null
  }
  ```

- **Error Responses**: Incluem `error` e `errorCode` para tradução no lado do cliente.
  - `500`: Erro interno do servidor — `errorCode: "INTERNAL_ERROR"`
- **Notes**:
  - Pode ser chamado sem um usuário logado (retorna `authenticated: false`)
  - Útil para verificar o status de autenticação no carregamento da página

### Alterar senha - `/api/auth/change-password` {/* #change-password---apiauthchange-password */}
- **Endpoint**: `/api/auth/change-password`
- **Método**: POST
- **Descrição**: Altera a senha do usuário autenticado atual. Se `mustChangePassword` estiver definido, a verificação da senha atual é ignorada.
- **Authentication**: Requer sessão válida e token CSRF (requer usuário logado)
- **Request Body**:

  ```json
  {
    "currentPassword": "old-password",
    "newPassword": "new-secure-password"
  }
  ```

- `currentPassword`: Opcional se `mustChangePassword` for verdadeiro, obrigatório caso contrário
  - `newPassword`: Obrigatório, deve atender aos requisitos da política de senha
- **Response** (sucesso):

  ```json
  {
    "success": true,
    "message": "Password changed successfully",
    "successCode": "PASSWORD_CHANGED"
  }
  ```

- **Error Responses**: Incluem `error` e `errorCode` para tradução no lado do cliente. Violação de política pode incluir `validationErrors` (array de strings).
  - `400`: Nova senha ausente — `errorCode: "NEW_PASSWORD_REQUIRED"`
  - `400`: Violação da política de senha — `errorCode: "POLICY_NOT_MET"` (pode incluir `validationErrors`)
  - `400`: Nova senha igual à atual — `errorCode: "NEW_PASSWORD_SAME_AS_CURRENT"`
  - `401`: A senha atual está incorreta — `errorCode: "CURRENT_PASSWORD_INCORRECT"`
  - `404`: Usuário não encontrado — `errorCode: "USER_NOT_FOUND"`
  - `500`: Erro interno do servidor — `errorCode: "INTERNAL_ERROR"`
- **Notes**:
  - A nova senha deve atender aos requisitos da política de senha (comprimento, complexidade, etc.)
  - Se a flag `mustChangePassword` estiver definida, a verificação da senha atual é ignorada
  - Após a alteração bem-sucedida da senha, a flag `mustChangePassword` é limpa
  - Alterações de senha são registradas no Log de auditoria
  - A nova senha deve ser diferente da senha atual

### Verificar se o Admin Deve alterar a senha - `/api/auth/admin-must-change-password` {/* #check-admin-must-change-password---apiauthadmin-must-change-password */}
- **Endpoint**: `/api/auth/admin-must-change-password`
- **Method**: GET
- **Description**: Verifica se o usuário administrador deve alterar a senha. Este endpoint é público (nenhuma autenticação é necessária), pois retorna apenas um sinalizador booleano.
- **Resposta**:

  ```json
  {
    "mustChangePassword": false
  }
  ```

- **Respostas de erro**:
  - `500`: Erro interno do servidor (retorna `mustChangePassword: false` em caso de erro para evitar exibir a dica se houver um problema no banco de dados)
- **Notas**:
  - Endpoint público, nenhuma autenticação necessária
  - Retorna `false` se o Usuário administrador não existir
  - Usado para determinar se a dica de alteração de Senha deve ser exibida
  - Em caso de erro, retorna `false` para evitar exibir a dica se houver um problema no banco de dados

### Obter política de senha - `/api/auth/password-policy` {/* #get-password-policy---apiauthpassword-policy */}
- **Endpoint**: `/api/auth/password-policy`
- **Método**: GET
- **Descrição**: Retorna a Configurações de política de senha Atual. Este endpoint é público (nenhuma autenticação necessária), pois é necessário para validação do frontend.
- **Resposta**:

  ```json
  {
    "minLength": 8,
    "requireUppercase": true,
    "requireLowercase": true,
    "requireNumbers": true,
    "requireSpecialChars": false
  }
  ```

- **Respostas de erro**: Incluem `error` e `errorCode` para tradução no lado do cliente.
  - `500`: Falha ao recuperar a política de senha — `errorCode: "POLICY_RETRIEVE_FAILED"`
- **Notas**:
  - Endpoint público, nenhuma autenticação necessária
  - Usado por componentes de frontend para exibir requisitos de senha e validar senhas antes do envio
  - A política é configurada via variáveis de ambiente (`PWD_ENFORCE`, `PWD_MIN_LEN`)
  - A Verificar de senha Padrão (impedindo o uso da Senha de Usuário administrador padrão) é sempre aplicada, independentemente das Configurações de política

### Códigos de erro e Sucesso da API de autenticação (i18n) {/* #auth-api-error-and-success-codes-i18n */}

Os endpoints de autenticação retornam um `errorCode` Estável (e, em caso de Sucesso, `successCode`) além do campo `error` ou `message` legível por humanos. Os valores `error` e `message` estão em inglês. Os clientes devem usar os códigos para pesquisar strings localizadas para que a interface do usuário exiba Mensagens no Idioma selecionado pelo usuário.

| Endpoint | Código de Sucesso | Códigos de erro |
|----------|--------------|-------------|
| `/api/auth/login` | — | `REQUIRED_CREDENTIALS`, `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `DATABASE_NOT_READY`, `INTERNAL_ERROR` |
| `/api/auth/logout` | `LOGGED_OUT` | `NO_ACTIVE_SESSION`, `INTERNAL_ERROR` |
| `/api/auth/me` | — | `INTERNAL_ERROR` |
| `/api/auth/change-password` | `PASSWORD_CHANGED` | `NEW_PASSWORD_REQUIRED`, `POLICY_NOT_MET`, `USER_NOT_FOUND`, `CURRENT_PASSWORD_INCORRECT`, `NEW_PASSWORD_SAME_AS_CURRENT`, `INTERNAL_ERROR` |
| `/api/auth/password-policy` | — | `POLICY_RETRIEVE_FAILED` |

### Respostas de erro {/* #error-responses */}
- `401 Unauthorized`: Sessão inválida ou ausente, sessão Expirado ou falha na validação do token CSRF
- `403 Forbidden`: Falha na validação do token CSRF ou operação não permitida

:::caution
 Não exponha o Servidor **duplistatus** à internet pública. Use-o em uma rede segura 
(por exemplo, LAN local protegida por um firewall).

Expor a interface **duplistatus** à internet
 pública sem medidas de segurança adequadas pode levar a acesso não autorizado.
:::
