# Solução de problemas {/* #troubleshooting */}

### Painel não carrega {/* #dashboard-not-loading */}
- Verificar se o contêiner está em execução: `docker ps`
- Verificar se a porta 9666 está acessível
- Verificar os logs do contêiner: `docker logs duplistatus`
- Se você estiver usando um proxy reverso, verifique os logs do proxy reverso em busca de erros
- Se você estiver usando listas de permissão de IP, verifique os logs da lista de permissão de IP em busca de erros

### Sem dados de backup {/* #no-backup-data */}
- Verificar a configuração do servidor duplicati
- Verificar a conectividade de rede entre os servidores
- Analisar os logs do duplistatus em busca de erros
- Garantir que as tarefas de backup estejam em execução
- Se estiver usando Chaves de API, garantir que a chave de API esteja correta, que o Escopo esteja correto e não esteja Expirado (uma chave de Leitura não pode fazer upload)

### Notificações não funcionando {/* #notifications-not-working */}
- Verificar a configuração de notificação
- Verificar a conectividade do servidor NTFY (se estiver usando NTFY)
- Testar as configurações de notificação
- Verificar os logs de notificação
- Se você for um administrador, procure pela sirene vermelha na barra de ferramentas e abra a página de configurações de E-mail ou NTFY vinculada. Consulte [Falhas de entrega](delivery-failures.md).

### Novos backups não aparecendo {/* #new-backups-not-showing */}

Se você vir avisos do servidor duplicati como `HTTP Response request failed for:` e `Failed to send message: System.Net.Http.HttpRequestException:`, e os novos backups não aparecerem no painel ou no Histórico de backup:

