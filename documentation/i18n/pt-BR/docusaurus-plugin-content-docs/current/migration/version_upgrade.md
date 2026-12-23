# Guia de migração {/* #migration-guide */}

Este guia explica como atualizar entre versões do duplistatus. As migrações são automáticas — o esquema do banco de dados é atualizado automaticamente ao iniciar uma nova versão.

Etapas manuais são necessárias apenas se você personalizou os Modelos de notificação (a versão 0.8.x alterou as variáveis de modelo) ou integrações de API externas que precisam ser atualizadas (a versão 0.7.x alterou os nomes dos campos da API, a versão 0.9.x requer autenticação).

## Visão geral {/* #overview */}

O duplistatus migra automaticamente o esquema do seu banco de dados durante a atualização. O Sistema:

1. Cria um Backup do seu banco de dados antes de fazer alterações
2. Atualiza o esquema do banco de dados para a Versão mais recente
3. Preserva Todos os dados existentes (Servidores, backups, Configurações)
4. Verifica se a migração foi concluída com êxito

## Fazendo Backup do seu banco de dados antes da migração {/* #backing-up-your-database-before-migration */}

Antes de atualizar para uma nova versão, é recomendável criar um Backup do seu banco de dados. Isso garante que você possa restaurar seus dados caso algo dê errado durante o processo de migração.

### Se você estiver executando a versão 1.2.1 ou posterior {/* #if-youre-running-version-121-or-later */}

Use a função de Backup de banco de dados integrada:

1. Navegue até [Configurações → Manutenção do banco de dados](../user-guide/settings/database-maintenance.md) na interface web
2. Na seção **Backup de banco de dados**, selecione um Formato de backup:
   - **Arquivo de banco de dados (.db)**: Formato binário - backup mais rápido, preserva toda a estrutura do banco de dados exatamente
   - **Dump SQL (.sql)**: Formato de texto - instruções SQL legíveis por humanos
3. Clique em **Baixar backup**
4. O arquivo de backup será baixado para o seu computador com um nome de arquivo contendo o registro de data e hora

