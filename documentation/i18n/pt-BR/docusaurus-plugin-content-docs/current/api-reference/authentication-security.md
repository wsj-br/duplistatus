# Autenticação e Segurança {/* #authentication--security */}

As APIs do aplicativo usam autenticação baseada em sessão e protegem gravações autenticadas com tokens CSRF. As APIs externas usadas pelo duplicati e Homepage não usam sessões ou tokens CSRF. Elas podem exigir uma chave de API com escopo, uma Lista de permissão de IP, ou ambos. Nenhum dos dois é exigido por Padrão. `/api/upload` também possui um limite de tamanho de corpo e limite de taxa configuráveis.

## Autenticação Baseada em Sessão {/* #session-based-authentication */}

Solicitações GET protegidas exigem um cookie de sessão autenticado, mas nenhum token CSRF. Gravações protegidas também exigem um token CSRF. Uma sessão autenticada Expira 90 dias após o Entrar. A atividade e as atualizações de CSRF não estendem a expiração do lado do servidor. A inicialização de produção e a Restauração de banco de dados limpam as sessões existentes. A caixa de seleção **Lembrar-me** apenas armazena o Nome de usuário no navegador.

### Session Management {/* #session-management */}
1. **Start a session**: GET `/api/csrf` para obter um token e um cookie de sessão pré-login.
2. **Log in**: POST de credenciais para `/api/auth/login` com o cookie e o cabeçalho `X-CSRF-Token`. Mantenha o novo cookie `sessionId` retornado pelo login.
3. **Use protected APIs**: Envie o novo cookie. Para gravações, busque um token em `/api/csrf` após o login e inclua-o em `X-CSRF-Token`.
4. **Check or end the session**: GET `/api/auth/me` para o Usuário autenticado, ou POST para `/api/auth/logout` com o cookie e o token para sair.

### CSRF Protection {/* #csrf-protection */}
Para gravações protegidas, passe o token da sessão Atual no cabeçalho `X-CSRF-Token`. Solicite um novo token após o login, pois o login substitui a sessão pré-login.

### Protected Endpoints {/* #protected-endpoints */}
Exemplos de rotas de API de aplicativo autenticadas:

