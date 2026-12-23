# Visão geral da API {/* #api-overview */}

Este documento descreve todos os endpoints de API disponíveis para o aplicativo duplistatus. A API segue os princípios RESTful e fornece recursos abrangentes de Monitoramento de backup, gerenciamento de notificações e administração do Sistema.

## Estrutura da API {/* #api-structure */}

Para uma referência rápida de Todos os endpoints, consulte a [Lista de endpoints da API](api-endpoint-list).

A API é organizada em grupos lógicos:
- [**APIs externas**](external-apis): Dados de resumo, status do backup mais recente e uploads de dados de backup do duplicati
- [**Operações principais**](core-operations): Dados do painel, gerenciamento do Servidor e Informações do backup detalhadas
- [**Dados de gráfico**](chart-data-apis): Dados de série temporal agregados e específicos do servidor para visualização e análise
- [**Gerenciamento de Configurações**](configuration-apis): E-mail, notificação, configurações de backup e configuração do sistema
- [**Sistema de notificação**](notification-apis): Teste de notificação, verificações de Backup atrasado e gerenciamento de notificações
- [**Serviços Cron**](cron-service-apis): Gerenciamento de serviço cron
- [**Monitoramento e integridade**](monitoring-apis): Verificações de integridade e monitoramento de Status
- [**Administração**](administration-apis): Manutenção do banco de dados, operações de limpeza e gerenciamento do sistema
- [**Gerenciamento de sessão**](session-management-apis): Gerenciamento de sessão e criação de sessão
- [**Autenticação e segurança**](authentication-security): Autenticação e segurança

Para uma referência rápida de Todos os endpoints, consulte a [Lista de endpoints da API](api-endpoint-list).

## Formato de resposta {/* #response-format */}

Todas as respostas da API são retornadas no formato JSON com padrões consistentes de tratamento de erros. Respostas bem-sucedidas normalmente incluem um campo `status`, enquanto respostas de erro incluem campos `error` e `message`.

---

## Tratamento de erros {/* #error-handling */}

Todos os endpoints seguem um padrão consistente de tratamento de erros:

- **400 Bad Request**: Dados de solicitação inválidos ou campos obrigatórios ausentes
- **401 Unauthorized**: Sessão inválida ou ausente, sessão Expirado ou falha na validação do token CSRF
- **403 Forbidden**: Operação não permitida (por exemplo, exclusão de backup em produção) ou falha na validação do token CSRF
- **404 Not Found**: Recurso não encontrado
- **409 Conflict**: Dados duplicados (para endpoints de Upload)
- **413 Payload Too Large**: O corpo da `/api/upload` excede o limite de tamanho configurado
- **429 Too Many Requests**: Limite de taxa de upload, API de Leitura ou falha de autenticação excedido
- **500 Internal server error**: Erros do lado do servidor com Mensagem de erro detalhadas
- **503 Service Unavailable**: Falhas na verificação de integridade, problemas de conexão com o banco de dados ou serviço cron Indisponível

As respostas de erro incluem:
- `error`: Mensagem de erro legível por humanos
- `message`: Detalhes técnicos do erro (no modo de desenvolvimento)
- `stack`: Rastreamento da pilha de erros (no modo de desenvolvimento)
- `timestamp`: Quando o erro ocorreu

## Notas sobre tipos de dados {/* #data-type-notes */}

### Matrizes de mensagens {/* #message-arrays */}
Os campos `messages_array`, `warnings_array` e `errors_array` são armazenados como strings JSON no banco de dados e retornados como matrizes nas respostas da API. Eles contêm as mensagens de log, Avisos e Erros reais das operações de backup do duplicati.

### Backups Disponíveis {/* #available-backups */}
O campo `available_backups` contém os carimbos de data/hora da Versão do Backup (no formato ISO) extraídos do log para aquela execução. Ele reflete o que o duplicati relatou na Hora e não verifica se essas versões ainda podem ser restauradas. Se o relatório não incluiu as linhas de log relevantes, a lista detalhada está Indisponível.

### Campos de Duração {/* #duration-fields */}
- `duration`: Formato legível por humanos (por exemplo, "00:38:31")
- `duration_seconds`: Duração bruta em segundos
- `durationInMinutes`: Duração convertida para minutos para fins de criação de gráficos

### Campos de Tam. do arquivo {/* #file-size-fields */}
Todos os campos de tamanho de arquivo são retornados em bytes como números, não como strings formatadas. O frontend é responsável por convertê-los para formatos legíveis por humanos (KB, MB, GB, etc.).

<br/>

:::caution
 Não exponha o Servidor **duplistatus** à internet pública. Use-o em uma rede segura 
(por exemplo, LAN local protegida por um firewall).

Expor a interface **duplistatus** à internet
 pública sem medidas de segurança adequadas pode levar a acesso não autorizado.
:::
