# Gerenciamento de Configuração {/* #configuration-management */}

## Obter Configuração de E-mail - `/api/configuration/email` {/* #get-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Method**: GET
- **Description**: Recupera a configuração de Notificações por E-mail Atual e se as notificações por e-mail estão habilitadas/configuradas.
- **Authentication**: Requer sessão válida e token CSRF
- **Response** (configurado):

  ```json
  {
    "configured": true,
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "message": "Email is configured and ready to use."
  }
  ```

- **Response** (não configurado):

  ```json
  {
    "configured": false,
    "config": null,
    "message": "Email is not configured. Please configure SMTP settings."
  }
  ```

- **Error Responses**:
  - `400`: Chave mestra inválida - Todos os e-mails e configurações criptografadas devem ser reconfigurados
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Falha ao obter configuração de e-mail
- **Notes**:
  - Retorna a configuração sem a senha por segurança
  - Inclui o campo `hasPassword` para indicar se a senha está definida
  - Inclui os campos `connectionType` (plain|starttls|ssl), `senderName`, `fromAddress` e `requireAuth`
  - Indica se as Notificações por E-mail estão disponíveis para uso em teste e produção
  - Trata erros de validação da chave mestra de forma elegante

## Atualizar Configuração de E-mail - `/api/configuration/email` {/* #update-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Method**: POST
- **Description**: Atualiza a configuração de Notificações por E-mail SMTP.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "host": "smtp.example.com",
    "port": 465,
    "secure": true,
    "username": "user@example.com",
    "password": "password",
    "mailto": "admin@example.com"
  }
  ```

- **Resposta**:

  ```json
  {
    "success": true,
    "message": "SMTP configuration saved successfully"
  }
  ```

- **Error Responses**:
  - `400`: Campos obrigatórios ausentes ou Número de Porta inválido
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Falha ao Salvar configuração SMTP
- **Notes**:
  - Todos os campos (servidor, porta, Nome de usuário, Senha, mailto) são obrigatórios
  - Porta deve ser um Número válido entre 1 e 65535
  - O campo seguro é booleano (true para SSL/TLS)
  - Senha é gerenciada separadamente através do endpoint de senha

## Excluir Configuração de E-mail - `/api/configuration/email` {/* #delete-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Method**: DELETE
- **Description**: Exclui a configuração de Notificações por E-mail SMTP.
- **Autenticação**: Requer sessão válida e token CSRF
- **Resposta**:

  ```json
  {
    "success": true,
    "message": "SMTP configuration deleted successfully"
  }
  ```

- **Error Responses**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `404`: Nenhuma configuração SMTP encontrada para Excluir
  - `500`: Falha ao Excluir configuração SMTP
- **Notes**:
  - Esta operação remove permanentemente a configuração SMTP
  - Retorna 404 se nenhuma configuração existir para Excluir
  - Retorna 400 enquanto o modo Resumo diário estiver Habilitado, pois esse modo requer SMTP

## Atualizar Senha de E-mail - `/api/configuration/email/password` {/* #update-email-password---apiconfigurationemailpassword */}
- **Endpoint**: `/api/configuration/email/password`
- **Method**: PATCH
- **Description**: Atualiza a Senha de e-mail para autenticação SMTP.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "password": "new-password",
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "secure": true,
      "username": "user@example.com",
      "mailto": "admin@example.com"
    }
  }
  ```

- **Resposta**:

  ```json
  {
    "message": "Email password updated successfully"
  }
  ```

- **Error Responses**:
  - `400`: Senha deve ser uma string ou campos de configuração obrigatórios ausentes
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Falha ao atualizar Senha de e-mail
- **Notes**:
  - Senha pode ser uma string vazia para Limpar a Senha
  - Se nenhuma configuração SMTP existir, cria uma mínima a partir da configuração fornecida
  - O parâmetro de configuração é obrigatório quando nenhuma configuração SMTP existente estiver presente
  - Senha é armazenada com segurança usando criptografia

## Obter Token CSRF de Senha de E-mail - `/api/configuration/email/password` {/* #get-email-password-csrf-token---apiconfigurationemailpassword */}
- **Endpoint**: `/api/configuration/email/password`
- **Method**: GET
- **Description**: Recupera um token CSRF para operações de Senha de e-mail.
- **Authentication**: Requer sessão válida
- **Response**:

  ```json
  {
    "csrfToken": "csrf-token-string"
  }
  ```

- **Respostas de erro**:
  - `401`: Sessão inválida ou Expirado
  - `500`: Falha ao gerar token CSRF
