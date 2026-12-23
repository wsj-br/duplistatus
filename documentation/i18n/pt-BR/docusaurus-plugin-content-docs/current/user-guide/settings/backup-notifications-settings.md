# Notificações de backup {/* #backup-notifications */}

Use estas Configurações para enviar notificações quando um [novo log de backup for recebido](../../installation/duplicati-server-configuration.md).

![Alertas de backup](../../assets/screen-settings-notifications.png)

A tabela de Notificações de backup é organizada por Servidor. O formato de exibição depende de quantos backups um Servidor possui:
- **Múltiplos backups**: Mostra uma linha de cabeçalho do Servidor com linhas de backup individuais abaixo dela. Clique no cabeçalho do Servidor para expandir ou recolher a lista de backups.
- **Backup único**: Exibe uma **linha mesclada** com uma borda esquerda azul, mostrando:
  -  **Nome do servidor : Nome do backup** se nenhum Alias do servidor estiver configurado, ou
  - **Alias do servidor (Nome do servidor) : Nome do backup** se estiver configurado.

Esta Página possui um recurso de salvamento automático. Quaisquer alterações feitas serão salvas automaticamente.

Quando o **Resumo diário** está ativado, os e-mails para o destinatário de E-mail padrão são suprimidos. Destinos de E-mail adicionais nesta Página continuam a receber eventos correspondentes. As Configurações nesta Página são preservadas e tornam-se ativas novamente quando o Resumo diário é desativado. Veja [Resumo diário](daily-summary-settings.md).

<br/>

## Filtro {/* #filter */}

**Mostrar grupo** aparece quando pelo menos um grupo contém um Servidor. Ele limita a tabela a **Todos os grupos**, um grupo que possui um Servidor visível, ou **Sem grupo** quando alguns Servidores visíveis não possuem grupo. Grupos vazios são omitidos. Alterá-lo apenas altera quais linhas estão visíveis. Edições que você ainda não salvou permanecem no lugar, e salvar não remove as Configurações de linhas ocultas.

Use o campo **Filtrar por nome do servidor** para encontrar backups por Nome do servidor ou Alias.

Os administradores podem abrir **Gerenciar destinatários do grupo** para editar os endereços armazenados em [Grupos de servidores](server-groups-settings.md#group-actions). Esses endereços são adicionados a e-mails de backup e atrasados elegíveis sem adicionar outra Copiar para endereços que já recebem o alerta. Os Destinatários nesta Página permanecem no local.

<br/>

## Configurar Configurações de Notificação por Backup {/* #configure-per-backup-notification-settings */}

| Configuração                       | Descrição                                               | Valor Padrão |
| :---------------------------- | :-------------------------------------------------------- | :------------ |
| **Eventos de Notificação**       | Configurar quando enviar notificações para novos logs de backup. | **Avisos**    |
| **NTFY**                      | Ativar ou desativar Notificações NTFY para este Backup.     | **Habilitado**     |
| **E-mail**                     | Ativar ou desativar Notificações por E-mail para este Backup.    | **Habilitado**    |

**Opções de Eventos de Notificação:**

- **Todos**: Enviar notificações para todos os eventos de backup.
- **Avisos**: Enviar notificações apenas para avisos e Erros (padrão).
- **Erros**: Enviar notificações apenas para Erros.
- **Desativado**: Desativar notificações para novos logs de backup para este Backup.

<br/>

## Destinos adicionais {/* #additional-destinations */}

Destinos adicionais de notificação permitem que você envie notificações para Endereços de e-mail específicos ou tópicos NTFY além das Configurações globais. O Sistema usa um modelo de herança hierárquica onde os backups podem herdar as Configurações Padrão de seu Servidor, ou substituí-las por valores específicos do Backup.

A configuração de Destinos adicionais é indicada por ícones contextuais ao lado dos nomes de Servidor e Backup:

- **Ícone de servidor** <IconButton icon="lucide:settings-2" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} />: Aparece ao lado dos nomes dos servidores quando destinos adicionais padrão estão configurados no nível do servidor.