Para mais Detalhes, consulte a documentação de [Manutenção do banco de dados](../user-guide/settings/database-maintenance.md#database-backup).

Para uma restauração completa em outra instância, preserve também o arquivo `/app/data/.duplistatus.key` correspondente. A exportação do banco de dados não o inclui. Mantenha a chave privada e retenha suas permissões `0400`. Sem essa chave, você precisará inserir novamente as configurações criptografadas, como senhas de SMTP e do servidor duplicati.

### Se você estiver executando uma versão anterior à 1.2.1 {/* #if-youre-running-a-version-before-121 */}

#### Backup {/* #backup */}

Você deve fazer o Backup do banco de dados manualmente antes de prosseguir. O arquivo do banco de dados está localizado em `/app/data/backups.db` dentro do contêiner.

##### Para usuários de Linux {/* #for-linux-users */}
Se você estiver no Linux, não se preocupe em iniciar contêineres auxiliares. Você pode usar o comando nativo `cp` para extrair o banco de dados diretamente do contêiner em execução para o seu host.

###### Usando Docker ou Podman: {/* #using-docker-or-podman */}

```bash
# Replace 'duplistatus' with your actual container name if different
docker cp duplistatus:/app/data/backups.db ./duplistatus-backup-$(date +%Y%m%d).db
```

(Se estiver usando Podman, basta substituir `docker` por `podman` no comando acima.)

##### Para usuários de Windows {/* #for-windows-users */}
Se você estiver executando o Docker Desktop no Windows, você tem duas maneiras simples de lidar com isso sem usar a linha de comando:

###### Opção A: Usar o Docker Desktop (Mais fácil) {/* #option-a-use-docker-desktop-easiest */}
1. Abra o Painel do Docker Desktop.
2. Vá para a guia Containers e clique no seu contêiner duplistatus.
3. Clique na guia Arquivos.
4. Navegue até `/app/data/`.
5. Clique com o botão direito em `backups.db` e selecione **Salvar como...** para baixá-lo para suas pastas do Windows.

###### Opção B: Usar o PowerShell {/* #option-b-use-powershell */}
Se você prefere o terminal, pode usar o PowerShell para copiar o arquivo para sua Área de Trabalho:

```powershell
docker cp duplistatus:/app/data/backups.db $HOME\Desktop\duplistatus-backup.db
```

##### Se você usa Bind Mounts {/* #if-you-use-bind-mounts */}
Se você configurou originalmente seu contêiner usando um bind mount (por exemplo, você mapeou uma pasta local como `/opt/duplistatus` para o contêiner), você não precisa de comandos Docker. Basta copiar o arquivo usando seu gerenciador de arquivos:
- Linux: `cp /path/to/your/folder/backups.db ~/backups.db`
- Windows: Basta copiar o arquivo no **File Explorer** da pasta que você designou durante a configuração.

#### Restaurando seus dados {/* #restoring-your-data */}
Se você precisar restaurar seu banco de dados a partir de um backup anterior, siga as etapas abaixo de acordo com seu sistema operacional.

:::info[IMPORTANTE] 
Pare o contêiner antes de restaurar o banco de dados para evitar corrupção de arquivos.
:::

##### Para usuários de Linux {/* #for-linux-users-1 */}
A maneira mais fácil de restaurar é "enviar" o arquivo de backup de volta para o caminho de armazenamento interno do contêiner.

###### Usando Docker ou Podman: {/* #using-docker-or-podman-1 */}

```bash
# stop the container
docker stop duplistatus

# Replace 'duplistatus-backup.db' with your actual backup filename
docker cp ./duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### Para usuários de Windows {/* #for-windows-users-1 */}
Se você estiver usando o Docker Desktop, pode realizar a restauração via interface gráfica ou PowerShell.

###### Opção A: Usar o Docker Desktop (GUI) {/* #option-a-use-docker-desktop-gui */}
1. Certifique-se de que o contêiner duplistatus esteja em execução (o Docker Desktop exige que o contêiner esteja ativo para fazer upload de arquivos via GUI).
2. Vá para a guia Arquivos nas suas Configurações de contêiner.
3. Navegue até `/app/data/`.
4. Clique com o botão direito no backups.db existente e selecione Excluir.
5. Clique no botão Importar (ou clique com o botão direito na área da pasta) e selecione seu arquivo de backup do seu computador.

Renomeie o arquivo importado exatamente para backups.db se ele tiver uma Data/Hora no nome.

Reinicie o contêiner.

###### Opção B: Usar o PowerShell {/* #option-b-use-powershell-1 */}

```powershell
# Copy the file from your Desktop back into the container
docker cp $HOME\Desktop\duplistatus-backup.db duplistatus:/app/data/backups.db

# Restart the container
docker start duplistatus
```

##### Se você usa Bind Mounts {/* #if-you-use-bind-mounts-1 */}
Se você estiver usando uma pasta local mapeada para o contêiner, não precisa de comandos especiais.

1. Pare o contêiner.
2. Copie manualmente seu arquivo de backup para a pasta mapeada (por exemplo, `/opt/duplistatus` ou `C:\duplistatus_data`).
3. Certifique-se de que o arquivo esteja nomeado exatamente como `backups.db`.
4. Inicie o contêiner.

:::note
Se você restaurar o banco de dados manualmente, poderá encontrar Erros de permissão.

Verificar os logs do contêiner e ajuste as permissões, se necessário. Consulte a seção [Solução de problemas](#troubleshooting-your-restore--rollback) abaixo para obter mais informações.
::: 

## Processo de migração automática {/* #automatic-migration-process */}

Quando você inicia uma nova Versão, as migrações são executadas automaticamente:

1. **Backup**: Um backup com Data/Hora é Criado no seu diretório de dados
2. **Atualização de esquema**: As tabelas e campos do banco de dados são atualizados conforme necessário
3. **Migração de dados**: Todos os dados existentes são preservados e migrados
4. **Verificação**: O Sucesso da migração é registrado

### Monitorando a migração {/* #monitoring-migration */}

Verificar os logs do Docker para monitorar o progresso da migração:

```bash
docker logs <container-name>
```

Procure por mensagens como:
- `"Found X pending migrations"`
- `"Running consolidated migration X.0..."`
- `"Migration X.0 completed successfully"`
- `"Database backup created: /path/to/backups-copy-YYYY-MM-DDTHH-MM-SS.db"`
- `"All migrations completed successfully"`

## Notas de migração específicas da Versão {/* #version-specific-migration-notes */}

### Atualizando para a Versão 1.6.0 (Esquema v4.5) {/* #upgrading-to-version-160-schema-v45 */}

- As migrações 4.4 e 4.5 são executadas automaticamente na inicialização. Os servidores existentes iniciam como Sem grupo; o Histórico de backup, o acesso do Usuário e os escopos de chaves de API são preservados. Não é necessário reagrupar ou substituir chaves.
- Se você usa [group-scoped upload keys](../user-guide/settings/api-keys-settings.md), mova os servidores já registrados para o grupo correspondente antes de alterná-los para essas chaves. Um novo servidor entra no grupo da chave em seu primeiro Upload; um servidor já registrado por **Coletar logs de backup** não é movido por um upload.
- A inicialização em produção limpa as sessões existentes. Entre novamente após a atualização. Novas sessões autenticadas expiram após 90 dias, a menos que sejam invalidadas antes.
- Após o próximo Entrar, os valores de navegador existentes para idioma, tema, Local de formato e as outras Configurações de exibição são importados uma vez para a conta conectada.
- Um intervalo de verificação de backup atrasado armazenado existente permanece inalterado. Novas instalações verificam se há Backups atrasados a cada 10 minutos.
- Modelos de notificação armazenados não modificados são atualizados automaticamente para incluir `{server_group}`. Se você personalizou um modelo, adicione `{server_group}` manualmente ou redefina esse modelo ou todos os Modelos para o Padrão em [Configurações → Modelos](../user-guide/settings/notification-templates.md).

Consulte as [release notes](../release-notes.md) para saber o que mudou.

### Atualizando para a Versão 0.9.x ou posterior (Esquema v4.0) {/* #upgrading-to-version-09x-or-later-schema-v40 */}

:::warning
**A autenticação agora é obrigatória.** Todos os usuários devem entrar após a atualização.
:::

#### O que muda automaticamente {/* #what-changes-automatically */}

- O esquema do banco de dados migra da v3.1 para a v4.0
- Novas tabelas criadas: `users`, `sessions`, `audit_log`
- Conta de Admin padrão criada automaticamente
- Todas as sessões existentes invalidadas

#### O que você deve fazer {/* #what-you-must-do */}

1. **Entrar** com as credenciais de Admin padrão:
   - Nome de usuário: `admin`
   - Senha: `Duplistatus09`
2. **Alterar a senha** quando solicitado (obrigatório no primeiro acesso)
3. **Criar usuário** para outros usuários (Configurações → Usuários)
4. **Atualizar integrações** de API externas para incluir autenticação (consulte [Backward-incompatible API changes](api-changes.md))
5. **Configurar** a Retenção de log de auditoria se necessário (Configurações → Log de auditoria)

#### Se você estiver Bloqueado {/* #if-youre-locked-out */}

Use a ferramenta de recuperação de Admin:

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

Consulte [Admin Recovery Guide](../user-guide/admin-recovery.md) para Detalhes.

### Atualizando para a Versão 0.8.x {/* #upgrading-to-version-08x */}

#### O que muda automaticamente {/* #what-changes-automatically-1 */}

- Esquema do banco de dados atualizado para v3.1
- Chave mestra gerada para criptografia (armazenada em `.duplistatus.key`)
- Sessões invalidadas (novas sessões protegidas por CSRF criadas)
- Senhas criptografadas usando o novo Sistema

#### O que você deve fazer {/* #what-you-must-do-1 */}

1. **Atualizar modelos** de notificação se você os personalizou:
   - Substitua `{backup_interval_value}` e `{backup_interval_type}` por `{backup_interval}`
   - Os Modelos Padrão são atualizados automaticamente

#### Notas de segurança {/* #security-notes */}

- Certifique-se de que o arquivo `.duplistatus.key` esteja com backup (possui permissões 0400)
- As sessões expiram após 24 horas

### Atualizando para a Versão 0.7.x {/* #upgrading-to-version-07x */}

#### O que muda automaticamente {/* #what-changes-automatically-2 */}

- A tabela `machines` foi renomeada para `servers`
- Os campos `machine_id` foram renomeados para `server_id`
- Novos campos adicionados: `alias`, `notes`, `created_at`, `updated_at`

#### O que você deve fazer {/* #what-you-must-do-2 */}

1. **Atualize as integrações de API externas**:
   - Altere `totalMachines` → `totalServers` em `/api/summary`
   - Altere `machine` → `server` nos objetos de resposta da API
   - Altere `backup_types_count` → `backup_jobs_count` em `/api/lastbackups/{serverId}`
   - Atualize os caminhos de endpoint de `/api/machines/...` para `/api/servers/...`
2. **Atualize os modelos de notificação**:
   - Substitua `{machine_name}` por `{server_name}`

Consulte [Alterações de API incompatíveis com versões anteriores](api-changes.md) para obter etapas detalhadas de migração da API.

## Lista de verificação pós-migração {/* #post-migration-checklist */}

Após a atualização, verifique:

- [ ] Todos os servidores aparecem corretamente no painel
- [ ] O Histórico de backup está completo e acessível
- [ ] As Notificações funcionam (testar NTFY/E-mail)
- [ ] As Integrações de API externas funcionam (se aplicável)
- [ ] As Configurações estão acessíveis e corretas
- [ ] O Monitoramento de backup funciona corretamente
- [ ] Login realizado com sucesso (0.9.x+)
- [ ] Senha de Admin padrão alterada (0.9.x+)
- [ ] Contas de Usuário criadas para outros Usuários (0.9.x+)
- [ ] Integrações de API externas atualizadas com autenticação (0.9.x+)

## Solução de problemas {/* #troubleshooting */}

### Falhas na migração {/* #migration-fails */}

1. Verificar espaço em disco (o backup requer espaço)
2. Verificar permissões de gravação no diretório de dados
3. Analisar logs do contêiner em busca de Erros específicos
4. Restaurar a partir do backup, se necessário (consulte Reversão abaixo)

### Dados ausentes após a migração {/* #data-missing-after-migration */}

1. Verificar se o backup foi Criado (verificar diretório de dados)
2. Analisar logs do contêiner em busca de Mensagens de criação de backup
3. Verificar a integridade do arquivo de banco de dados

### Problemas de autenticação (0.9.x+) {/* #authentication-issues-09x */}

1. Verificar se a conta de Admin padrão existe (verificar logs)
2. Tentar credenciais padrão: `admin` / `Duplistatus09`
3. Usar a ferramenta de recuperação de Admin se estiver Bloqueado
4. Verificar se a tabela `users` existe no banco de dados

### Erros de API {/* #api-errors */}

1. Analisar [Alterações de API incompatíveis com versões anteriores](api-changes.md) para atualizações de endpoint
2. Atualizar integrações externas com novos nomes de campo
3. Adicionar autenticação às solicitações de API (0.9.x+)
4. Testar endpoints da API após a migração

### Problemas com a chave mestra (0.8.x+) {/* #master-key-issues-08x */}

1. Certifique-se de que o arquivo `.duplistatus.key` esteja acessível
2. Verifique se as permissões do arquivo são 0400
3. Verifique os logs do contêiner em busca de Erros de geração de chave

### Configuração de DNS do Podman {/* #podman-dns-configuration */}

Se você estiver usando o Podman e encontrar problemas de conectividade de rede após a atualização, talvez precise configurar as Configurações de DNS para o seu contêiner. Consulte a [seção de configuração de DNS](../installation/installation.md#configuring-dns-for-podman-containers) no guia de instalação para obter Detalhes.

## Procedimento de reversão {/* #rollback-procedure */}

Se você precisar reverter para uma Versão Anterior:

1. **Interrompa o container**: `docker stop <container-name>` (ou `podman stop <container-name>`)
2. **Encontre seu Backup**: 
   - Se você criou um backup usando a interface web (Versão 1.2.1+), use esse arquivo de backup baixado
   - Se você criou um backup de volume manual, extraia-o primeiro
   - Backups de migração automática estão localizados no diretório de dados (arquivos `.db` com carimbo de data/hora)
3. **Restaure o banco de dados**: 
   - **Para backups da interface web (Versão 1.2.1+)**: Use a função de restauração em **Configurações → Manutenção do banco de dados** (consulte [Manutenção do banco de dados](../user-guide/settings/database-maintenance.md#database-restore))
   - **Para backups manuais**: Substitua `backups.db` no seu diretório/volume de dados pelo arquivo de backup
4. **Use a Versão anterior da imagem**: Faça o pull e execute a imagem do container anterior
5. **Iniciar o contêiner**: Inicie com a Versão anterior

:::warning
A reversão pode causar perda de dados se o esquema mais recente for incompatível com a Versão mais antiga. Sempre garanta que você tenha um Backup recente antes de tentar a reversão.
:::

### Solução de problemas da sua restauração / reversão {/* #troubleshooting-your-restore--rollback */}

Se o aplicativo não iniciar ou seus dados não aparecerem após uma restauração ou reversão, verifique os seguintes problemas comuns:

#### 1. Permissões de arquivo do banco de dados (Linux/Podman) {/* #1-database-file-permissions-linuxpodman */}

Se você restaurou o arquivo como o Usuário `root`, o aplicativo dentro do contêiner pode não ter permissão de Leitura ou escrita nele.

* **O sintoma:** Os logs mostram "Permission Denied" ou "Read-only database."
* **A correção:** Redefinir as permissões do arquivo dentro do contêiner para garantir que ele esteja acessível.

```bash
# Set ownership (usually UID 1000 or the app user)
docker exec -u 0 duplistatus chown 1000:1000 /app/data/backups.db
# Set read/write permissions
docker exec -u 0 duplistatus chmod 664 /app/data/backups.db
```

#### 2. Nome de arquivo incorreto {/* #2-incorrect-filename */}

O aplicativo procura especificamente por um arquivo chamado `backups.db`.

* **O Sintoma:** O aplicativo inicia, mas parece "vazio" (como uma instalação nova).
* **A Solução:** Verificar o diretório `/app/data/`. Se o seu arquivo estiver nomeado como `duplistatus-backup-2024.db` ou tiver uma extensão `.sqlite`, o aplicativo irá ignorá-lo. Use o comando `mv` ou a interface gráfica do Docker Desktop para renomeá-lo exatamente para `backups.db`.

#### 3. Contêiner não reiniciado {/* #3-container-not-restarted */}

Em alguns sistemas, usar `docker cp` enquanto o contêiner está em execução pode não "Atualizar" imediatamente a conexão do aplicativo com o banco de dados.

* **A correção:** Sempre realize uma reinicialização completa após uma restauração:

```bash
docker restart duplistatus
```

#### 4. Incompatibilidade de Versão do banco de dados {/* #4-database-version-mismatch */}

Se você estiver restaurando um Backup de uma versão muito mais recente do duplistatus em uma versão mais antiga do aplicativo, o esquema do banco de dados pode ser incompatível.

* **A Correção:** Sempre garanta que você esteja executando a mesma versão (ou uma mais recente) da imagem do duplistatus que a que criou o Backup. Verificar sua Versão com:

```bash
docker inspect duplistatus --format '{{.Config.Image}}'
```

## Versões do Esquema do Banco de Dados {/* #database-schema-versions */}

| Versão do Aplicativo       | Versão do Esquema | Principais Alterações                              |
|----------------------------|----------------|----------------------------------------------------|
| 0.6.x e anteriores         | v1.0           | Esquema inicial                                    |
| 0.7.x                      | v2.0, v3.0     | Adicionadas configurações, renomeado máquinas → Servidores |
| 0.8.x                      | v3.1           | Campos de Backup aprimorados, suporte a criptografia |
| 0.9.x–1.4.x                | v4.0           | Controle de acesso do usuário, autenticação, log de auditoria |
| 1.5.x                      | v4.1–v4.3      | Chaves de API, Resumo diário e acesso ao Servidor por usuário |
| 1.6.0                      | v4.4, v4.5     | Grupos de servidores, Resumo diário de grupo e Destinatários de e-mail de backup, e Chaves de API com escopo de grupo |

## Obtendo Ajuda {/* #getting-help */}

- **Documentação**: [Guia do Usuário](../user-guide/overview.md)
- **Referência da API**: [Documentação da API](../api-reference/overview.md)
- **Alterações na API**: [Alterações na API incompatíveis com versões anteriores](api-changes.md)
- **Notas de Lançamento**: Verificar as [release notes](../release-notes.md) para alterações detalhadas
- **Comunidade**: [Discussões no GitHub](https://github.com/wsj-br/duplistatus/discussions)
- **Problemas**: [Problemas no GitHub](https://github.com/wsj-br/duplistatus/issues)
