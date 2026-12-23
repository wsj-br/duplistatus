# Gerenciamento do serviço Cron {/* #cron-service-management */}

## Obter configuração do Cron - `/api/cron-config` {/* #get-cron-configuration---apicron-config */}
- **Endpoint**: `/api/cron-config`
- **Método**: GET
- **Descrição**: Recupera a configuração atual do serviço cron.
- **Autenticação**: Requer sessão válida e token CSRF
- **Resposta**:

  ```json
  {
    "cronExpression": "*/10 * * * *",
    "enabled": true
  }
  ```

- **Respostas de erro**:
  - `500`: Falha ao obter a configuração do cron
- **Notas**:
  - Retorna a configuração atual do serviço cron
  - Inclui a expressão cron e o status habilitado
  - Usado para o gerenciamento do serviço cron

## Atualizar configuração do Cron - `/api/cron-config` {/* #update-cron-configuration---apicron-config */}
- **Endpoint**: `/api/cron-config`
- **Método**: POST
- **Descrição**: Atualiza a configuração do serviço cron.
- **Authentication**: Requer sessão válida e token CSRF
- **Request Body**:

  ```json
  {
    "interval": "10min"
  }
  ```

- **Resposta**:

  ```json
  {
    "success": true
  }
  ```

- **Intervalos disponíveis**: `"disabled"`, `"1min"`, `"5min"`, `"10min"`, `"15min"`, `"20min"`, `"30min"`, `"1hour"`, `"2hours"`
- **Respostas de erro**:
  - `400`: O intervalo é obrigatório
  - `500`: Falha ao atualizar a configuração do cron
- **Notas**:
  - Atualiza a configuração do serviço cron
  - Valida o intervalo em relação às opções permitidas
  - Afeta a frequência de Verificar backup atrasado

## Proxy do serviço Cron - `/api/cron/*` {/* #cron-service-proxy---apicron */}
- **Endpoint**: `/api/cron/*`
- **Método**: GET, POST
- **Descrição**: Faz proxy de solicitações para o serviço cron. Este endpoint encaminha Todos os pedidos para o serviço cron em execução em uma Porta separada.
- **Autenticação**: Requer sessão válida e token CSRF. GET é permitido para Usuários autenticados; POST (iniciar/parar/acionar/recarregar) requer um administrador.
- **Parâmetros**:
  - `*`: Qualquer caminho que será encaminhado para o serviço cron
- **Resposta**: Depende do endpoint do serviço cron que está sendo acessado
- **Resposta de erro** (503):

  ```json
  {
    "error": "Cron service is not running",
    "message": "The cron service is not available. Please start it with: npm run cron:start"
  }
  ```

- **Notas**:
  - Encaminha solicitações para o serviço de cron em `127.0.0.1`
  - Encaminha `CRON_SERVICE_SECRET` como `X-Cron-Service-Secret` quando definido
  - Retorna 503 se o serviço de cron não estiver disponível
  - Suporta os métodos GET e POST
  - Usado para o gerenciamento do serviço de cron a partir da interface web
  - `POST /trigger/daily-summary-dispatch` é rejeitado pelo serviço de cron; use `/api/configuration/daily-summary/send` em vez disso
  - `POST /trigger/database-compact` executa a compactação semanal imediatamente (backups/servidores órfãos, configurações de notificação e linhas de preferência de usuário restantes, além de `VACUUM` do SQLite)