- **Ícone de backup** <IconButton icon="lucide:external-link" style={{border: 'none', padding: 0, color: '#60a5fa', background: 'transparent'}} /> (azul): Aparece ao lado dos nomes dos backups quando destinos adicionais personalizados estão configurados (substituindo os padrões do servidor).

- **Ícone de backup** <IconButton icon="lucide:external-link" style={{border: 'none', padding: 0, color: '#64748b', background: 'transparent'}} /> (cinza): Aparece ao lado dos nomes dos backups quando o backup está herdando destinos adicionais dos padrões do servidor.

Se nenhum ícone for exibido, o servidor ou o backup não possui destinos adicionais configurados.

![Destinos adicionais em nível de servidor](../../assets/screen-settings-notifications-server.png)

### Padrões em Nível de Servidor {/* #server-level-defaults */}

Você pode configurar destinos adicionais padrão no nível do servidor, os quais todos os backups nesse servidor herdarão automaticamente.

1. Navegue até [Configurações → Notificações de backup](backup-notifications-settings.md).
2. A tabela é agrupada por servidor, com linhas de cabeçalho de servidor distintas mostrando o Nome do servidor, Alias e Contagem de backups.
   - **Nota**: Para servidores com apenas um backup, uma linha mesclada é exibida em vez de um cabeçalho de servidor separado. Os padrões de nível de servidor não podem ser configurados diretamente a partir de linhas mescladas. Se você precisar configurar os padrões de servidor para um servidor com backup único, você pode fazer isso adicionando temporariamente outro backup a esse servidor, ou os Destinos adicionais do backup herdarão automaticamente de quaisquer padrões de servidor existentes.
3. Clique em qualquer lugar em uma linha de servidor para expandir a seção **Destinos Adicionais Padrão para este Servidor**.
4. Configure as seguintes definições padrão:
   - **Evento de notificação**: Escolha quais eventos acionam notificações para os destinos adicionais (**Todos**, **Avisos**, **Erros** ou **Desativado**).
   - **E-mails Adicionais**: Insira um ou mais Endereços de e-mail (separados por vírgula) que receberão notificações para todos os backups neste servidor. Clique no botão de ícone <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para enviar um e-mail de teste para os endereços no campo.
   - **Tópico NTFY Adicional**: Insira um nome de Tópico NTFY personalizado onde as notificações serão Publicado para todos os backups neste servidor. Clique no botão de ícone <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para enviar uma notificação de teste para o tópico, ou clique no botão de ícone <IconButton icon="lucide:qr-code" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para exibir um código QR para o tópico para Configure seu dispositivo para receber notificações.

**Gerenciamento de Padrão do Servidor:**

- **Sincronizar para Todos**: Limpa todas as substituições de backup, fazendo com que todos os backups herdem dos padrões do servidor.
- **Limpar tudo**: Limpa todos os destinos adicionais tanto dos padrões do servidor quanto de todos os backups, mantendo a estrutura de herança.

### Configuração por Backup {/* #per-backup-configuration */}

Backups individuais herdam automaticamente os padrões do servidor, mas você pode substituí-los para tarefas de backup específicas.

1. Clique em qualquer lugar em uma linha de backup para expandir sua seção **Destinos adicionais**.
2. Configure as seguintes definições:
   - **Evento de notificação**: Escolha quais eventos acionam notificações para os destinos adicionais (**Todos**, **Avisos**, **Erros** ou **Desativado**).
   - **E-mails Adicionais**: Insira um ou mais Endereços de e-mail (separados por vírgula) que receberão notificações além do destinatário global. Clique no botão de ícone <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para enviar um e-mail de teste para os endereços no campo.
   - **Tópico NTFY Adicional**: Insira um nome de Tópico NTFY personalizado onde as notificações serão Publicado além do tópico padrão. Clique no botão de ícone <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para enviar uma notificação de teste para o tópico, ou clique no botão de ícone <IconButton icon="lucide:qr-code" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> para exibir um código QR para o tópico para Configure seu dispositivo para receber notificações.

