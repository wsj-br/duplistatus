# Serviço Cron {/* #cron-service */}

O aplicativo inclui um serviço cron separado para lidar com tarefas agendadas:

## Iniciar serviço cron em modo de desenvolvimento {/* #start-cron-service-in-development-mode */}

`pnpm dev` já inicia o serviço cron junto com o Next.js. Para executar o cron sozinho (por exemplo, em um segundo terminal):

```bash
pnpm cron:dev
```

## Iniciar serviço cron em modo de produção {/* #start-cron-service-in-production-mode */}

```bash
pnpm cron:start
```

## Iniciar serviço cron localmente (para testes) {/* #start-cron-service-locally-for-testing */}

```bash
pnpm cron:start-local
```

O serviço cron é executado em uma Porta separada (8667 em desenvolvimento, 9667 em produção) e lida com tarefas agendadas, como notificações de Backups atrasados. A Porta pode ser configurada usando a variável de ambiente `CRON_PORT`.

O serviço cron inclui:
- **Endpoint de Verificação de integridade**: `/health` - Retorna o Status do serviço e as tarefas ativas
- **Acionamento manual de tarefas**: `POST /trigger/:taskName` - Executa manualmente as tarefas agendadas. A tarefa `daily-summary-dispatch` é rejeitada nesta rota; use Configurações → Resumo diário **Enviar resumo agora** em vez disso
- **Gerenciamento de tarefas**: `POST /start/:taskName` e `POST /stop/:taskName` - Controlam tarefas individuais
- **Recarregamento de Configurações**: `POST /reload-config` - Recarrega a configuração do banco de dados
- **Reinicialização automática**: O serviço reinicia automaticamente se travar (gerenciado pelo `docker-entrypoint.sh` em implantações Docker)
- **Modo de observação**: O modo de desenvolvimento inclui observação de arquivos para reinicializações automáticas em alterações de código
- **Monitoramento de backup atrasado**: Verificação automatizada e notificação de Backups atrasados (executado a cada 5 minutos por Padrão)
- **Envio de Resumo diário**: Envia o snapshot do Status Atual uma vez por dia na Hora UTC armazenada do Resumo diário (`minute hour * * *`). O Padrão para novas instalações é 01:00 UTC. Alterar a Hora de envio recarrega este agendamento. A mesma execução envia cada Resumo do grupo Habilitado, inclusive quando o resumo completo está Desativado. O resumo completo é enviado Quando o Resumo diário está Habilitado e não verifica o relógio novamente.
- **Limpeza do Log de auditoria**: Limpeza automatizada de entradas antigas do Log de auditoria (executada diariamente às 2 AM UTC)
- **Compactação de banco de dados**: Semanalmente, Domingo às 04:00 UTC. Exclui linhas de Backup cujo Servidor não existe mais, linhas de Servidor sem Backups restantes, chaves `backup_settings` e `overdue_notifications` restantes, remove linhas antigas de entrega de Resumo diário e executa `VACUUM` do SQLite
- **Atualizar Versões do duplicati**: Atualiza as Versões do duplicati do Canal mais recentes em cache do GitHub Releases. O Padrão é diariamente às 3 AM UTC; os administradores podem alterar o intervalo e a Hora de início em [Configurações → Versões do duplicati](../user-guide/settings/duplicati-versions.md).
- **Agendamento flexível**: Expressões cron configuráveis para diferentes tarefas
- **Integração com banco de dados**: Compartilha o mesmo banco de dados SQLite com o aplicativo principal
- **API RESTful**: API completa para gerenciamento e monitoramento de serviço
- **Bind local**: Escuta em `127.0.0.1` por Padrão (`CRON_BIND_HOST`). Binds que não sejam de loopback requerem `CRON_SERVICE_SECRET`