- **Verificar Configuração do duplicati**: Confirme se o duplicati está configurado corretamente para enviar JSON para o **duplistatus**. No duplicati 2.0.9.106 ou posterior, use `--send-http-json-urls` apontando para `/api/upload`. Em versões mais antigas do duplicati, use `--send-http-url` com `--send-http-result-output-format=Json`. Consulte [Duplicati Server Configuration](../installation/duplicati-server-configuration.md).
- **Verificar Conectividade de rede**: Garanta que o servidor duplicati consiga se conectar ao servidor **duplistatus**. Confirme se a Porta está correta (Padrão: `9666`).
- **HTTP 401**: Chaves de API são necessárias e a URL de upload está sem uma chave de escopo de upload válida. Adicionar `?api_key=` conforme descrito em [API Keys](settings/api-keys-settings.md).
- **HTTP 403**: O escopo da chave está incorreto (uma chave de Leitura não pode fazer upload), ou o host do duplicati não está na [external API IP allowlist](settings/ip-allowlist-settings.md).
- **HTTP 413**: O relatório JSON é maior que o limite de tamanho de upload (Padrão 5 MB). Diminua `--send-http-max-log-lines` ou aumente o limite em Configurações → Chaves de API.
- **HTTP 429**: O limite de taxa de upload por IP foi excedido. Aguarde `Retry-After`, ou aumente os limites se muitas tarefas terminarem ao mesmo tempo.
- **Analisar Logs do duplicati**: Verifique se há erros de solicitação HTTP nos logs do duplicati.
- **Relatório duplo**: Se você também enviar relatórios de formulário para [Duplicati Monitoring](https://www.duplicati-monitoring.com/), uma Falha ou HTTP 500 desse serviço pode impedir que o duplicati envie o relatório JSON para o **duplistatus**. As URLs de formulário são enviadas primeiro. Consulte [Reporting to duplistatus and Duplicati Monitoring](../installation/duplicati-server-configuration.md#reporting-to-duplistatus-and-duplicati-monitoring).

### Servidores duplicados no painel {/* #duplicate-servers-on-the-dashboard */}

Se o mesmo servidor aparecer mais de uma vez no painel, isso geralmente acontece após [collecting backup logs](collect-backup-logs.md), ou após reinstalar ou atualizar o servidor duplicati.

**Causas:**

- **`machine_id` alterado**: Quando você reinstala ou atualiza o duplicati, o `machine_id` do servidor pode mudar, e o **duplistatus** passa a tratá-lo como um novo servidor.
- **Bug da API do duplicati**: Em versões mais recentes do duplicati, existe um bug onde alguns endpoints da API misturam o id `identity` e o `machine_id`. Essa inconsistência faz com que o **duplistatus** registre o mesmo servidor com IDs diferentes, gerando Servidores duplicados.

**Correção:**

1.  No **servidor duplicati**, faça **uma** das seguintes opções:
    - Editar os arquivos `identity.txt` e `machineid.txt` para que ambos contenham o **mesmo** id; ou
    - Abrir **duplicati → Configurações → Opções avançadas → Machine-id** e definir um valor (ele é preenchido automaticamente — basta aceitar o valor sugerido).
2.  **Reiniciar** o servidor duplicati para que a alteração tenha efeito.
3.  No **duplistatus**, consolide as entradas duplicadas usando [Settings → Database Maintenance → Merge Duplicate Servers](settings/database-maintenance.md#merge-duplicate-servers).

### Notificações não funcionando (Detalhado) {/* #notifications-not-working-detailed */}

Se as notificações não estiverem sendo enviadas ou recebidas:

- **Verificar Configuração do NTFY**: Garanta que a URL do NTFY e o tópico estejam corretos. Use o botão **Enviar notificação de teste** para testar.
- **Verificar Conectividade de rede**: Verifique se o **duplistatus** consegue alcançar seu servidor NTFY. Revise as configurações de firewall, se aplicável.
- **Verificar Configurações de notificação**: Confirme se as notificações estão Habilitado para os backups relevantes.

### Versões disponíveis não aparecendo {/* #available-versions-not-appearing */}

Se as versões de backup não forem exibidas no painel ou na página de detalhes:

- **Verificar Configuração do duplicati**: Certifique-se de que `send-http-log-level=Information` e `send-http-max-log-lines=500` estejam configurados nas opções avançadas do Duplicati. O Duplicati mantém as primeiras N linhas de log. Se a lista de versões ainda estiver faltando, aumente o limite ou use `0` quando você não estiver enviando relatórios para o Monitoramento de backup. A **contagem** de versões ainda pode aparecer a partir das estatísticas JSON quando a lista detalhada estiver ausente. Consulte [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions).
- **Duplicati 2.4.1.0 e posterior**: Se a contagem estiver presente e a lista de Data/Hora estiver vazia, as linhas de retenção podem ter sido substituídas por `-redacted-`. Consulte [Version list empty after Duplicati 2.4.1.0](#version-list-empty-after-duplicati-2410).

### Lista de versões vazia após Duplicati 2.4.1.0 {/* #version-list-empty-after-duplicati-2410 */}

Se a contagem de versões disponíveis ainda for exibida, mas a lista de Data/Hora estiver vazia após atualizar o Duplicati para 2.4.1.0 ou posterior:

- Abra um log de backup recente no **duplistatus**. As linhas `Backups to consider:`, `Time frames and intervals pairs:` e `All backups to delete:` mostram `-redacted-` em vez de datas.
- Nesse servidor Duplicati, abra **Configurações → Opções padrão** (ou as opções avançadas do backup) e adicione `--allow-paths-in-log-messages=true`. Deixe `--reduced-reporting` desmarcado, pois essa opção remove o texto da mensagem.
- Execute o backup novamente. O próximo relatório preencherá a lista. Relatórios já armazenados permanecerão redigidos.

Esta opção também envia caminhos de arquivos locais de avisos e erros no relatório HTTP. Consulte [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions).

### Alertas de Backup atrasado não funcionando {/* #overdue-backup-alerts-not-working */}

Se as notificações de Backup atrasado não estiverem sendo enviadas:

- **Verificar Configuração de atraso**: Confirme se o Monitoramento de backup está habilitado para o backup. Verifique as configurações de Intervalo esperado e tolerância.
- **Verificar Frequência de notificação**: Se estiver definido como **Uma vez**, os alertas são enviados apenas uma vez por evento de atraso.
- **Verificar Serviço Cron**: Certifique-se de que o serviço cron que monitora backups atrasados esteja sendo executado corretamente. Verifique os Logs do aplicativo em busca de Erros. Verifique se o serviço cron está acessível na Porta configurada (Padrão: `8667`).

### Coletar logs de backup não funcionando {/* #collect-backup-logs-not-working */}

Se a coleta manual de logs de backup falhar:

- **Verificar Acesso ao servidor Duplicati**: Verifique se o Nome de host e a Porta do servidor Duplicati estão corretos. Confirme se o acesso remoto está habilitado no Duplicati. Certifique-se de que a Senha de autenticação esteja correta.
- **Verificar Conectividade de rede**: Teste a conectividade do **duplistatus** para o servidor Duplicati. Confirme se a Porta do servidor Duplicati está acessível (Padrão: `8200`).
  Por exemplo, se você estiver usando Docker, pode usar `docker exec -it <container-name> /bin/sh` para acessar a linha de comando do contêiner e executar ferramentas de rede como `ping` e `curl`.

    ```bash
    docker exec -it duplistatus /bin/sh
    ping duplicati-server.local
    curl -I http://duplicati-server.local:8200
    ```

Verifique também a configuração de DNS dentro do contêiner (veja mais em [DNS Configuration for Podman Containers](../installation/installation.md#configuring-dns-for-podman-containers))

- No **duplicati 2.4 e posterior**, `/api/v1/systeminfo` lista `machine-id` com um Padrão vazio e `/api/v1/serversettings` apenas expõe `--machine-id` quando explicitamente substituído. **Configurar novo servidor** e **Coletar logs de backup** realizam a Leitura de `--machine-id` das configurações do servidor quando presente; caso contrário, eles registram o servidor com um id provisório (`pending-*`) sob seu `MachineName` reportado e o substituem automaticamente pelo `machine-id` real do duplicati quando o primeiro Upload de backup chega.

### Atualização de uma versão anterior (antes de 0.9.x) e não consegue entrar {/* #upgrade-from-an-earlier-version-before-09x-and-cant-login */}

O **duplistatus** a partir da versão 0.9.x requer autenticação de usuário. Uma conta `admin` padrão é criada automaticamente ao instalar a aplicação pela primeira vez ou ao atualizar de uma versão anterior: 
    - Nome de usuário: `admin`
    - Senha: `Duplistatus09`

Você pode criar contas de Usuários adicionais em [Settings > Users](settings/user-management-settings.md) após o primeiro Log in.

### Senha de Admin perdida ou conta Bloqueado {/* #lost-admin-password-or-locked-out */}

Se você perdeu sua Senha de administrador ou foi Bloqueado da sua conta (você ainda pode abrir `/login`):

- **Usar Script de recuperação de Admin**: Consulte o guia [Admin Account Recovery](admin-recovery.md) para obter instruções sobre como recuperar o acesso de administrador em ambientes Docker.
- **Verificar Acesso ao contêiner**: Certifique-se de ter acesso Docker exec ao contêiner para executar o script de recuperação.

Se o navegador exibir **Access denied** (HTTP 403) antes de Entrar, isso é um [IP allowlist lockout](#locked-out-by-ip-allowlist), não uma senha esquecida. O script de recuperação de Admin não pode ignorá-lo.

### Bloqueado pela Lista de permissão de IP {/* #locked-out-by-ip-allowlist */}

Se Configurações → [IP Allowlist](settings/ip-allowlist-settings.md) estiver Habilitado com um CIDR ausente ou incorreto, o proxy rejeita a solicitação antes da autenticação. Sintomas típicos:

- Páginas (`/`, `/login`, `/settings`, …) retornam **Access denied** (HTTP 403) em texto simples.
- APIs de sessão e Admin retornam JSON `{ "errorCode": "IP_NOT_ALLOWED" }`.
- `/api/health` e `/api/ping` também retornam 403 a partir de um IP não listado quando qualquer lista de permissão está Habilitada. Eles ainda respondem a partir do loopback. Cookies de login não ajudam.

Para confirmar que a aplicação está ativa durante um bloqueio, execute a sonda de dentro do container (o loopback é sempre permitido):

```bash
docker exec duplistatus curl -sf http://127.0.0.1:9666/api/ping
```

O caminho de Salvar tenta evitar isso: você não pode ativar a lista de **Admin** a menos que seu IP atual já esteja nos CIDRs (exceto ao salvar a partir do loopback). Você ainda pode se bloquear usando um CIDR que corresponde agora, mas não depois (VPN, DHCP, outra rede), configurando incorretamente os Proxies confiáveis ou ativando a lista a partir de `127.0.0.1` / `::1` sem adicionar esse endereço.

Variáveis de ambiente substituem o banco de dados, então você pode recuperar sem a interface. Elas não reescrevem as Configurações; é necessário reiniciar para que o processo as identifique.

**Desativar a lista de Admin** (recuperação comum):

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

**Ou mantenha-a Habilitada e injete um CIDR que inclua seu IP atual:**

```bash
ADMIN_IP_ALLOWLIST=203.0.113.10/32
```

Em seguida, reinicie a aplicação:

- **Docker Compose**: defina as mesmas chaves em `environment` no `docker-compose.yml` (o arquivo inclui exemplos comentados) e recrie o container da aplicação. `docker exec` não altera as variáveis de ambiente de um container em execução.
- **Local / systemd**: exporte a variável no ambiente do serviço e reinicie o processo Next.js (não apenas o serviço cron).

Depois que você puder abrir a interface novamente:

1. Log in e corrija os CIDRs e Proxies confiáveis em Configurações → IP Allowlist.
2. Remova a substituição de ambiente para que as Configurações sejam a fonte da verdade novamente.

A lista de permissão da **external API** (`/api/upload`, `/api/summary`, `/api/lastbackup*`) não bloqueia o painel. Recupere-a da mesma forma com `EXTERNAL_API_IP_ALLOWLIST_ENABLED=false` ou `EXTERNAL_API_IP_ALLOWLIST`. Se os uploads do duplicati falharem com HTTP 403 após você ativar essa lista, veja [New Backups Not Showing](#new-backups-not-showing). A recuperação de proxy confiável usa `IP_TRUSTED_PROXIES` (um valor não vazio também implica trust-proxy).

Veja [IP Allowlist](settings/ip-allowlist-settings.md#environment-overrides) e [Environment Variables](../installation/environment-variables.md).

### Backup de banco de dados e migração {/* #database-backup-and-migration */}

Quando migrar de Versão anterior ou criar um Database Backup:

**Se você estiver executando a Versão 1.2.1 ou posterior:**
- Use a função de backup de banco de dados integrada em [Configurações → Manutenção do banco de dados](user-guide/settings/database-maintenance.md)
- Selecione o formato de sua preferência (.db ou .sql) e clique em **Baixar backup**
- O arquivo de backup será baixado para o seu computador
- Veja [Database Maintenance](settings/database-maintenance.md#database-backup) para instruções detalhadas

**Se você está executando uma Versão anterior à 1.2.1:**
- Você precisará fazer o Backup manualmente. Veja o [Migration Guide](../migration/version_upgrade.md#backing-up-your-database-before-migration) para mais informações.

Se você ainda encontrar problemas, tente as seguintes etapas:

1.  **Inspecionar Logs do aplicativo**: Se estiver usando Docker, execute `docker logs <container-name>` para revisar informações detalhadas de erro.
2.  **Validar Configuração**: Verifique novamente todas as configurações em sua ferramenta de gerenciamento de contêineres (Docker, Portainer, Podman, etc.), incluindo portas, rede e permissões.
3.  **Verificar Conectividade de Rede**: Confirme se todas as conexões de rede estão Estável.
4.  **Verificar Serviço Cron**: Certifique-se de que o serviço cron esteja sendo executado junto com o aplicativo principal. Verificar logs para ambos os serviços.
5.  **Consultar Documentação**: Consulte o Guia de Instalação e o README para obter mais informações.
6.  **Relatar Problemas**: Se o problema persistir, envie um problema detalhado no [repositório GitHub do duplistatus](https://github.com/wsj-br/duplistatus/issues).

<br/>

# Recursos Adicionais {/* #additional-resources */}

- **Guia de Instalação**: [Guia de Instalação](../installation/installation.md)
- **Documentação do duplicati**: [docs.duplicati.com](https://docs.duplicati.com)
- **Documentação da API**: [Referência da API](../api-reference/overview.md)
- **Repositório GitHub**: [wsj-br/duplistatus](https://github.com/wsj-br/duplistatus)
- **Guia de Desenvolvimento**: [Guia de Desenvolvimento](../development/setup.md)
- **Esquema de Banco de Dados**: [Documentação do Banco de Dados](../development/database)

### Suporte {/* #support */}
- **Problemas no GitHub**: [Relatar bugs ou solicitar recursos](https://github.com/wsj-br/duplistatus/issues)
