# Coletar logs de backup {/* #collect-backup-logs */}

O **duplistatus** pode recuperar logs de backup diretamente dos servidores duplicati para popular o banco de dados ou restaurar dados de log ausentes. O aplicativo ignora automaticamente quaisquer logs duplicados que já existam no banco de dados.

## Etapas para Coletar logs de backup {/* #steps-to-collect-backup-logs */}

### Coleta manual {/* #manual-collection */}

1. Clique no ícone <IconButton icon="lucide:download" /> **Coletar logs de backup** na [Barra de ferramentas do aplicativo](overview.md#application-toolbar).

![Popup Coletar logs de backup](../assets/screen-collect-button-popup.png)

2. Selecionar servidor

Se você tiver endereços de servidor configurados em [Configurações → Configurações do servidor](settings/server-settings.md), selecione um na lista suspensa para coleta instantânea. Se você não tiver nenhum servidor configurado, poderá inserir os detalhes do servidor duplicati manualmente.

3. Insira os detalhes do servidor duplicati:
    - **Nome de host**: O nome de host ou Endereço IP do servidor duplicati. Você pode inserir vários nomes de host separados por vírgulas, por exemplo `192.168.1.23,someserver.local,192.168.1.89`
    - **Porta**: O Número da Porta usado pelo servidor duplicati (Padrão: `8200`).
    - **Senha**: Insira a Senha de autenticação, se necessário.
    - **Baixar dados JSON coletados**: Ative esta opção para baixar os dados coletados pelo duplistatus.
4. Clique em **Coletar backups**.

***Notas:***
- Se você inserir vários nomes de host, a coleta será realizada usando a mesma porta e senha para Todos os servidores.
- O **duplistatus** detectará automaticamente o melhor protocolo de conexão (HTTPS ou HTTP). Ele tenta HTTPS primeiro (com validação SSL adequada), depois HTTPS com certificados autoassinados e, finalmente, HTTP como fallback.

:::tip
Os botões <IconButton icon="lucide:download" /> estão disponíveis em [Configurações → Monitoramento de backup](settings/backup-monitoring-settings.md) e [Configurações → Configurações do servidor](settings/server-settings.md) para coleta de servidor único.
:::

<br/>

### Coleta em massa {/* #bulk-collection */}

_Clique com o botão direito_ no botão <IconButton icon="lucide:download" /> **Coletar logs de backup** na barra de ferramentas do aplicativo para coletar de Todos os servidores configurados.

![Menu de clique com o botão direito Coletar Tudo](../assets/screen-collect-button-right-click-popup.png)

:::tip
Você também pode usar o botão <IconButton icon="lucide:import" label="Coletar Tudo"/> nas páginas [Configurações → Monitoramento de backup](settings/backup-monitoring-settings.md) e [Configurações → Configurações do servidor](settings/server-settings.md) para coletar de Todos os servidores configurados.
:::

## Como funciona o processo de coleta {/* #how-the-collection-process-works */}

- O **duplistatus** detecta automaticamente o melhor protocolo de conexão e conecta-se ao servidor duplicati especificado.
- Ele recupera o Histórico de backup, informações de log e configurações de backup (para Monitoramento de backup).
- Quaisquer logs já presentes no banco de dados do **duplistatus** são ignorados.
- Novos dados são processados e armazenados no banco de dados local, incluindo a Versão do duplicati relatada em cada log de backup. A [versão do painel](dashboard.md#duplicati-server-version) é obtida do log armazenado mais recente — o **duplistatus** não lê a versão que está sendo executada no servidor. Após uma atualização do duplicati, colete ou aguarde um novo backup para que o painel possa exibir a nova versão.
- A URL usada (com o protocolo detectado) será armazenada ou atualizada no banco de dados local.
- **Nomeação de servidor**: um servidor existente mantém seu nome armazenado — a coleta não o renomeia, mesmo quando o duplicati relata um nome de máquina diferente (o duplicati geralmente relata o Nome de host do SO, por exemplo, um ID de contêiner Docker). Um novo servidor é criado com o nome que o duplicati relata; quando outro servidor já usa esse nome, um sufixo numérico é adicionado (por exemplo `oc-micro (2)`). O nome segue o `--machine-name` relatado nos logs de backup; use o **Alias** em [Configurações do servidor](settings/server-settings.md) para alterar como o servidor é exibido.
- Se a opção de download estiver selecionada, ele baixará os dados JSON coletados sempre que qualquer dado for recebido do servidor duplicati — mesmo que os logs falhem na validação ou não possam ser importados para o banco de dados. O nome do arquivo estará neste formato: `[serverName]_collected_[Timestamp].json`. A Data/Hora usa o formato de data ISO 8601 (YYYY-MM-DDTHH:MM:SS).
- O painel é atualizado para refletir as novas informações.

:::note Está vendo servidores duplicados após a coleta?
Se o mesmo servidor aparecer mais de uma vez após a coleta de logs de Backup (ou após uma reinstalação/atualização do duplicati), isso geralmente é causado por uma alteração no `machine_id` ou por um bug na API do duplicati que mistura o id do `identity` e o `machine_id`. A correção é alinhar os ids no servidor duplicati (edite `identity.txt`/`machineid.txt` ou defina **Duplicati → Configurações → Opções avançadas → Machine-id**), reinicie o duplicati e, em seguida, mescle as entradas no **duplistatus** via [Configurações → Manutenção do banco de dados → Mesclar servidores duplicados](settings/database-maintenance.md#merge-duplicate-servers). Consulte [Servidores duplicados no painel](troubleshooting.md#duplicate-servers-on-the-dashboard) para obter as etapas completas.
:::

## Solução de problemas de coleta {/* #troubleshooting-collection-issues */}

A coleta de logs de Backup requer que o servidor duplicati esteja acessível a partir da instalação do **duplistatus**. Se você encontrar problemas, verifique o seguinte:

- Verifique se o Nome de host (ou Endereço IP) e o Número da Porta estão corretos. Você pode Testar isso acessando a interface do servidor duplicati no seu navegador (por exemplo, `http://hostname:port`).
- Verificar se o **duplistatus** consegue se conectar ao servidor duplicati. Um problema comum é a resolução de nomes DNS (o Sistema não consegue encontrar o servidor pelo seu Nome de host). Veja mais na [seção de solução de problemas](troubleshooting.md#collect-backup-logs-not-working).
- Garanta que a Senha fornecida esteja correta.
- No Duplicati 2.4+, `/api/v1/systeminfo` deixa a opção `machine-id` como Padrão vazia e `/api/v1/serversettings` apenas inclui `--machine-id` quando explicitamente substituído. Quando nenhum fornece um id, o **duplistatus** atribui um ID do servidor provisório (`pending-*`) usando o `MachineName` do servidor e o mescla automaticamente ao `machine-id` real do Duplicati assim que o primeiro Upload de Backup chegar.
