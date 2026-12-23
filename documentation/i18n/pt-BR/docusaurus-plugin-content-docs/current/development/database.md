# Esquema do banco de dados {/* #database-schema */}

Este documento descreve o esquema do banco de dados SQLite usado pelo duplistatus para armazenar dados de operações de Backup.

## Localização do banco de dados {/* #database-location */}

O banco de dados é armazenado no diretório de dados do aplicativo:
- **Localização Padrão**: `/app/data/backups.db`
- **Volume Docker**: `duplistatus_data:/app/data`
- **Nome do arquivo**: `backups.db`

O diretório de dados também contém `.duplistatus.key`, que é necessário para restaurar configurações criptografadas. Consulte [Database Backup](../user-guide/settings/database-maintenance.md#database-backup).

## Sistema de migração de banco de dados {/* #database-migration-system */}

O duplistatus usa um sistema de migração automatizado para lidar com alterações no esquema do banco de dados entre versões.

### Histórico de versões de migração {/* #migration-version-history */}

A seguir estão as versões históricas de migração que levaram o banco de dados ao seu estado Atual:

- **Esquema v1.0** (Aplicativo v0.6.x e anteriores): Esquema inicial do banco de dados com tabelas de máquinas e backups
- **Esquema v2.0** (Aplicativo v0.7.x): Adicionadas colunas ausentes e tabela de configurações
- **Esquema v3.0** (Aplicativo v0.7.x): Renomeada a tabela de máquinas para Servidores, adicionada a coluna server_url
- **Esquema v3.1** (Aplicativo v0.8.x): Campos de dados de Backup aprimorados, adicionada a coluna server_password
- **Esquema v4.0** (Aplicativo v0.9.x / v1.0.x): Adicionado Controle de Acesso de Usuário (tabelas users, sessions, audit_log)
- **Esquema v4.1** (Aplicativo v1.5.x): Adicionados `api_keys` e chaves de configuração Padrão para autenticação opcional por chave de API, listas de permissão de IP e limites de Upload
- **Esquema v4.2** (Aplicativo v1.5.x): Adicionados `daily_summary_deliveries` ledger e configuração Padrão `daily_summary` para Notificações de Resumo diário opcionais
- **Esquema v4.3** (Aplicativo v1.5.x): Adicionados `users.access_all_servers` e `user_servers` para Acesso ao servidor por Usuário
- **Schema v4.4** (Application v1.6.0): Adicionado `server_groups`, `servers.group_id`, `users.access_group_id`, relatórios de Resumo diário de grupo e linhas de entrega por destinatário
- **Schema v4.5** (Application v1.6.0): Adicionado `server_groups.notification_recipients_json` para Destinatários de e-mail de backup e `api_keys.group_id` para um grupo opcional em uma chave de Leitura ou Upload

Versão 1.6.0 usa **Schema v4.5**.

### Processo de migração {/* #migration-process */}

1. **Backup automático**: Cria um Backup antes da migração
2. **Atualização de esquema**: Atualiza a estrutura do banco de dados
3. **Migração de dados**: Preserva os dados existentes
4. **Verificação**: Confirma a migração bem-sucedida

## Tabelas {/* #tables */}

### Tabela Servidores {/* #servers-table */}

Armazena informações sobre os servidores duplicati sendo monitorados.

#### Campos {/* #fields */}

| Campo             | Tipo             | Descrição                        |
|-------------------|------------------|------------------------------------|
| `id`              | TEXT PRIMARY KEY | Identificador exclusivo do Servidor           |
| `name`            | TEXT NOT NULL    | Nome do servidor do duplicati         |
| `server_url`      | TEXT             | URL do servidor duplicati          |
| `alias`           | TEXT             | Nome amigável definido pelo usuário         |
| `note`            | TEXT             | Notas/Descrição definida pelo usuário     |
| `server_password` | TEXT             | Senha do servidor para autenticação |
| `group_id`        | TEXT             | Grupo de servidores opcional; nulo significa Sem grupo. Excluir o grupo limpa este valor |
| `created_at`      | DATETIME         | Data/Hora de criação do servidor          |

### Tabela de Backup {/* #backups-table */}

Armazena dados de operação de backup recebidos dos servidores duplicati.

#### Campos principais {/* #key-fields */}

| Campo              | Tipo              | Descrição                                    |
|--------------------|-------------------|------------------------------------------------|
| `id`               | TEXT PRIMARY KEY  | Identificador único de backup                       |
| `server_id`        | TEXT NOT NULL     | Referência para a tabela de Servidores                     |
| `backup_name`      | TEXT NOT NULL     | Nome do trabalho de backup                                |
| `backup_id`        | TEXT NOT NULL     | ID do backup do duplicati                       |
| `date`             | DATETIME NOT NULL | Hora de execução do backup                          |
| `status`           | TEXT NOT NULL     | Status do backup (Sucesso, Aviso, Erro, Fatal) |
| `duration_seconds` | INTEGER NOT NULL  | Duração em segundos                            |
| `size`             | INTEGER           | Tamanho dos arquivos de origem                           |
| `uploaded_size`    | INTEGER           | Tamanho dos dados enviados                          |
| `examined_files`   | INTEGER           | Número de arquivos examinados                       |
| `warnings`         | INTEGER           | Número de avisos                             |
| `errors`           | INTEGER           | Número de erros                               |
| `created_at`       | DATETIME          | Data/Hora de criação do registro                      |

#### Arrays de mensagens (Armazenamento JSON) {/* #message-arrays-json-storage */}

| Campo               | Tipo | Descrição                             |
|---------------------|------|-----------------------------------------|
| `messages_array`    | TEXT | Array JSON de mensagens de log              |
| `warnings_array`    | TEXT | Array JSON de mensagens de aviso          |
| `errors_array`      | TEXT | Array JSON de mensagens de erro            |
| `available_backups` | TEXT | Array JSON de Versões de backup disponíveis |

#### Campos de operação de arquivo {/* #file-operation-fields */}

| Campo                 | Tipo    | Descrição                  |
|-----------------------|---------|------------------------------|
| `examined_files`      | INTEGER | Arquivos examinados durante o Backup |
| `opened_files`        | INTEGER | Arquivos abertos para Backup      |
| `added_files`         | INTEGER | Novos arquivos adicionados ao Backup    |
| `modified_files`      | INTEGER | Arquivos modificados no Backup     |
| `deleted_files`       | INTEGER | Arquivos excluídos do Backup    |
| `deleted_folders`     | INTEGER | Pastas excluídas do Backup  |
| `added_folders`       | INTEGER | Pastas adicionadas ao Backup      |
| `modified_folders`    | INTEGER | Pastas modificadas no Backup   |
| `not_processed_files` | INTEGER | Arquivos não processados          |
| `too_large_files`     | INTEGER | Arquivos grandes demais para processar   |
| `files_with_error`    | INTEGER | Arquivos com Erros            |
| `added_symlinks`      | INTEGER | Links simbólicos adicionados         |
| `modified_symlinks`   | INTEGER | Links simbólicos modificados |
| `deleted_symlinks`    | INTEGER | Links simbólicos excluídos   |

#### Campos de Tam. do arquivo {/* #file-size-fields */}

| Field                    | Type    | Descrição                          |
|--------------------------|---------|--------------------------------------|
| `size_of_examined_files` | INTEGER | Tamanho dos arquivos examinados durante o Backup |
| `size_of_opened_files`   | INTEGER | Tamanho dos arquivos abertos para Backup      |
| `size_of_added_files`    | INTEGER | Tamanho dos novos arquivos adicionados ao Backup    |
| `size_of_modified_files` | INTEGER | Tamanho dos arquivos modificados no Backup     |

#### Campos de Status da operação {/* #operation-status-fields */}

| Field                    | Type              | Descrição                    |
|--------------------------|-------------------|--------------------------------|
| `parsed_result`          | TEXT NOT NULL     | Resultado da operação analisado        |
| `main_operation`         | TEXT NOT NULL     | Tipo principal de operação            |
| `interrupted`            | BOOLEAN           | Se o Backup foi interrompido |
| `partial_backup`         | BOOLEAN           | Se o Backup foi Parcial     |
| `dryrun`                 | BOOLEAN           | Se o Backup foi uma simulação   |
| `version`                | TEXT              | Versão do duplicati usada         |
| `begin_time`             | DATETIME NOT NULL | Hora de início do Backup              |
| `end_time`               | DATETIME NOT NULL | Hora de término do Backup                |
| `warnings_actual_length` | INTEGER           | Contagem real de Avisos          |
| `errors_actual_length`   | INTEGER           | Contagem real de Erros            |
| `messages_actual_length` | INTEGER           | Contagem real de Mensagens          |

#### Campos de Estatísticas de backend {/* #backend-statistics-fields */}

| Campo                            | Tipo     | Descrição                       |
|----------------------------------|----------|-----------------------------------|
| `bytes_downloaded`               | INTEGER  | Bytes baixados do destino |
| `known_file_size`                | INTEGER  | Tam. do arquivo conhecido no destino    |
| `last_backup_date`               | DATETIME | Data do últ. backup no destino   |
| `backup_list_count`              | INTEGER  | Número de versões de backup         |
| `reported_quota_error`           | BOOLEAN  | Erro de cota relatado              |
| `reported_quota_warning`         | BOOLEAN  | Aviso de cota relatado            |
| `backend_main_operation`         | TEXT     | Operação principal do backend            |
| `backend_parsed_result`          | TEXT     | Resultado analisado do backend             |
| `backend_interrupted`            | BOOLEAN  | Operação do backend interrompida     |
| `backend_version`                | TEXT     | Versão do backend                   |
| `backend_begin_time`             | DATETIME | Hora de início da operação do backend      |
| `backend_duration`               | TEXT     | Duração da operação do backend        |
| `backend_warnings_actual_length` | INTEGER  | Contagem de Avisos do backend            |
| `backend_errors_actual_length`   | INTEGER  | Contagem de Erros do backend              |

### Tabela de Configurações {/* #configurations-table */}

Armazena as configurações do aplicativo.

#### Campos {/* #fields-1 */}

| Campo   | Tipo                      | Descrição                |
|---------|---------------------------|----------------------------|
| `key`   | TEXT PRIMARY KEY NOT NULL | Chave de configuração          |
| `value` | TEXT                      | Valor de configuração (JSON) |

#### Chaves de configuração comuns {/* #common-configuration-keys */}

- `email_config`: Configurações de notificação por E-mail
- `ntfy_config`: Configurações de notificação NTFY
- `overdue_tolerance`: Configurações de tolerância de Backup atrasado
- `notification_templates`: Modelos de mensagem de notificação
- `daily_summary`: Modo de Resumo diário, agendamento, fuso horário, URL do painel público opcional e substituição de Destinatário SMTP opcional (`smtpRecipient`; vazio usa Configurações de e-mail; uma lista separada por vírgulas substitui esse destinatário e cada endereço recebe o mesmo resumo)
- `cron_service`: Agendamentos de tarefas Cron, incluindo `daily-summary-dispatch` (`minute hour * * *` de `daily_summary.utcTime`)
- `audit_retention_days`: Período de Retenção de log de auditoria (Padrão: 90 dias)
- `user.<userId>`: Preferências de idioma e exibição por Usuário (JSON). Criado quando o usuário salva ou importa preferências pela primeira vez. Excluído com a conta de usuário.

### Tabela de Versão do Banco de Dados {/* #database-version-table */}

Rastreia a versão do esquema do banco de dados para fins de migração.

#### Campos {/* #fields-2 */}

| Campo        | Tipo             | Descrição                |
|--------------|------------------|----------------------------|
| `version`    | TEXT PRIMARY KEY | Versão do banco de dados           |
| `applied_at` | DATETIME         | Quando a migração foi aplicada |

### Tabela de Usuários {/* #users-table */}

Armazena informações da conta de usuário para autenticação e controle de acesso.

#### Campos {/* #fields-3 */}

| Campo                   | Tipo                 | Descrição                         |
|-------------------------|----------------------|-------------------------------------|
| `id`                    | TEXT PRIMARY KEY     | Identificador único de usuário              |
| `username`              | TEXT UNIQUE NOT NULL | Nome de usuário para login                  |
| `password_hash`         | TEXT NOT NULL        | Senha com hash Bcrypt              |
| `is_admin`              | BOOLEAN NOT NULL     | Se o usuário tem privilégios de Admin   |
| `access_all_servers`    | INTEGER NOT NULL     | `1` quando o usuário vê todos os servidores atuais e futuros. Administradores permanecem em `1` |
| `access_group_id`       | TEXT                 | Quando `access_all_servers` é `0`, o único grupo que este usuário pode ver. Nulo sem linhas de `user_servers` significa Nenhum servidor. Excluir o grupo limpa este valor e não restaura o acesso a todos os servidores |
| `must_change_password`  | BOOLEAN              | Se a alteração de senha é necessária |
| `created_at`            | DATETIME             | Data/Hora de criação da conta          |
| `updated_at`       | DATETIME         | Data/Hora da últ. atualização                                                       |
| `last_login_at`         | DATETIME             | Data/Hora do último login bem-sucedido     |
| `last_login_ip`         | TEXT                 | Endereço IP do últ. login            |
| `failed_login_attempts` | INTEGER              | Contagem de tentativas de login com Falha      |
| `locked_until`          | DATETIME             | Expiração do bloqueio da conta (se Bloqueado) |

### Tabela de sessões {/* #sessions-table */}

Armazena dados de sessão do usuário para autenticação e segurança.

#### Campos {/* #fields-4 */}

| Campo             | Tipo              | Descrição                                                      |
|-------------------|-------------------|------------------------------------------------------------------|
| `id`              | TEXT PRIMARY KEY  | Identificador da sessão                                               |
| `user_id`         | TEXT              | Referência à tabela de Usuários (anulável para sessões não autenticadas) |
| `created_at`      | DATETIME          | Data/Hora de criação da sessão                                       |
| `last_accessed`   | DATETIME          | Data/Hora do último acesso                                            |
| `expires_at`      | DATETIME NOT NULL | Data/Hora de expiração da sessão                                     |
| `ip_address`      | TEXT              | Endereço IP da origem da sessão                                     |
| `user_agent`    | TEXT                              | String do User Agent                                              |
| `csrf_token`      | TEXT              | Token CSRF para a sessão                                       |
| `csrf_expires_at` | DATETIME          | Expiração do token CSRF                                            |

### Tabela de Log de auditoria {/* #audit-log-table */}

Armazena a Trilha de auditoria de Ações do usuário e eventos do Sistema.

#### Campos {/* #fields-5 */}

| Campo           | Tipo                              | Descrição                                                       |
|-----------------|-----------------------------------|-------------------------------------------------------------------|
| `id`            | INTEGER PRIMARY KEY AUTOINCREMENT | Identificador exclusivo da entrada do Log de auditoria                                 |
| `timestamp`     | DATETIME                          | Data/Hora do evento                                                   |
| `user_id`       | TEXT                              | Referência para a tabela de Usuários (anulável)                   |
| `username`      | TEXT                              | Nome de usuário no momento da ação                                |
| `action`        | TEXT NOT NULL                     | Ação realizada                                                    |
| `category`      | TEXT NOT NULL                     | Categoria da ação (ex: 'authentication', 'settings', 'backup')    |
| `target_type`   | TEXT                              | Tipo de Destino (ex: 'server', 'backup', 'user')                  |
| `target_id`     | TEXT                              | Identificador do Destino                                          |
| `details`       | TEXT                              | Detalhes adicionais (JSON)                                        |
| `ip_address`    | TEXT                              | Endereço IP do solicitante                                        |
| `user_agent`    | TEXT                              | String do User Agent                                              |
| `status`        | TEXT NOT NULL                     | Status da ação ('success', 'failure', 'error')                    |
| `error_message` | TEXT                              | Mensagem de erro se a ação teve Falha                             |

### Tabela de Chaves de API {/* #api-keys-table */}

Armazena hashes de Chaves de API para as APIs HTTP externas. O segredo em texto simples é exibido apenas uma vez na criação e Nunca é armazenado.

#### Campos {/* #fields-6 */}

| Campo          | Tipo             | Descrição                                                |
|----------------|------------------|----------------------------------------------------------|
| `id`           | TEXT PRIMARY KEY | Identificador único da chave                             |
| `name`         | TEXT NOT NULL    | Nome de exibição                                         |
| `key_hash`     | TEXT UNIQUE      | Hash SHA-256 do segredo                                  |
| `key_prefix`   | TEXT             | Quatro primeiros caracteres do segredo (para impressões digitais) |
| `key_suffix`   | TEXT             | Quatro últimos caracteres do segredo (para impressões digitais)   |
| `scope`        | TEXT NOT NULL    | `upload` ou `read`                                       |
| `description`  | TEXT             | Descrição opcional                                     |
| `enabled`      | INTEGER          | `1` quando a chave está ativa                               |
| `created_at`   | DATETIME         | Data/Hora de criação                                       |
| `created_by`   | TEXT             | ID do usuário do administrador que criou a chave         |
| `expires_at`   | DATETIME         | Expiração opcional                                          |
| `last_used_at` | DATETIME         | Último uso com Sucesso                                      |
| `usage_count`  | INTEGER          | Contagem de usos com Sucesso                                     |
| `group_id`     | TEXT             | Grupo opcional para uma chave de Leitura ou Upload. Nulo significa Todos os servidores. Excluir o grupo desativa a chave e mantém este valor |

Chaves de configuração relacionadas na tabela `configurations`: `external_api_require_api_key`, `ip_trusted_proxies`, `admin_ip_allowlist`, `external_api_ip_allowlist`, `upload_limits`.

### Tabela de entregas do Resumo diário {/* #daily-summary-deliveries-table */}

Registro por Canal para entrega de E-mail de Resumo diário. Linhas legadas podem incluir um canal `ntfy` de versões anteriores. Cada ocorrência agendada (ou envio manual exclusivo) tem no máximo uma linha por canal. Payloads renderizados são armazenados antes do envio para que as tentativas mantenham o mesmo snapshot. Linhas com mais de 30 dias são removidas.

Se o processo encerrar após um provedor aceitar uma mensagem, mas antes que o Sucesso seja registrado, esse canal pode ser tentado novamente (pelo menos uma vez).

#### Campos {/* #fields-7 */}

| Campo              | Tipo             | Descrição                                                                 |
|--------------------|------------------|-----------------------------------------------------------------------------|
| `id`               | TEXT PRIMARY KEY | Identificador único de entrega                                                  |
| `occurrence_key`   | TEXT NOT NULL    | Chave agendada `scheduled:UTC:{date}:{HH:mm}` ou `manual:{uuid}`             |
| `channel`          | TEXT NOT NULL    | `email` ou `ntfy`                                                           |
| `trigger`          | TEXT NOT NULL    | `scheduled`, `manual` ou `retry`                                           |
| `summary_date`     | TEXT NOT NULL    | Data do calendário local para o snapshot                                        |
| `time_zone`        | TEXT NOT NULL    | Fuso horário IANA salvo                                                         |
| `payload_json`     | TEXT             | Assunto renderizado, HTML, texto e campos NTFY                               |
| `state`            | TEXT NOT NULL    | `pending`, `sending`, `sent` ou `failed`                                   |
| `attempt_count`    | INTEGER          | Tentativas de entrega                                                           |
| `next_retry_at`    | DATETIME         | Quando um Canal com Falha pode ser reivindicado novamente                                  |
| `lease_expires_at` | DATETIME         | Lease de reivindicação; um lease obsoleto pode ser recuperado                                 |
| `error`            | TEXT             | Último erro, se houver                                                          |
| `created_at`       | DATETIME         | Data/Hora de criação da linha                                                      |
| `updated_at`       | DATETIME         | Data/Hora da últ. atualização                                                       |
| `sent_at`          | DATETIME         | Data/Hora de Sucesso                                                           |
| `report_kind`      | TEXT NOT NULL    | `full` para o resumo do administrador, `group` para um Resumo do grupo          |
| `group_report_id`  | TEXT             | Relatório de grupo que gerou uma linha de grupo                                     |
| `group_id`         | TEXT             | ID do grupo capturado quando a linha do grupo foi Criado                           |
| `group_name`       | TEXT             | Nome do grupo capturado quando a linha do grupo foi Criado                         |
| `scope_json`       | TEXT             | IDs de Servidor incluídos em um snapshot de grupo                                    |
| `audience_fingerprint` | TEXT         | Hash desses IDs de servidor e Destinatários. Uma nova tentativa para quando não corresponder mais |
| `retry_blocked`    | INTEGER NOT NULL | `1` quando uma nova tentativa de grupo Pendente não deve ser enviada                            |

Um índice exclusivo em `(occurrence_key, channel)` evita envios duplicados da mesma ocorrência no mesmo Canal. As chaves de ocorrência de grupo anexam `:group:{reportId}`, portanto, um relatório de grupo não substitui a linha de resumo completo para o mesmo minuto.

`server_groups` armazena o ID do grupo, Nome exclusivo e `notification_recipients_json` para Backup e E-mail atrasado. Essa lista é separada dos Destinatários do Resumo diário. `daily_summary_group_reports` armazena um relatório por grupo (`recipients_json`, sinalizador Habilitado e o último resultado). `daily_summary_delivery_recipients` armazena cada resultado de destinatário para uma entrega de grupo. Excluir um grupo limpa as referências de Servidor e Usuário, desabilita as Chaves de API de Leitura e Upload que armazenaram o ID do grupo e remove a linha do relatório. As linhas de entrega permanecem.

## Gerenciamento de sessão {/* #session-management */}

### Armazenamento de sessão baseado em banco de dados {/* #database-backed-session-storage */}

As sessões são armazenadas no banco de dados com fallback na memória:
- **Armazenamento principal**: Tabela de sessões baseada em banco de dados
- **Fallback**: Armazenamento na memória (suporte legado ou casos de erro)
- **ID da sessão**: String aleatória criptograficamente segura
- **Expiração**: 90 dias a partir da criação da sessão; o login inicia uma nova sessão. A inicialização em produção e a Restauração de banco de dados limpam as sessões existentes.
- **Proteção CSRF**: Proteção contra falsificação de solicitação entre sites
- **Limpeza automática**: Sessões Expirado são removidas automaticamente

### Endpoints da API de sessão {/* #session-api-endpoints */}

- `POST /api/session`: Criar nova sessão
- `GET /api/session`: Validar sessão existente
- `DELETE /api/session`: Destruir sessão
- `GET /api/csrf`: Obter token CSRF

## Índices {/* #indexes */}

O banco de dados inclui vários índices para desempenho ideal de consulta:

- **Chaves primárias**: Todas as tabelas possuem índices de chave primária
- **Chaves estrangeiras**: Referências de Servidor na tabela de backups, referências de usuário em sessões e log de auditoria
- **Otimização de consulta**: Índices em campos consultados com frequência
- **Índices de data**: Índices em campos de data para consultas baseadas em tempo
- **Índices de usuário**: Índice de Nome de usuário para pesquisas rápidas de usuários
- **Índices de sessão**: Índices de expiração e user_id para gerenciamento de sessão
- **Índices de auditoria**: Índices de Data/Hora, user_id, ação, Categoria e Status para consultas de auditoria
- **Índices de Chaves de API**: Hash exclusivo, além de pesquisas de Habilitado/Escopo para autenticação

## Relacionamentos {/* #relationships */}

- **Servidores → Backup**: Relacionamento um-para-muitos
- **Usuários → Sessões**: Relacionamento um-para-muitos (sessões podem existir sem usuários)
- **Usuários → Log de auditoria**: Relacionamento um-para-muitos (entradas de auditoria podem existir sem usuários)
- **Usuários → Chaves de API**: Relacionamento um-para-muitos via `created_by` (as chaves permanecem após o usuário ser excluído)
- **Backup → Mensagens**: Arrays JSON incorporados
- **Configurações**: Armazenamento de chave-valor

## Tipos de dados {/* #data-types */}

- **TEXT**: Dados de string, arrays JSON
- **INTEGER**: Dados numéricos, contagens de arquivos, tamanhos
- **REAL**: Números de ponto flutuante, durações
- **DATETIME**: Dados de Data/Hora
- **BOOLEAN**: Valores verdadeiro/falso

## Valores de Status de Backup {/* #backup-status-values */}

- **Sucesso**: Backup concluído com sucesso
- **Aviso**: Backup concluído com Avisos
- **Erro**: Backup concluído com Erros
- **Fatal**: Backup falhou de forma Fatal

## Consultas comuns {/* #common-queries */}

### Obter o backup mais recente de um Servidor {/* #get-latest-backup-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC 
LIMIT 1;
```

### Obter Todos os backups de um Servidor {/* #get-all-backups-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC;
```

### Obter resumo do Servidor {/* #get-server-summary */}

```sql
SELECT 
  s.name,
  s.alias,
  COUNT(b.id) as backup_count,
  MAX(b.date) as last_backup,
  b.status as last_status
FROM servers s
LEFT JOIN backups b ON s.id = b.server_id
GROUP BY s.id;
```

### Obter resumo geral {/* #get-overall-summary */}

```sql
SELECT 
  COUNT(DISTINCT s.id) as total_servers,
  COUNT(b.id) as total_backups_runs,
  COUNT(DISTINCT s.id || ':' || b.backup_name) as total_backups,
  COALESCE(SUM(b.uploaded_size), 0) as total_uploaded_size,
  (
    SELECT COALESCE(SUM(b2.known_file_size), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_storage_used,
  (
    SELECT COALESCE(SUM(b2.size_of_examined_files), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_backuped_size
FROM servers s
LEFT JOIN backups b ON b.server_id = s.id;
```

### Limpeza de banco de dados {/* #database-cleanup */}

```sql
-- Delete old backups (older than 30 days)
DELETE FROM backups 
WHERE date < datetime('now', '-30 days');

-- Delete servers with no backups
DELETE FROM servers 
WHERE id NOT IN (SELECT DISTINCT server_id FROM backups);
```

## Mapeamento de JSON para banco de dados {/* #json-to-database-mapping */}

### Mapeamento do corpo da solicitação da API para colunas do banco de dados {/* #api-request-body-to-database-columns-mapping */}

Quando o duplicati envia dados de Backup via HTTP POST, a estrutura JSON é mapeada para as colunas do banco de dados:

```json
{
  "Data": {
    "ExaminedFiles": 15399,           // → examined_files
    "OpenedFiles": 1861,              // → opened_files
    "AddedFiles": 1861,               // → added_files
    "SizeOfExaminedFiles": 11086692615, // → size_of_examined_files
    "SizeOfOpenedFiles": 13450481,    // → size_of_opened_files
    "SizeOfAddedFiles": 13450481,     // → size_of_added_files
    "SizeOfModifiedFiles": 0,         // → size_of_modified_files
    "ParsedResult": "Success",        // → status
    "BeginTime": "2025-04-21T23:45:46.9712217Z", // → begin_time and date
    "Duration": "00:00:51.3856057",   // → duration_seconds (calculated)
    "WarningsActualLength": 0,        // → warnings_actual_length
    "ErrorsActualLength": 0           // → errors_actual_length
  },
  "Extra": {
    "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", // → server_id
    "machine-name": "WSJ-SER5",       // → server name
    "backup-name": "WSJ-SER5 Local files", // → backup_name
    "backup-id": "DB-2"               // → backup_id
  }
}
```

**Nota**: O campo `size` na tabela de backups armazena `SizeOfExaminedFiles` e `uploaded_size` armazena o tamanho real Enviado/transferido da operação de backup.
