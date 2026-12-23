# Monitoramento de backup {/* #backup-monitoring */}

![Alertas de backup](../../assets/screen-settings-monitoring.png)

## Filtragem de servidores {/* #server-filtering */}

**Mostrar grupo** aparece quando pelo menos um grupo contém um servidor. Ele oferece **Todos os grupos**, cada grupo que possui um servidor visível e **Sem grupo** quando alguns servidores visíveis não possuem grupo. Grupos vazios são omitidos. Até lá, a página permanece uma lista simples. **Todos os grupos** mostra um cabeçalho recolhível para cada grupo. Recolher um grupo ou alterar o filtro mantém as edições de monitoramento não salvas.

A lista de servidores nesta página também pode ser filtrada usando o campo de filtro.

Quando **Resumo diário** está habilitado, a detecção de atraso continua, mas o e-mail de atraso para o destinatário de E-mail padrão é suprimido. Destinos de e-mail adicionais continuam para eventos correspondentes (atraso conta como um Aviso). Consulte [Resumo diário](daily-summary-settings.md).

**Correspondências do filtro:**
- ID do servidor
- URL do servidor
- Nomes das tarefas de backup

Isso facilita a localização rápida de servidores ou backups específicos nas configurações de monitoramento ao gerenciar muitos sistemas.

## Configurar configurações de Monitoramento de backup por backup {/* #configure-per-backup-monitoring-settings */}

-  **Nome do servidor**: O nome do servidor para monitorar backups atrasados. 
   - Clique em <SvgIcon svgFilename="duplicati_logo.svg" height="18"/> para abrir a interface web do servidor duplicati
   - Clique em <IIcon2 icon="lucide:download" height="18"/> para Coletar logs de backup deste servidor.
- **Nome do backup**: O nome do backup para monitorar backups atrasados.
- **Próx. execução**: O próximo horário de backup agendado, exibido em verde se agendado para o futuro, ou em vermelho se atrasado. Passar o mouse sobre o valor "Próx. execução" exibe uma dica de ferramenta mostrando a Data/Hora do último backup do banco de dados, formatada com data/hora completa e tempo Relativo.
- **Monitoramento de backup**: Ativar ou desativar o monitoramento de backup para este backup.
- **Intervalo de backup esperado**: O intervalo de backup esperado.
- **Unidade**: A unidade do intervalo esperado.
- **Dias permitidos**: Os dias da semana permitidos para o backup.

Se os ícones ao lado do Nome do servidor estiverem cinzas, o servidor não está configurado em [Configurações → Configurações do servidor](/user-guide/settings/server-settings).

:::note
Ao Coletar logs de backup de um servidor duplicati, o **duplistatus** atualiza automaticamente os intervalos e configurações de monitoramento de backup.
:::

:::tip
Para obter melhores resultados, Coletar logs de backup após alterar a configuração de intervalos de tarefas de backup no seu servidor duplicati. Isso garante que o **duplistatus** permaneça sincronizado com sua configuração Atual.
:::

## Configurações globais {/* #global-configurations */}

Estas configurações se aplicam a Todos os backups:

| Configuração                         | Descrição                                                                                                                                                                                                                                                                                                                             |
|:--------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tolerância de backup**            | O período de carência (tempo extra permitido) adicionado ao tempo de backup esperado antes de marcar como atrasado. O Padrão é **1 hora**.                                                                                                                                                                                                             |
| **Intervalo de monitoramento de backup** | Com que frequência o sistema verifica se há backups atrasados. O padrão é **10 minutos**.                                                                                                                                                                                                                                                           |
| **Frequência de Notificação**      | Com que frequência enviar notificações de backup atrasado: <br/> **Uma vez**: Enviar **apenas uma** notificação quando o backup ficar atrasado. <br/> **Todos os dias**: Enviar notificações **diárias** enquanto estiver atrasado (padrão). <br/> **Toda semana**: Enviar notificações **semanais** enquanto estiver atrasado. <br/> **Todo mês**: Enviar notificações **mensais** enquanto estiver atrasado. <br/> Um canal com Falha é registrado, e a janela de frequência ainda se aplica quando outro canal foi entregue. Os alertas se repetem a cada Verificar de monitoramento somente quando todo canal Habilitado falha. |

## Ações disponíveis {/* #available-actions */}

| Botão                                                              | Descrição                                                                                                                           |
|:--------------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------|
| <IconButton label="Salvar configurações de Monitoramento de backup" />              | Salva as configurações, limpa os temporizadores de quaisquer backups desabilitados e executa uma verificação de atraso.                                                |
| <IconButton icon="lucide:import" label="Coletar Tudo (#)"/>          | Coleta logs de backup de todos os servidores configurados; entre colchetes, o número de servidores dos quais coletar.                                   |
| <IconButton icon="lucide:download" label="Download CSV"/>           | Faz o download de um arquivo CSV contendo todas as configurações de Monitoramento de backup e a "Data/Hora do Últ. backup (DB)" do banco de dados.               |
| <IconButton icon="lucide:refresh-cw" label="Verificar agora"/>            | Executa a verificação de backup atrasado imediatamente. Isso é útil após alterar configurações. Também aciona um recálculo da "Próx. execução". |
| <IconButton icon="lucide:timer-reset" label="Redefinir notificações"/> | Redefine a última notificação de atraso enviada para todos os backups.                                                                            |
