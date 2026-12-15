# Alterações de API incompatíveis com versões anteriores {/* #backward-incompatible-api-changes */}

Este documento descreve as alterações significativas (breaking changes) nos endpoints da API externa em diferentes versões do duplistatus. Endpoints de API externa são aqueles projetados para uso por outros aplicativos e Integrações (por exemplo, integração com o Homepage).

## Visão geral {/* #overview */}

Este documento aborda alterações significativas nos endpoints da API externa que afetam integrações, scripts e aplicativos que consomem esses endpoints. Para endpoints de API interna usados pela interface web, as alterações são tratadas automaticamente e não requerem atualizações manuais.

:::note
Os endpoints da API externa são mantidos para compatibilidade com versões anteriores sempre que possível. Alterações significativas são introduzidas apenas quando necessário para consistência, segurança ou melhorias de funcionalidade.
:::

## Alterações específicas de versão {/* #version-specific-changes */}

### Versão 1.3.0 {/* #version-130 */}

**Nenhuma alteração significativa nos endpoints da API externa**

### Versão 1.2.1 {/* #version-121 */}

**Nenhuma alteração significativa nos endpoints da API externa**

### Versão 1.1.x {/* #version-11x */}

**Nenhuma alteração significativa nos endpoints da API externa**

### Versão 1.0.x {/* #version-10x */}

**Nenhuma alteração significativa nos endpoints da API externa**

### Versão 0.9.x {/* #version-09x */}

**Nenhuma alteração significativa nos endpoints da API externa**

A versão 0.9.x introduz autenticação e exige que Todos os Usuários façam Entrar. Ao atualizar da versão 0.8.x:

1. **Autenticação necessária**: Todas as páginas e endpoints da API interna agora exigem autenticação
2. **Conta de Admin Padrão**: Uma conta de Admin padrão é Criado automaticamente:
   - Nome de usuário: `admin`
   - Senha: `Duplistatus09` (deve ser alterada no primeiro acesso)
3. **Invalidação de sessão**: Todas as sessões existentes são invalidadas
4. **Acesso à API externa**: Endpoints da API externa (`/api/summary`, `/api/lastbackup`, `/api/lastbackups`, `/api/upload`) permanecem sem autenticação para compatibilidade com integrações e duplicati

### Versão 0.8.x {/* #version-08x */}

**Nenhuma alteração significativa nos endpoints da API externa**

A versão 0.8.x não introduz nenhuma alteração significativa nos endpoints da API externa. Os seguintes endpoints permanecem inalterados:

- `/api/summary` - Estrutura de resposta inalterada
- `/api/lastbackup/{serverId}` - Estrutura de resposta inalterada
- `/api/lastbackups/{serverId}` - Estrutura de resposta inalterada
- `/api/upload` - Formato de solicitação/resposta inalterado

#### Melhorias de segurança {/* #security-enhancements */}

Embora não tenham sido feitas alterações significativas nos endpoints de APIs externas, a Versão 0.8.x inclui melhorias de segurança:

- **Proteção CSRF**: A validação de token CSRF é aplicada para solicitações de API que alteram o estado, mas as APIs externas permanecem compatíveis
- **Segurança de Senha**: Os endpoints de Senha estão restritos à interface do Usuário por motivos de segurança

:::note
Estas melhorias de segurança não afetam os endpoints de APIs externas usados para leitura de dados de Backup. Se você possui scripts Personalizado usando endpoints internos, eles podem exigir o tratamento de token CSRF.
:::

### Versão 0.7.x {/* #version-07x */}

A Versão 0.7.x introduz várias alterações significativas nos endpoints de APIs externas que exigem atualizações nas Integrações externas.

#### Alterações significativas {/* #breaking-changes */}

##### Renomeação de campos {/* #field-renaming */}

- `totalMachines` → `totalServers` no endpoint `/api/summary`
- `machine` → `server` em objetos de resposta da API
- `backup_types_count` → `backup_jobs_count` no endpoint `/api/lastbackups/{serverId}`

##### Alterações no caminho do endpoint {/* #endpoint-path-changes */}

- Todos os endpoints de API que usavam anteriormente `/api/machines/...` agora usam `/api/servers/...`
- Os nomes dos parâmetros mudaram de `machine_id` para `server_id` (a codificação de URL ainda funciona com ambos)

#### Alterações na estrutura de resposta {/* #response-structure-changes */}

A estrutura de resposta para vários endpoints foi atualizada para fins de consistência:

##### `/api/summary` {/* #apisummary */}

**Antes (0.6.x e anteriores):**

