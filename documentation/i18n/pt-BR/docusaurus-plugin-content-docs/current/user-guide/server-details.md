# Detalhes do Servidor {/* #server-details */}

Clicar em um servidor no painel abre uma página com uma lista de backups para esse servidor. Você pode visualizar todos os backups ou selecionar um específico se o servidor tiver vários backups configurados.

![Detalhes do Servidor](../assets/screen-server-backup-list.png)

## Servidor/Estatísticas do backup {/* #serverbackup-statistics */}

Esta seção mostra estatísticas de todos os backups no servidor ou de um único backup selecionado.

- **TOTAL DE TAREFAS DE BACKUP**: Número total de tarefas de backup configuradas neste servidor.
- **TOTAL DE EXECUÇÕES DE BACKUP**: Número total de execuções de backup realizadas (conforme relatado pelo servidor duplicati).
- **VERSÕES DISPONÍVEIS**: Número de versões disponíveis (conforme relatado pelo servidor duplicati).
- **DURAÇÃO MÉDIA**: Duração média dos backups registrados no banco de dados **duplistatus**.
- **TAM. DO ÚLT. BACKUP**: Tamanho dos arquivos de origem do último log de backup recebido.
- **ARM. TOTAL UTILIZADO**: Armazenamento utilizado no destino do backup, conforme relatado no último log de backup.
- **TOTAL ENVIADO**: Soma de todos os dados enviados registrados no banco de dados **duplistatus**.

Se este backup ou qualquer um dos backups no servidor (quando **Todos os backups** está selecionado) estiver atrasado, uma mensagem aparecerá abaixo do resumo.

![Detalhes do Servidor - Backups Agendados Atrasados](../assets/screen-server-overdue-message.png)

Clique em <IconButton icon="lucide:settings" href="settings/backup-monitoring-settings" label="Configurar"/> para ir para [Configurações → Monitoramento de backup](settings/backup-monitoring-settings.md). Ou clique em <SvgButton SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> na barra de ferramentas para abrir a interface web do servidor duplicati e verificar os logs.

<br/>

## Histórico de backup {/* #backup-history */}

Esta tabela lista os logs de backup para o servidor selecionado.

![Histórico de backup](../assets/screen-backup-history.png)

- **Nome do backup**: O nome do backup no servidor duplicati.
- **Data**: A data/hora do backup e o tempo decorrido desde a última atualização da tela.
- **Status**: O status do backup (Sucesso, Aviso, Erro, Fatal).
- **Avisos/Erros**: O número de avisos/erros relatados no log de backup.
- **Versões disponíveis**: O número de versões de backup disponíveis no destino do backup. Se o ícone estiver cinza, informações detalhadas não foram recebidas.
- **Contagem de arquivos, Tam. do arquivo, Tam. enviado, Duração, Tam. do Arm.**: Valores conforme relatado pelo servidor duplicati.

:::tip Dicas
• Use o menu suspenso na seção **Histórico de backup** para selecionar **Todos os backups** ou um backup específico para este servidor.

• Você pode classificar qualquer coluna clicando em seu cabeçalho; clique novamente para inverter a ordem de classificação.
 
• Clique em qualquer lugar em uma linha para visualizar os [Detalhes do backup](#backup-details).

::: 

:::note
Quando **Todos os backups** está selecionado, a lista mostra todos os backups ordenados do mais recente para o mais antigo por padrão.
:::

<br/>

## Detalhes do backup {/* #backup-details */}

Clicar em um selo de status no painel (exibição em tabela) ou em qualquer linha na tabela de Histórico de backup exibe as Informações do backup detalhadas.

![Detalhes do backup](../assets/screen-backup-detail.png)

- **Detalhes do servidor**: Nome do servidor, Alias e Nota.
- **Informações do backup**: A Data/Hora do backup e seu ID.
- **Estatísticas do backup**: Um resumo dos contadores relatados, tamanhos e Duração.
- **Resumo do log**: O Número de Mensagens relatadas.
- **Versões disponíveis**: Uma lista de versões disponíveis (exibida apenas se a informação tiver sido recebida nos logs).
- **Mensagens/Avisos/Erros**: As entradas de log de execução recebidas do duplicati. O subtítulo indica quando o relatório contém menos entradas do que o total relatado.

<br/>

:::note
As [instruções de Configuração do duplicati](../installation/duplicati-server-configuration.md#log-lines-and-available-versions) explicam como incluir entradas de log e ajustar o limite de relatório. As versões disponíveis são relatadas a partir da execução selecionada; o duplistatus não verifica se essas versões ainda podem ser restauradas.
:::
