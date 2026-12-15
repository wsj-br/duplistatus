# Sistema de Notificações {/* #notification-system */}

## Testar Notificação - `/api/notifications/test` {/* #test-notification---apinotificationstest */}
- **Endpoint**: `/api/notifications/test`
- **Método**: POST
- **Descrição**: Envia notificações de teste (simples, baseadas em modelo ou e-mail) para verificar a configuração de notificações.
- **Autenticação**: Requer sessão de administrador e token CSRF
- **Corpo da solicitação**:
  Para teste simples:

    ```json
    {
      "type": "simple",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      }
    }
    ```

Para teste de modelo:

    ```json
    {
      "type": "template",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      },
      "template": {
        "title": "Test Title",
        "message": "Test message with {variable}",
        "priority": "default",
        "tags": "test"
      }
    }
    ```

Para teste de e-mail:

    ```json
    {
      "type": "email"
    }
    ```

- **Resposta**:
  Para teste simples:

  ```json
  {
    "message": "Test notification sent successfully"
  }
  ```

Para teste de modelo:

  ```json
  {
    "success": true,
    "message": "Test notifications sent successfully via NTFY and Email",
    "channels": ["NTFY", "Email"]
  }
  ```

Para teste de e-mail:

  ```json
  {
    "message": "Test email sent successfully"
  }
  ```

O conteúdo do e-mail de teste exibe:
  - Nome do host do servidor SMTP e porta
  - Tipo de conexão (SMTP simples, STARTTLS ou SSL/TLS direto)
  - Status do requisito de autenticação SMTP
  - Nome de usuário (exibido apenas quando a autenticação é necessária)
  - E-mail do destinatário
  - Endereço de remetente e nome do remetente usados para o e-mail
  - Data/Hora do teste
- **Respostas de erro**:
  - `401`: Não autorizado - Sessão ou token CSRF inválido
  - `400`: Configuração do NTFY é necessária, configuração inválida ou E-mail não configurado
  - `500`: Falha ao enviar notificação de teste com detalhes do erro
- **Notas**:
  - Suporta mensagens de teste simples, notificações baseadas em modelo e testes de e-mail
  - O teste de modelo usa dados de exemplo para substituir variáveis de modelo
  - Inclui Data/Hora na mensagem de teste
  - Os testes de NTFY usam a Configuração do NTFY armazenada; uma URL do NTFY fornecida pelo cliente não é usada
  - Usa o campo `accessToken` para autenticação quando armazenado
  - Para testes de modelo, envia notificações tanto para NTFY quanto para e-mail (se configurado)
  - Testes de e-mail exigem que a configuração SMTP esteja definida
  - O endpoint de e-mail de teste limpa o cache de solicitação antes de ler a configuração SMTP, garantindo que scripts externos possam atualizar a configuração e que ela seja refletida imediatamente nos e-mails de teste
  - Testes de modelo e o envio imediato do Resumo diário ignoram a supressão por Backup

## Visualizar Modelo de Notificação - `/api/notifications/preview` {/* #preview-notification-template---apinotificationspreview */}
- **Endpoint**: `/api/notifications/preview`
- **Método**: POST
- **Descrição**: Renderiza um modelo de notificação com o renderizador Markdown de produção sem enviar. O corpo inclui `kind` (`success`, `warning`, `overdueBackup` ou `dailySummaryEmail`) e o modelo sendo editado. As visualizações do Resumo diário usam o snapshot real Atual; outros tipos usam valores de amostra determinísticos. O HTML do e-mail destina-se a um iframe em sandbox. Sucesso, Aviso/Erro e Backups atrasados também retornam o payload do NTFY (`ntfyMessage`); qualquer cabeçalho de tabela GFM é omitido e as linhas do corpo são Texto sem formatação.
- **Authentication**: Requer sessão válida e token CSRF

## Verificar Backups atrasados - `/api/notifications/check-overdue` {/* #check-overdue-backups---apinotificationscheck-overdue */}
- **Endpoint**: `/api/notifications/check-overdue`
- **Método**: POST
- **Descrição**: Aciona manualmente a verificação de Backup atrasado e envia notificações.
- **Autenticação**: Requer sessão válida e token CSRF
- **Resposta**:

  ```json
  {
    "message": "Overdue backup check completed",
    "statistics": {
      "totalBackupConfigs": 5,
      "checkedBackups": 5,
      "overdueBackupsFound": 2,
      "notificationsSent": 2
    }
  }
  ```

- **Respostas de erro**:
  - `500`: Falha ao verificar Backups atrasados
- **Notas**:
  - Aciona manualmente a verificação de Backup atrasado
  - Retorna Estatísticas sobre o processo de verificação
  - Envia Notificações para Backups atrasados encontrados

## Alertas de Canal de Notificação - `/api/notification-channel-alerts` {/* #notification-channel-alerts---apinotification-channel-alerts */}

- **Endpoint**: `/api/notification-channel-alerts`
- **Método**: GET, POST
- **Descrição**: Lista Falhas de entrega de e-mail e NTFY abertas para o administrador conectado, ou limpa os canais listados até que uma falha mais recente seja registrada.
- **Autenticação**: Requer uma sessão de administrador. O POST também requer um token CSRF no cabeçalho `X-CSRF-Token`.
- **Corpo da solicitação** (POST):

  ```json
  {
    "channels": ["email", "ntfy"]
  }
  ```

`channels` deve conter um ou ambos `email` e `ntfy`.
- **Resposta**:

  ```json
  {
    "alerts": [
      {
        "channel": "email",
        "error": "SMTP authentication failed",
        "latestTimestamp": "2026-09-23 22:10:00",
        "failureCount": 3,
        "settingsTab": "email",
        "host": "smtp.gmail.com"
      }
    ]
  }
  ```

Cada alerta inclui `channel`, `error` (no máximo 500 caracteres), `latestTimestamp`, `failureCount` e `settingsTab` (`email` ou `ntfy`). Alertas por E-mail podem incluir `host`. Alertas NTFY podem incluir `topic`.
- **Respostas de Falha**:
  - `400` `INVALID_CONFIGURATION`: O corpo da requisição POST está ausente, ou `channels` está vazio ou contém um valor Desconhecido
  - `500` `INTERNAL_ERROR`: Falha ao realizar a Leitura ou Limpar os alertas
- **Notas**:
  - GET retorna os canais que ainda estão com Falha para este administrador
  - POST registra uma limpeza por administrador para cada canal listado que está aberto no momento, e então retorna os alertas restantes
  - Uma Falha posterior mostra o canal novamente, mesmo quando o texto do erro permanece inalterado
  - Uma entrega bem-sucedida posterior para aquele canal o mantém oculto
  - O marcador de limpeza é armazenado na configuração e não inclui segredos

## Limpar Timestamps de Backup atrasado - `/api/notifications/clear-overdue-timestamps` {/* #clear-overdue-timestamps---apinotificationsclear-overdue-timestamps */}
- **Endpoint**: `/api/notifications/clear-overdue-timestamps`
- **Método**: POST
- **Descrição**: Limpa todos os timestamps de Notificações de Backup atrasado, permitindo que as notificações sejam enviadas novamente.
- **Autenticação**: Requer sessão válida e token CSRF
- **Resposta**:

  ```json
  {
    "message": "Overdue backup notification timestamps cleared successfully"
  }
  ```

- **Respostas de Falha**:
  - `500`: Falha ao Limpar os timestamps de Backup atrasado
- **Notas**:
  - Limpa todos os timestamps de Notificações de Backup atrasado
  - Permite que as notificações sejam enviadas novamente
  - Útil para testar o Sistema de Notificações