**Indicadores de Herança:**

- **Ícone de link** <IconButton icon="lucide:link" style={{border: 'none', padding: 0, color: '#3b82f6', background: 'transparent'}} /> em azul: Indica que o valor é herdado dos padrões do servidor. Clicar no campo criará uma substituição para edição.
- **Ícone de link quebrado** <IconButton icon="lucide:link-2-off" style={{border: 'none', padding: 0, color: '#3b82f6', background: 'transparent'}} /> em azul: Indica que o valor foi substituído. Clique no ícone para reverter para a herança.

**Comportamento dos Destinos Adicionais:**

- As notificações são enviadas tanto para as configurações globais quanto para os Destinos adicionais quando configurados.
- A configuração de Evento de notificação para destinos adicionais é independente da configuração principal de evento de notificação.
- Se os destinos adicionais estiverem definidos como **Desativado**, nenhuma notificação será enviada para esses destinos, mas as notificações principais continuarão funcionando de acordo com as configurações primárias.
- Alertas **atrasado** contam como um **Aviso** para o filtro de Evento de notificação adicional: eles são enviados quando o evento é **Todos** ou **Avisos**, e não quando é **Erros** ou **Desativado**. O mesmo filtro se aplica aos Tópico NTFY Adicional.
- Quando um Backup herda dos padrões do servidor, quaisquer alterações nos padrões do servidor serão aplicadas automaticamente a esse backup (a menos que tenha sido substituído).
- Enquanto o [Resumo diário](daily-summary-settings.md) estiver Habilitado, destinos de e-mail adicionais ainda recebem eventos correspondentes; apenas o destinatário de E-mail padrão é suprimido.

<br/>

## Edição em Massa {/* #bulk-edit */}

Você pode editar as configurações de destino adicional para vários backups de uma só vez usando o recurso de edição em massa. Isso é particularmente útil quando você precisa aplicar os mesmos destinos adicionais a muitas Tarefas de backup.

![Caixa de diálogo de Edição em Massa](../../assets/screen-settings-notifications-bulk.png)

1. Navegue até [Configurações → Notificações de backup](backup-notifications-settings.md).
2. Use as caixas de seleção na primeira coluna para selecionar os backups ou Servidores que você deseja editar.
   - Use a caixa de seleção na linha de cabeçalho para selecionar ou desmarcar Todos os backups visíveis.
   - Você pode usar o filtro para restringir a lista antes de selecionar.
3. Assim que os backups forem selecionados, uma barra de ação em massa aparecerá mostrando o Número de backups selecionados.
4. Clique em **Edição em Massa** para abrir a caixa de diálogo de edição.
5. Configurar as configurações de destino adicional:
   - **Evento de notificação**: Defina o evento de notificação para Todos os backups selecionados.
   - **E-mails Adicionais**: Insira os Endereços de e-mail (separados por vírgula) para aplicar a Todos os backups selecionados.
   - **Tópico NTFY Adicional**: Insira um nome de Tópico NTFY para aplicar a Todos os backups selecionados.
   - Botões de Test estão disponíveis na caixa de diálogo de edição em massa para verificar os Endereços de e-mail e Tópico NTFY antes de aplicar a vários backups.
6. Clique em **Salvar** para aplicar as configurações a Todos os backups selecionados.

**Limpar em Massa:**

Para remover todas as configurações de destino adicional dos backups selecionados:

1. Selecione os backups que você deseja Limpar.
2. Clique em **Limpar em Massa** na barra de ação em massa.
3. Confirme a ação na caixa de diálogo.

Isso removerá todos os Endereços de e-mail, Tópico NTFY e Evento de notificação adicionais para os backups selecionados. Após a limpeza, os backups voltarão a Herdando dos padrões do servidor (se algum estiver configurado).

<br/>
