# Painel {/* #dashboard */}

## Resumo do painel {/* #dashboard-summary */}

Esta seção exibe estatísticas agregadas para os servidores que o usuário conectado pode ver. Usuários administradores veem todos os servidores. Um usuário que não é administrador vê todos os servidores, a menos que um administrador limite essa conta em [Usuários](settings/user-management-settings.md#server-visibility). Um filtro de grupo limita ainda mais os totais, cartões, tabela e gráficos para aquele grupo.

Se nenhum servidor estiver registrado ainda, o painel exibirá **Nenhum servidor encontrado** com instruções para abrir **Configurações → Servidores** e clicar em [**Configurar novo servidor**](settings/server-settings.md#set-up-new-server), ou para usar **Coletar logs de backup** na barra de ferramentas. **Abrir configurações do servidor** direciona para Configurações → Servidores.

![Resumo do painel - visão geral](../assets/screen-dashboard-summary.png)
![Resumo do painel - tabela](../assets/screen-dashboard-summary-table.png)

- **Total de servidores**: O número de servidores sendo monitorados.
- **Total de tarefas de backup**: O número total de tarefas de backup (tipos) configuradas para todos os servidores.
- **Total de execuções de backup**: O número total de logs de backup de execuções recebidos ou coletados para todos os servidores.
- **Tam. total do backup**: O tamanho combinado de todos os dados de origem, com base nos logs de backup mais recentes recebidos.
- **Arm. total utilizado**: O espaço de armazenamento total utilizado por backups no destino de backup (por exemplo, armazenamento em nuvem, servidor FTP, unidade local), com base nos logs de backup mais recentes.
- **Tam. total enviado**: A quantidade total de dados enviados do servidor duplicati para o destino (por exemplo, armazenamento local, FTP, provedor de nuvem).
- **Backups atrasados** (tabela): O número de backups que estão atrasados. Consulte [Configurações de notificações de backup](settings/backup-notifications-settings.md).
- **Alternância de layout**: Alterna entre o layout de Cartões (padrão) e o layout de Tabela.

Esses títulos mantêm **Total** quando **Todos os servidores visíveis** está selecionado, inclusive quando o filtro de grupo está oculto porque nenhum grupo contém um servidor. Quando um grupo ou **Sem grupo** é selecionado, **Total** é substituído por esse nome, por exemplo, **Servidores do Escritório** e **Tarefas de Backup do Escritório**. Uma conta limitada a um grupo usa o nome desse grupo. **Backups atrasados** permanece o mesmo.

:::tip Vendo servidores duplicados?
Se o mesmo servidor aparecer mais de uma vez no painel, use [Configurações → Manutenção do banco de dados → Mesclar servidores duplicados](settings/database-maintenance.md#merge-duplicate-servers) para consolidá-los. Duplicatas podem ocorrer quando você reinstala ou atualiza o duplicati, pois o `machine_id` do servidor pode mudar e o **duplistatus** então o trata como um novo servidor.
:::

## Filtragem de servidores {/* #server-filtering */}

Você pode filtrar os servidores e backups exibidos no painel usando o campo de pesquisa na barra de ferramentas do aplicativo. Clique no ícone de filtro <IconButton icon="lucide:search" /> para revelar o campo de pesquisa. Ao lado dele, **Grupo** aparece quando pelo menos um grupo contém um servidor. Ele limita o painel a **Todos os servidores visíveis**, um [grupo de servidores](settings/server-settings.md#server-groups) que contém um servidor, ou **Sem grupo** quando alguns servidores não possuem grupo. Grupos vazios são omitidos. A escolha permanece no endereço da página e atualiza os cartões, tabela, totais e gráficos imediatamente, e ela persiste após atualizar e alternar entre cartões e tabela. A pesquisa ainda restringe os servidores dentro daquele grupo. Totais e gráficos seguem o mesmo escopo. Um grupo que está ausente ou não visível mostra um aviso de indisponível e **Limpar filtro**; ele não retorna para todos os servidores. Uma conta limitada a um grupo vê esse grupo como um rótulo em vez do seletor.

**Correspondências do filtro:**
- ID do servidor
- URL do servidor
- Nomes das tarefas de backup

**Escopo:**
- Filtra as visualizações de cartão e tabela no painel
- O estado da sessão é mantido através do Provedor de Filtro de Servidor do Painel
- Limpa quando você atualiza ou sai do painel

Isso torna fácil localizar rapidamente servidores ou backups específicos entre muitos sistemas monitorados.

## Layout de cartões {/* #cards-layout */}

O layout de cartões mostra o status do log de backup mais recente recebido para cada backup.

![Layout de cartão](../assets/duplistatus_dash-cards.svg)

- **Nome do servidor**: Nome do servidor duplicati (ou o alias)
  - Passar o mouse sobre o **Nome do servidor** mostrará o nome do servidor e a nota
- **Status geral**: O status do servidor. Backups atrasados aparecerão com um status de **Aviso**
- **Grupo**: Um pequeno rótulo à esquerda da versão, mostrando o nome do grupo do servidor. Servidores sem um grupo não possuem rótulo. O rótulo fica oculto quando nenhum grupo contém um servidor, e ele pode ser desativado em [Configurações de exibição](settings/display-settings.md).
- **Versão**: A versão do duplicati do log de backup mais recente, exibida à esquerda do indicador de status. Consulte [Versão do servidor duplicati](#duplicati-server-version).
- **Informações de resumo**: O número consolidado de arquivos, tamanho e armazenamento usado para todos os backups deste servidor. Também mostra o tempo decorrido do backup mais recente recebido (passe o mouse para exibir a Data/Hora)
- **Lista de backups**: Uma tabela com todos os backups configurados para este servidor, com 3 colunas:
  - **Nome do backup**: Nome do backup no servidor duplicati
  - **Histórico de status**: Status dos últimos 10 backups recebidos.
  - **Últ. backup**: O tempo decorrido desde o momento atual do último log recebido. Ele mostrará um ícone de aviso se o backup estiver atrasado.
    - A hora é exibida em formato abreviado: `m` para minutos, `h` para horas, `d` para dias, `w` para semanas, `mo` para meses, `y` para anos.

A ordem dos cartões segue a **Ordem de classificação dos cartões** em [Configurações de exibição](settings/display-settings.md). Com **Por grupo primeiro** ativado, os cartões permanecem na ordem do nome do grupo, com servidores sem grupo por último, e essa classificação se aplica dentro de cada grupo. Com ele desativado, a classificação se aplica a toda a lista de cartões.

A visualização do painel oferece duas exibições informativas, acessíveis clicando no botão superior direito no painel lateral:

- Status: Exibe estatísticas das tarefas de backup por status, com uma lista de backups atrasados e tarefas de backup com status de avisos/erros. Quando um grupo ou **Sem grupo** é selecionado, os cabeçalhos exibem **Sucesso em _nome do grupo_**, **Backups atrasados em _nome do grupo_** e **Avisos e erros em _nome do grupo_**. Uma conta limitada a um grupo vê o nome desse grupo nesses cabeçalhos.

![painel de status](../assets/screen-overview-side-status.png)

- Métricas: Exibir gráficos com duração, tam. do arquivo e tam. do Arm. ao longo do tempo. Sem nenhum servidor individual selecionado, a legenda é **Todos os servidores** para todos os servidores visíveis ou inclui o nome do grupo, por exemplo, **Todos os servidores em Office** ou **Todos os servidores em Sem grupo**. Usuários limitados a um grupo veem o nome desse grupo. O layout da tabela usa a mesma legenda abaixo da lista de servidores.

![painel de gráficos](../assets/screen-overview-side-charts.png)

### Detalhes do Backup {/* #backup-details */}

Passar o mouse sobre um backup na lista exibe detalhes do último log de backup recebido e qualquer informação de atraso.

![Detalhes do atraso](../assets/screen-backup-tooltip.png)

- **Nome do servidor : Backup**: O nome ou Alias do servidor duplicati e backup, também mostrará o nome do servidor e nota.
  - O Alias e nota podem ser configurados em [Configurações → Configurações do servidor](settings/server-settings.md).
- **Notificação**: Um ícone mostrando a configuração de [Notificações de backup](#notifications-icons) para novos logs de backup.
- **Data**: A Data/Hora do backup e o tempo decorrido desde a última atualização da tela.
- **Status**: O status do último backup recebido (Sucesso, Aviso, Erro, Fatal).
- **Duração, Contagem de arquivos, Tam. do arquivo, Tam. do Arm., Tam. enviado**: Valores conforme relatado pelo servidor duplicati.
- **Versões disponíveis**: O número de versões de backup armazenadas no destino do backup no momento do backup.

Se este backup estiver atrasado, a dica de ferramenta também mostra:

- **Backup esperado**: O horário em que o backup era esperado, incluindo o período de carência configurado (tempo extra permitido antes de marcar como atrasado).

Você também pode clicar nos botões na parte inferior para abrir [Configurações → Notificações de backup](settings/backup-notifications-settings.md) para configurar as definições de monitoramento ou abrir a interface web do servidor duplicati.

## Layout da tabela {/* #table-layout */}

O layout da tabela lista os logs de backup mais recentes recebidos para todos os servidores e backups.

Quando **Todos os servidores visíveis** é selecionado e pelo menos um grupo contém um servidor, essas linhas ficam sob cabeçalhos de grupo recolhíveis. O Nome do grupo está em negrito e verde, com o número de servidores visíveis ao lado. Os nomes dos servidores em um grupo aberto são recuados, e **Sem grupo** fica por último. Escolher um grupo, ou **Sem grupo**, na barra de ferramentas retorna a uma lista plana. Classificar uma coluna ordena as linhas dentro de cada grupo aberto e mantém os grupos juntos. Quais grupos estão recolhidos é lembrado para o usuário conectado.

![Modo de tabela do painel](../assets/screen-main-dashboard-table-mode.png)

- **Nome do servidor**: O nome do servidor duplicati (ou Alias)
  - Abaixo do nome está a nota do servidor
- **Nome do backup**: O Nome do backup no servidor duplicati.
- **Versão**: A Versão do duplicati do log de backup mais recente para esse trabalho de backup. Veja [Versões do duplicati](#duplicati-server-version).
- **Versões disponíveis**: O número de versões de backup armazenadas no destino do backup. Se o ícone estiver cinza, informações detalhadas não foram recebidas no log. Veja as [Configuração do duplicati](../installation/duplicati-server-configuration.md) para detalhes.
- **Contagem de backups**: O número de backups relatados pelo servidor duplicati.
- **Data do últ. backup**: A Data/Hora do último log de backup recebido e o tempo decorrido desde a última atualização da tela.
- **Status do últ. backup**: O status do último backup recebido (Sucesso, Aviso, Erro, Fatal).
- **Duração**: A Duração do backup em HH:MM:SS.
- **Avisos/Erros**: O número de avisos e erros relatados no log de backup, exibido como `warnings/errors` (por exemplo `0/0`).
- **Configurações**:
  - **Notificações**: Um ícone mostrando a configuração de notificação definida para novos logs de backup.
  - **Configuração do duplicati**: Um botão para abrir a interface web do servidor duplicati

Você pode usar as [Configurações de exibição](settings/display-settings.md) para configurar o tamanho da tabela e outras configurações.

Os gráficos de Métricas abaixo da tabela usam a mesma legenda que o painel lateral dos cartões.

### Ícones de Notificações {/* #notifications-icons */}

| Ícone                                                                                                                              | Opção de Notificação | Descrição                                                                                           |
|------------------------------------------------------------------------------------------------------------------------------------|---------------------|-----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:message-square-off" style={{border: 'none', padding: 0, color: '#9ca3af', background: 'transparent'}} />  | Desativado                 | Nenhuma notificação será enviada quando um novo log de backup for recebido                                     |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#60a5fa', background: 'transparent'}} /> | Todos                 | Notificações serão enviadas para cada novo log de backup, independentemente do seu status.                      |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#fbbf24', background: 'transparent'}} /> | Avisos            | Notificações serão enviadas apenas para logs de backup com um status de Aviso, Desconhecido, Erro ou Fatal. |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#f87171', background: 'transparent'}} /> | Erros              | Notificações serão enviadas apenas para logs de backup com um status de Erro ou Fatal.                    |

:::note
Esta configuração de notificação aplica-se apenas quando o **duplistatus** recebe um novo log de backup de um servidor duplicati. Notificações de backup atrasado são configuradas separadamente e serão enviadas independentemente desta configuração.
:::

### Detalhes do atraso {/* #overdue-details */}

Passar o mouse sobre o ícone de aviso de atraso exibe detalhes sobre o backup atrasado.

![Detalhes do atraso](../assets/screen-overdue-backup-hover-card.png)

- **Verificar**: Quando a última verificação de atraso foi realizada. Configure a frequência em [Configurações de Notificações de backup](settings/backup-notifications-settings.md).
- **Últ. backup**: Quando o último log de backup foi recebido.
- **Backup esperado**: A hora em que o backup era esperado, incluindo o período de carência configurado (tempo extra permitido antes de marcar como atrasado).
- **Última notificação**: Quando a última notificação de atraso foi Enviado.

## Versões do duplicati {/* #duplicati-server-version */}

O painel mostra a Versão do duplicati relatada no log de backup mais recente para cada servidor (exibição em cartão) ou trabalho de backup (exibição em tabela).

- **Onde aparece**: À esquerda do indicador de status nos cartões, e na coluna **Versão** na tabela (após **Atrasado / Próx. execução**). Você pode ocultar o selo do cartão em [Configurações de exibição](settings/display-settings.md) ou [Versões do duplicati](settings/duplicati-versions.md). A coluna da tabela permanece sempre visível.
- **Cor**: Texto cinza significa que a versão corresponde ao último lançamento para esse Canal (ou a comparação está Indisponível). Amarelo de aviso significa que a versão é mais antiga que o último lançamento para esse Canal.
- **Dica**: Passe o mouse ou clique no número da versão para ver o Canal de atualização (`stable`, `beta`, `experimental` ou `canary`), a versão do servidor e a última versão disponível para esse Canal.

**duplistatus** compara a versão do log de backup com as versões mais recentes do duplicati publicadas no GitHub. Os administradores podem visualizar as versões de canal em cache e configurar o intervalo de verificação e a hora de início em [Configurações → Versões do duplicati](settings/duplicati-versions.md). O cache também é atualizado na inicialização quando está mais antigo que o intervalo selecionado. Atualizações do GitHub bem-sucedidas e com falha são registradas no [log de auditoria](settings/audit-logs-viewer.md) como `duplicati_version_refresh` (iniciado por `startup`, `cron` ou `manual`).

:::important
**duplistatus** não consulta o servidor duplicati para verificar a versão que está sendo executada no momento. Ele usa a versão armazenada no último log de backup que foi recebido ou [coletado](collect-backup-logs.md). Após atualizar o duplicati, o painel continua exibindo a versão anterior até que um novo log de backup chegue.
:::

### Versões de backup disponíveis {/* #available-backup-versions */}

Clicar no ícone de relógio azul abre uma lista de versões de backup disponíveis no momento do backup, conforme relatado pelo servidor duplicati.

![Versões disponíveis](../assets/screen-available-backups-modal.png)

- **Detalhes do backup**: Mostra o Nome do servidor e alias, nota do servidor, Nome do backup e Quando o backup foi executado.
- **Detalhes da versão**: Mostra o Número da versão, Data de criação e Idade.

:::note
Se o ícone estiver cinza, significa que nenhuma informação detalhada foi recebida nos logs de mensagem.
Consulte as [Instruções de Configuração do duplicati](../installation/duplicati-server-configuration.md) para obter detalhes.
:::