- **Gerenciamento de Servidor**: `/api/servers/:id` (PATCH, DELETE), `/api/servers/:id/server-url` (PATCH), `/api/servers/:id/password` (PATCH, GET)
- **Grupos de servidores**: `/api/server-groups` (GET, POST), além de [rotas de administração de grupo](administration-apis.md#server-groups---apiserver-groups)
- **Gerenciamento de configuração**: `/api/configuration/email` (GET, POST, DELETE), `/api/configuration/unified` (GET), `/api/configuration/ntfy` (GET), `/api/configuration/notifications` (GET, POST), `/api/configuration/backup-settings` (POST), `/api/configuration/templates` (POST), `/api/configuration/overdue-tolerance` (GET, POST), `/api/configuration/daily-summary` (GET, POST), `/api/configuration/daily-summary/send` (POST), `/api/configuration/daily-summary/retry` (POST), `/api/configuration/daily-summary/preview` (POST)
- **Sistema de notificação**: `/api/notifications/test` (POST), `/api/notifications/preview` (POST), `/api/notification-channel-alerts` (GET, POST) - administrador necessário; POST também requer um token CSRF
- **Cron Configuration**: `/api/cron-config` (GET, POST)
- **Cron Proxy**: `/api/cron/*` (GET, POST) - faz proxy de solicitações para o serviço cron. POST requer um Admin. O processo cron vincula-se a `127.0.0.1` por Padrão; a mutação de rotas do serviço cron requer `X-Cron-Service-Secret` quando `CRON_SERVICE_SECRET` está definido.
- **Group Daily Summaries**: `/api/configuration/daily-summary/group-reports` (GET, POST), mais [rotas de administração de relatório de grupo](configuration-apis.md#group-summaries---apiconfigurationdaily-summarygroup-reports)
- **Chart Data**: `/api/chart-data/*` (GET)
- **Dashboard**: `/api/dashboard` (GET)
- **Detalhes do Servidor**: `/api/servers` (GET), `/api/servers/:id` (GET), `/api/detail/:serverId` (GET)
- **Log de auditoria**: `/api/audit-log` (GET), `/api/audit-log/download` (GET), `/api/audit-log/filters` (GET), `/api/audit-log/retention` (PATCH), `/api/audit-log/cleanup` (POST) - admin necessário para operações de escrita
- **Gerenciamento de usuários**: `/api/users` (GET, POST, PATCH, DELETE) - admin necessário
- **Gerenciamento de banco de dados**: `/api/database/backup` (GET), `/api/database/restore` (POST) - Admin necessário
- **Logs do aplicativo**: `/api/application-logs` (GET), `/api/application-logs/export` (GET) - Admin necessário
- **Coleção de Backup**: `/api/backups/collect` (POST) - requer sessão e token CSRF
- **Configuração do servidor**: `/api/servers/setup` (POST) - requer sessão de administrador e token CSRF
- **Sincronização de agendamento de Backup**: `/api/backups/sync-schedule` (POST) - requer sessão e token CSRF
- **Verificar atrasado**: `/api/notifications/check-overdue` (POST) - requer sessão e token CSRF
- **Limpar carimbos de data/hora atrasado**: `/api/notifications/clear-overdue-timestamps` (POST) - requer sessão e token CSRF

### Endpoints Externos {/* #external-endpoints */}
Essas rotas não usam cookies de sessão ou CSRF. A autenticação é opcional e configurada em Configurações:

- `/api/upload` - Uploads de dados de Backup do duplicati (chave com escopo de upload, limites de tamanho e taxa)
- `/api/lastbackup/:serverId` - Status do Backup mais recente (chave com escopo de Leitura)
- `/api/lastbackups/:serverId` - Status dos Backups mais recentes (chave com escopo de Leitura)
- `/api/summary` - Dados de resumo geral (chave com escopo de Leitura)
- `/api/health` - Endpoint de Verificar de integridade (Nunca usa chave; sonda SQLite leve; limite de taxa por IP)
- `/api/ping` - Sonda de conectividade (Nunca usa chave; limite de taxa por IP)

Quando **Require API keys** está Desativado, as quatro primeiras rotas aceitam requisições com ou sem uma chave: uma chave válida com escopo correspondente é registrada; uma chave incorreta é ignorada. Quando a chave está Ativado, elas retornam `401` sem uma chave válida e `403` Quando o escopo da chave não corresponde. `/api/health` e `/api/ping` Nunca usam chaves. Veja [Chaves de API](../user-guide/settings/api-keys-settings.md) e [Lista de permissão de IP](../user-guide/settings/ip-allowlist-settings.md).

### Usage Example (Session + CSRF) {/* #usage-example-session--csrf */}
Para uma solicitação de mesma origem após o login, o navegador envia o cookie de sessão automaticamente:

```typescript
const csrfResponse = await fetch('/api/csrf');
if (!csrfResponse.ok) throw new Error('Could not get a CSRF token');
const { token } = await csrfResponse.json();

const response = await fetch('/api/server-groups', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': token
  },
  body: JSON.stringify({ name: 'Office' })
});
if (!response.ok) throw new Error('Could not create the group');
```

## Endpoints de Autenticação {/* #authentication-endpoints */}

### Login - `/api/auth/login` {/* #login---apiauthlogin */}
- **Endpoint**: `/api/auth/login`
- **Method**: POST
- **Description**: Autentica um usuário e cria uma sessão. Suporta bloqueio de conta após tentativas com falha e requisitos de alteração de senha.
- **Authentication**: Envie o cookie de sessão pré-login e o token CSRF de `/api/csrf`. Nenhum Usuário logado é necessário.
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

- **Respostas de erro**: Todos as respostas de erro incluem `error` (mensagem em inglês) e `errorCode` (código Estável para tradução no lado do cliente).
  - `400`: Nome de usuário ou senha ausentes — `errorCode: "REQUIRED_CREDENTIALS"`
  - `401`: Nome de usuário ou senha inválidos — `errorCode: "INVALID_CREDENTIALS"`
  - `403`: Conta Bloqueado devido a muitas tentativas de login com Falha — `errorCode: "ACCOUNT_LOCKED"` (inclui `lockedUntil`, `minutesRemaining`)
  - `500`: Erro interno do servidor — `errorCode: "INTERNAL_ERROR"`
  - `503`: Banco de dados não está pronto — `errorCode: "DATABASE_NOT_READY"`
- **Notas**:
  - A conta é bloqueada após 5 tentativas de login com Falha por 15 minutos
  - Tentativas de login com Falha são rastreadas e registradas
  - O login substitui a sessão pré-login e define um novo cookie `sessionId` com uma Idade máxima de 90 dias
  - Se o Usuário tiver a flag `mustChangePassword` definida, ele deve ser redirecionado para a Página de Alterar senha
  - Todos as tentativas de login (bem-sucedidas e com Falha) são registradas no Log de auditoria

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
    },
    "preferences": {
      "uiLocale": "en-GB",
      "theme": "system"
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

- **Respostas de erro**: Incluem `error` e `errorCode` para tradução no lado do cliente.
  - `500`: Erro interno do servidor — `errorCode: "INTERNAL_ERROR"`
- **Notas**:
  - Pode ser chamado sem um usuário conectado (retorna `authenticated: false`)
  - Útil para verificar o status de autenticação no carregamento da página
  - Quando conectado, `preferences` é o objeto de exibição e idioma armazenado, ou `null` se esse usuário ainda não tiver salvo as preferências

### Atualizar preferências do usuário - `/api/user/preferences` {/* #update-user-preferences---apiuserpreferences */}
- **Endpoint**: `/api/user/preferences`
- **Método**: PATCH
- **Descrição**: Atualiza as preferências de exibição e idioma para o usuário conectado. Campos desconhecidos são ignorados. Campos conhecidos inválidos são rejeitados.
- **Autenticação**: Requer uma sessão iniciada e um token CSRF
- **Corpo da solicitação** (Parcial):

  ```json
  {
    "uiLocale": "de",
    "theme": "dark",
    "formatLocale": "en-GB"
  }
  ```

- **Response** (sucesso):

  ```json
  {
    "preferences": {
      "uiLocale": "de",
      "theme": "dark",
      "formatLocale": "en-GB"
    }
  }
  ```

- **Respostas de erro**: Incluem `error` e `errorCode` para tradução no lado do cliente.
  - `400`: Preferências inválidas — `errorCode: "PREFERENCES_INVALID"`
  - `401`: Autenticação necessária
  - `500`: Erro interno do servidor — `errorCode: "INTERNAL_ERROR"`
- **Notas**:
  - Lê e grava apenas a linha de configuração do `user.<userId>` do usuário Atual
  - Uma linha ausente é Criado a partir dos padrões mais os campos fornecidos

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
| `/api/user/preferences` | — | `PREFERENCES_INVALID`, `INTERNAL_ERROR` |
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