- **Notas**:
  - Retorna token CSRF para uso com operações de atualização de Senha
  - A sessão deve ser válida para gerar o token

## Obter Configuração Unificada - `/api/configuration/unified` {/* #get-unified-configuration---apiconfigurationunified */}
- **Endpoint**: `/api/configuration/unified`
- **Method**: GET
- **Description**: Recupera um objeto de configuração unificado contendo todos os dados de configuração, incluindo configurações de cron, frequência de Notificações e Servidores com backups.
- **Autenticação**: Requer sessão válida e token CSRF
- **Resposta**:

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": ""
    },
    "templates": {
      "language": "en-GB",
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      },
      "warning": {
        "title": "⚠️ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date}.",
        "priority": "high",
        "tags": "duplicati, duplistatus, warning, error"
      },
      "overdueBackup": {
        "title": "🕑 Overdue - {backup_name} @ {server_name}",
        "message": "The backup {backup_name} is overdue on {server_name}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, overdue"
      },
      "dailySummary": {
        "email": {
          "title": "Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal",
          "message": "## Daily backup summary"
        }
      }
    },
    "email": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "overdue_tolerance": "2h",
    "backup_settings": {
      "server1:backup1": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours",
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    },
    "serverAddresses": [
      {
        "id": "server1",
        "name": "Server 1",
        "server_url": "http://localhost:8200"
      }
    ],
    "cronConfig": {
      "cronExpression": "*/10 * * * *",
      "enabled": true
    },
    "notificationFrequency": "every_day",
    "serversWithBackups": [
      {
        "id": "server1",
        "name": "Server 1",
        "backupName": "backup1",
        "server_url": "http://localhost:8200",
        "alias": "My Server",
        "note": "Primary backup server",
        "hasPassword": true,
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    ]
  }
  ```

- **Error Responses**:
  - `500`: Erro do Servidor ao buscar configuração unificada
- **Notes**:
  - Retorna todos os dados de configuração em uma única resposta
  - Inclui configurações de cron, frequência de Notificações e Servidores com backups
  - A configuração de e-mail inclui o campo `hasPassword`, mas não a Senha real
  - Busca todos os dados em paralelo para melhor desempenho

## Obter Configuração do NTFY - `/api/configuration/ntfy` {/* #get-ntfy-configuration---apiconfigurationntfy */}
- **Endpoint**: `/api/configuration/ntfy`
- **Method**: GET
- **Description**: Recupera as Configurações do NTFY atuais.
- **Autenticação**: Requer sessão válida e token CSRF
- **Resposta**:

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

- **Error Responses**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Falha ao buscar Configuração do NTFY
- **Notes**:
  - Retorna as Configurações do NTFY atuais
  - Usado para gerenciamento do Sistema de Notificações
  - Requer autenticação para acessar dados de configuração

## Obter Configuração de Notificação - `/api/configuration/notifications` {/* #get-notification-configuration---apiconfigurationnotifications */}
- **Endpoint**: `/api/configuration/notifications`
- **Método**: GET
- **Descrição**: Recupera a configuração de frequência de notificação Atual.
- **Autenticação**: Requer sessão válida e token CSRF
- **Resposta**:

  ```json
  {
    "value": "every_day"
  }
  ```

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `500`: Falha ao buscar configuração
- **Notas**:
  - Recupera a configuração de frequência de notificação Atual
  - Usado para gerenciamento de notificações de Backup atrasado
  - Retorna um de: `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`

## Atualizar Configuração de Notificação - `/api/configuration/notifications` {/* #update-notification-configuration---apiconfigurationnotifications */}
- **Endpoint**: `/api/configuration/notifications`
- **Método**: POST
- **Descrição**: Atualiza a configuração de notificação (configurações do NTFY ou Frequência de notificação:).
- **Autenticação**: Requer sessão válida e token CSRF
- **Corpo da requisição**:
  Para Configuração do NTFY:

  ```json
  {
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

Para Frequência de notificação:

  ```json
  {
    "value": "every_week"
  }
  ```

- **Resposta**:
  Para Configuração do NTFY:

  ```json
  {
    "message": "Notification config updated successfully",
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

Para Frequência de notificação:

  ```json
  {
    "value": "every_week"
  }
  ```

- **Valores disponíveis**: `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`
- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `400`: Configuração do NTFY é necessária ou valor inválido
  - `500`: Erro do Servidor ao atualizar a configuração de notificação
- **Notas**:
  - Suporta atualizações da Configuração do NTFY e da Frequência de notificação:
  - Atualiza apenas a Configuração do NTFY quando o campo ntfy é fornecido
  - Atualiza a Frequência de notificação: quando o campo value é fornecido
  - Gera um tópico Padrão se nenhum for fornecido
  - Preserva as configurações existentes
  - Usa o campo `accessToken` em vez de campos separados de Nome de usuário/Senha
  - Valida o valor da Frequência de notificação: em relação às opções permitidas
  - Afeta a frequência com que as notificações de Backup atrasado são enviadas

## Atualizar Configurações de Backup - `/api/configuration/backup-settings` {/* #update-backup-settings---apiconfigurationbackup-settings */}
- **Endpoint**: `/api/configuration/backup-settings`
- **Método**: POST
- **Descrição**: Atualiza as configurações de Notificações de backup para Servidores/backups específicos.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "backupSettings": {
      "Server Name:Backup Name": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours"
      }
    }
  }
  ```

- **Resposta**:

  ```json
  {
    "message": "Backup settings updated successfully"
  }
  ```

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `400`: backupSettings é necessário
  - `500`: Erro do Servidor ao atualizar as configurações de backup
- **Notas**:
  - Atualiza as configurações de Notificações de backup para Servidores/backups específicos
  - Limpa as notificações de Backup atrasado para backups Desabilitado
  - Limpa as Notificações quando as configurações de tempo limite mudam

## Atualizar Modelos de Notificação - `/api/configuration/templates` {/* #update-notification-templates---apiconfigurationtemplates */}
- **Endpoint**: `/api/configuration/templates`
- **Método**: POST
- **Descrição**: Atualiza os Modelos de notificação.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "templates": {
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      }
    }
  }
  ```

- **Resposta**:

  ```json
  {
    "message": "Notification templates updated successfully"
  }
  ```

- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `400`: templates são necessários
  - `500`: Erro do Servidor ao atualizar os Modelos de notificação
- **Notas**:
  - Atualiza os Modelos de notificação para diferentes status de backup
  - Preserva as configurações existentes
  - Os Modelos suportam corpos de E-mail em Markdown e substituição de `{placeholder}`
  - Um modelo de E-mail `dailySummary` (Assunto e corpo em Markdown) é necessário

## Resumo diário - `/api/configuration/daily-summary` {/* #daily-summary---apiconfigurationdaily-summary */}
- **Endpoint**: `/api/configuration/daily-summary`
- **Method**: GET, POST
- **Description**: Lê ou atualiza o modo Resumo diário. O GET retorna configurações higienizadas, integridade do despachante, próxima ocorrência e status de entrega de e-mail. O POST salva `enabled`, `utcTime` (`HH:mm` UTC), `timeZone` (fuso horário IANA do navegador do último salvamento), `publicUrl` opcional e `smtpRecipient` opcional (vazio usa o destinatário SMTP das Configurações de e-mail; uma lista separada por vírgulas substitui esse destinatário e cada endereço recebe o mesmo resumo). A ativação requer SMTP válido. Alterar `utcTime` atualiza `daily-summary-dispatch` para `minute hour * * *` UTC e recarrega o serviço cron. Alterar o agendamento define a próxima ocorrência **futura**.
- **Autenticação**: GET requer uma sessão válida e token CSRF. POST requer uma sessão de administrador e token CSRF.
- **Respostas de erro**:
  - `400`: Hora/fuso horário inválido, URL pública inválida, Destinatário SMTP inválido ou SMTP ausente
  - `401`: Não autorizado
  - `500`: Falha ao fazer a Leitura ou atualização do Resumo diário

## Enviar Resumo diário - `/api/configuration/daily-summary/send` {/* #send-daily-summary---apiconfigurationdaily-summarysend */}
- **Endpoint**: `/api/configuration/daily-summary/send`
- **Method**: POST
- **Description**: Envia um snapshot de status Atual extra imediatamente. Não consome a próxima ocorrência agendada. Usos SMTP armazenado. Envia para `daily_summary.smtpRecipient` quando definido (uma lista separada por vírgulas substitui o destinatário das Configurações de e-mail; cada endereço recebe o mesmo resumo), caso contrário, o destinatário das Configurações de e-mail. Não aceita endereços de destinatários na solicitação. Registra `daily_summary_sent` no Log de auditoria (Sistema).
- **Authentication**: Requer sessão de Admin e token CSRF

## Tentar novamente o Resumo diário - `/api/configuration/daily-summary/retry` {/* #retry-daily-summary---apiconfigurationdaily-summaryretry */}
- **Endpoint**: `/api/configuration/daily-summary/retry`
- **Method**: POST
- **Description**: Tenta novamente canais com Falha a partir do payload persistido. Corpo opcional `{ "occurrenceKey": "..." }`; caso contrário, tenta novamente a última entrega de e-mail com falha.
- **Authentication**: Requer sessão de Admin e token CSRF

## Resumos de grupo - `/api/configuration/daily-summary/group-reports` {/* #group-summaries---apiconfigurationdaily-summarygroup-reports */}
- **Endpoint**: `/api/configuration/daily-summary/group-reports`
- **Method**: GET, POST
- **Description**: Lista ou cria um relatório de Resumo diário por Servidor. O corpo do POST é `{ "groupId", "enabled", "recipients" }`. `recipients` é uma lista de Endereços de e-mail separada por vírgula, ponto e vírgula ou nova linha. Cada endereço é validado. O relatório usa a Hora de envio UTC do resumo completo, inclui apenas as Tarefas daquele grupo e pode ser executado enquanto o resumo completo estiver Desativado. Ele não pausa o e-mail por tarefa.
- **Authentication**: Requer uma sessão de Admin e token CSRF
- **Related routes**:
  - `PATCH` e `DELETE` `/api/configuration/daily-summary/group-reports/:id` atualizam destinatários e o sinalizador Habilitado, ou retiram o relatório
  - `POST` `.../:id/preview` Visualizar o Escopo do grupo atual sem enviar
  - `POST` `.../:id/send` envia uma Copiar para cada destinatário Salvo
  - `POST` `.../:id/retry` reenvia o payload armazenado para destinatários que não foram Enviado. Uma associação de grupo alterada, lista de destinatários alterada ou um relatório Desabilitado ou excluído bloqueia essa tentativa

## Visualizar Resumo diário - `/api/configuration/daily-summary/preview` {/* #preview-daily-summary---apiconfigurationdaily-summarypreview */}
- **Endpoint**: `/api/configuration/daily-summary/preview`
- **Method**: POST
- **Description**: Renderiza o snapshot Atual sem enviar e sem gravar linhas no registro de entrega.
- **Authentication**: Requer sessão válida e token CSRF

## Obter tolerância de atraso - `/api/configuration/overdue-tolerance` {/* #get-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint**: `/api/configuration/overdue-tolerance`
- **Method**: GET
- **Description**: Recupera a configuração de tolerância de atraso Atual.
- **Resposta**:

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Error Responses**:
  - `500`: Falha ao obter tolerância de atraso
- **Notes**:
  - Retorna a configuração de tolerância de atraso Atual
  - Usado para exibir as Configurações atuais

## Atualizar tolerância de atraso - `/api/configuration/overdue-tolerance` {/* #update-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint**: `/api/configuration/overdue-tolerance`
- **Method**: POST
- **Description**: Atualiza a configuração de tolerância de atraso.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Resposta**:

  ```json
  {
    "message": "Overdue tolerance updated successfully"
  }
  ```

- **Error Responses**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `400`: overdue_tolerance é obrigatório
  - `500`: Erro do Servidor ao atualizar a tolerância de atraso
- **Notes**:
  - Atualiza a configuração de tolerância de atraso (aceita formato de string como `"1h"`, `"2h"`, etc.; o Padrão para novas instalações é `2h`)
  - Afeta Quando os backups são considerados atrasado
  - Usado pelo verificador de Backup atrasado

## Segurança de APIs externas - `/api/configuration/external-api-security` {/* #external-api-security---apiconfigurationexternal-api-security */}
- **Endpoint**: `/api/configuration/external-api-security`
- **Methods**: GET, PATCH
- **Description**: Lê ou atualiza se as APIs externas exigem uma chave, além do tamanho de `/api/upload` e limites de taxa.
- **Authentication**: Requer privilégios de Admin, sessão válida e token CSRF
- **PATCH body**:

  ```json
  {
    "requireApiKey": false,
    "uploadLimits": {
      "enabled": true,
      "maxBytes": 5242880,
      "perMinute": 20,
      "perHour": 200
    }
  }
  ```

## Lista de permissão de IP - `/api/configuration/ip-allowlist` {/* #ip-allowlist---apiconfigurationip-allowlist */}
- **Endpoint**: `/api/configuration/ip-allowlist`
- **Methods**: GET, PATCH
- **Description**: Lê ou atualiza Proxies confiáveis e as listas de permissão CIDR de Admin / APIs externas. Habilitar a lista de Admin falha a menos que o IP do cliente Atual já esteja listado (loopback está isento).
- **Autenticação**: Requer privilégios de Admin, sessão válida e token CSRF