```json
{
  "totalMachines": 3,
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

**Depois (0.7.x+):**

```json
{
  "totalServers": 3,  // Changed from "totalMachines"
  "totalBackupsRuns": 9,
  "totalBackups": 9,
  "totalUploadedSize": 2397229507,
  "totalStorageUsed": 43346796938,
  "totalBackupSize": 126089687807,
  "overdueBackupsCount": 2,
  "secondsSinceLastBackup": 7200
}
```

##### `/api/lastbackup/{serverId}` {/* #apilastbackupserverid */}

**Antes (0.6.x e anteriores):**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

**Depois (0.7.x+):**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Backup Name",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backup": {
    // ... backup details
  },
  "status": 200
}
```

##### `/api/lastbackups/{serverId}` {/* #apilastbackupsserverid */}

**Antes (0.6.x e anteriores):**

```json
{
  "machine": {  // Changed to "server"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_types_count": 2,  // Changed to "backup_jobs_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

**Depois (0.7.x+):**

```json
{
  "server": {  // Changed from "machine"
    "id": "unique-server-id",
    "name": "Server Name",
    "backup_name": "Default Backup",
    "backup_id": "backup-id",
    "created_at": "2024-03-20T10:00:00Z"
  },
  "latest_backups": [
    // ... backup array
  ],
  "backup_jobs_count": 2,  // Changed from "backup_types_count"
  "backup_names": ["Files", "Databases"],
  "status": 200
}
```

## Etapas de migração {/* #migration-steps */}

Se você estiver atualizando de uma versão anterior à 0.7.x, siga estas etapas:

1. **Atualizar referências de campo**: Substitua todas as referências aos nomes de campos antigos pelos novos
   - `totalMachines` → `totalServers`
   - `backup_types_count` → `backup_jobs_count`

2. **Atualizar chaves de objeto**: Altere `machine` para `server` na análise de resposta
   - Atualize qualquer código que acesse `response.machine` para `response.server`

3. **Atualizar caminhos de endpoint**: Altere quaisquer endpoints que usem `/api/machines/...` para `/api/servers/...`
   - Nota: Os parâmetros ainda podem aceitar identificadores antigos; os caminhos devem ser atualizados

4. **Testar integração**: Verifique se sua integração funciona com a nova estrutura da API
   - Testar todos os endpoints que sua aplicação usa
   - Verifique se a análise de resposta lida corretamente com os novos nomes de campos

5. **Atualizar documentação**: Atualize qualquer documentação interna que faça referência à API antiga
   - Atualize exemplos de API e referências de nomes de campos

## Compatibilidade {/* #compatibility */}

### Compatibilidade com versões anteriores {/* #backward-compatibility */}

- **Versão 1.2.1**: Totalmente compatível com a estrutura da API 1.1.x
- **Versão 1.1.x**: Totalmente compatível com a estrutura da API 1.0.x
- **Versão 1.0.x**: Totalmente compatível com a estrutura da API 0.9.x
- **Versão 0.9.x**: Totalmente compatível com a estrutura da API 0.8.x
- **Versão 0.8.x**: Totalmente compatível com a estrutura da API 0.7.x
- **Versão 0.7.x**: Não é compatível com versões anteriores à 0.7.x
  - Nomes de campos antigos não funcionarão
  - Caminhos de endpoint antigos não funcionarão

### Suporte futuro {/* #future-support */}

- Nomes de campos antigos de versões anteriores à 0.7.x não são suportados
- Caminhos de endpoint antigos de versões anteriores à 0.7.x não são suportados
- Versões futuras manterão a estrutura Atual da API, a menos que alterações significativas sejam necessárias

## Resumo dos endpoints da API externa {/* #summary-of-external-api-endpoints */}

Os seguintes endpoints da API externa são mantidos para compatibilidade com versões anteriores e permanecem sem autenticação:

| Endpoint | Método | Descrição | Alterações significativas |
|----------|--------|-------------|------------------|
| `/api/summary` | GET | Resumo geral de operações de Backup | 0.7.x: `totalMachines` → `totalServers` |
| `/api/lastbackup/{serverId}` | GET | Backup mais recente para um Servidor | 0.7.x: `machine` → `server` |
| `/api/lastbackups/{serverId}` | GET | Backups mais recentes para todos os Jobs de backup | 0.7.x: `machine` → `server`, `backup_types_count` → `backup_jobs_count` |
| `/api/upload` | POST | Upload de dados de backup do duplicati | Sem alterações significativas |

## Precisa de Ajuda? {/* #need-help */}

Se você precisar de assistência para atualizar sua integração:

- **Referência da API**: Verificar a [Referência da API](../api-reference/overview.md) para a documentação atual dos endpoints
- **APIs externas**: Consulte [APIs externas](../api-reference/external-apis.md) para obter a documentação detalhada dos endpoints
- **Guia de migração**: Analise o [Guia de migração](version_upgrade.md) para informações gerais sobre migração
- **Notas de versão**: Analise as [Notas de versão](../release-notes/0.8.x.md) específicas da Versão para obter contexto adicional
- **Support**: Abra um issue no [GitHub](https://github.com/wsj-br/duplistatus/issues) para obter suporte
