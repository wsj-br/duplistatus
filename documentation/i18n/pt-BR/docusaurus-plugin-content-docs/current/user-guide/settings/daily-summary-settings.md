# Resumo diário {/* #daily-summary */}

Resumo diário é um modo de notificação opcional que envia **um** snapshot localizado de cada tarefa de backup conhecida em um horário local exato. Enquanto estiver Habilitado, os e-mails de backup e atrasado para o destinatário de E-mail padrão (Configurações → E-mail → E-mail do destinatário) são Pausado. Destinos de e-mail adicionais configurados em [Notificações de backup](backup-notifications-settings.md) continuam a receber eventos correspondentes. As notificações NTFY por tarefa continuam. Essas configurações permanecem Salvo e tornam-se Ativado novamente assim que o Resumo diário for Desativado.

O snapshot é o status **Atual** no momento do envio (o resultado mais recente para cada tarefa). Não é um histórico das execuções do dia anterior.

![Configurações de Resumo diário](../../assets/screen-settings-daily-summary.png)

## Requisitos {/* #requirements */}

- O SMTP deve estar configurado. O e-mail é enviado uma vez, para o **Substituir destinatário SMTP** se um estiver Salvo, caso contrário, para o Destinatário SMTP das [Configurações de e-mail](/user-guide/settings/email-settings). A substituição pode ser uma lista separada por vírgulas. Cada endereço recebe o mesmo resumo completo, e a lista substitui o destinatário Padrão.
- Verificar sua configuração SMTP e garanta que ela esteja funcionando antes de depender do Resumo diário.
- A entrega agendada requer o serviço cron. O despachante é disparado uma vez por dia no Hora de envio UTC armazenado.

## O que está incluído {/* #what-is-included */}

As tarefas conhecidas são o **backup observado mais recente** para cada Servidor e Nome do backup — o mesmo conjunto do painel e Configurações → Monitoramento de backup.

Os buckets de Status (Sucesso, Aviso, Erro, Fatal, Desconhecido) são mutuamente exclusivos e somam a contagem de tarefas. **atrasado** é contado separadamente: uma tarefa bem-sucedida atrasada ainda é Sucesso e também atrasado.

## Agendamento {/* #schedule */}

Escolha uma `HH:mm` Hora exata no seu **fuso horário do navegador**. duplistatus armazena o agendamento como UTC e mostra ambos os valores na Página (mesmo padrão das **Versões do duplicati**). As alterações nesta Página são Salvo automaticamente. O Hora de envio Padrão para novas instalações é **01:00 UTC**.

- Habilitar ou alterar o agendamento começa na **Próximo** ocorrência futura, nunca um envio surpresa imediato.
- O horário do relógio agendado sempre envia quando a tarefa cron é disparada. **Enviar resumo agora**, uma nova tentativa ou um envio anterior no mesmo dia não o ignora.

## URL do painel público {/* #public-dashboard-url */}

A **URL do painel público** opcional nesta Página alimenta o `{duplistatus_link}` placeholder nos e-mails de Resumo diário. Use uma URL `http://` ou `https://` sem barra final. Deixe vazio para omitir o link.

Quando `DUPLISTATUS_PUBLIC_URL` está definido no ambiente, ele substitui a configuração Salvo (veja [Variáveis de Ambiente](/installation/environment-variables)).

## Substituir destinatário SMTP {/* #override-smtp-recipient */}

O **Substituir destinatário SMTP** opcional envia o Resumo diário para um endereço diferente do destinatário nas Configurações de e-mail. Deixe vazio para continuar usando esse Padrão. Você também pode inserir endereços separados por vírgulas. Cada endereço recebe o mesmo resumo completo. A lista substitui o destinatário Padrão, portanto, inclua seu próprio endereço se quiser continuar recebendo-o. O valor é Salvo na chave de configuração `daily_summary` (`smtpRecipient`) e é usado para envios agendados, **Enviar resumo agora** e novas tentativas. As APIs de envio ainda não aceitam um destinatário na solicitação.

## Comportamento de substituição {/* #replacement-behaviour */}

Quando o Resumo diário está Ativado:

- o e-mail de upload e atrasado para o destinatário de E-mail Padrão não são enviados
- destinos de e-mail adicionais em Notificações de backup ainda recebem eventos correspondentes (atrasado conta como um Aviso para esse filtro)
- as notificações NTFY por tarefa continuam
- os carimbos de data/hora de atrasado não são avançados quando nada foi enviado, portanto, os alertas de atrasado podem ser retomados imediatamente quando o modo for Desativado
- a visualização do modelo, os testes de transporte e **Enviar resumo agora** ainda funcionam

**Enviar resumo agora** é um envio extra. Ele não consome a próxima ocorrência agendada.

## Resumos de grupo {/* #group-summaries */}

Além do resumo completo, os **Resumos de grupo** podem enviar um e-mail separado para um grupo de servidores. Cada grupo tem no máximo um relatório. Ele usa a mesma hora de envio em UTC que o resumo completo, e pode ser habilitado enquanto o resumo completo estiver desativado. Ele não pausa o e-mail por tarefa e não substitui o resumo completo do administrador.

Adicione um relatório escolhendo o grupo, inserindo um ou mais endereços de e-mail e salvando. A lista de grupos mostra a contagem de servidores de cada grupo, da mesma forma que o filtro de grupo do painel. Os endereços são verificados individualmente, e cada destinatário recebe sua própria cópia. O assunto começa com o nome do grupo. O corpo utiliza o mesmo modelo de Resumo diário, com contagens e tabelas limitadas às tarefas desse grupo. Um grupo vazio, ou um grupo que ainda não possua tarefas de backup, é ignorado e o motivo é exibido no relatório. **Visualizar** mostra o escopo atual. **Enviar agora** confirma o grupo, os destinatários e a contagem de servidores antes do envio. **Falha ao tentar novamente** reenvia a mensagem armazenada apenas para os destinatários que não a receberam. Alterar a composição ou os destinatários, ou desativar ou excluir o relatório, interrompe uma tentativa de reenvio pendente em vez de enviar o escopo antigo.

As entregas agendadas, via **Enviar resumo agora** e as tentativas de reenvio são registradas no [log de auditoria](audit-logs-viewer.md) como `daily_summary_sent` (Operações do sistema). Salvar as configurações é `daily_summary_updated` (Configuração).

## Modelos {/* #templates */}

Editar o Modelo de e-mail de resumo diário (Markdown) em [Configurações → Modelos](/user-guide/settings/notification-templates). O Assunto Padrão inclui `{summary_date}` mais as contagens de Sucesso, Aviso, atrasado, Erro e Fatal para que a linha da caixa de entrada resuma o snapshot. atrasado pode se sobrepor às contagens de Status. Corpos de E-mail para Sucesso, Aviso/Erro, atrasado e Resumo diário usam Markdown. O corpo do Resumo diário Padrão inclui `{server_group}` no cabeçalho e na tabela de visão geral. O modelo Padrão inclui `{duplistatus_link}` no final quando uma URL do painel público está configurada nesta Página ou via `DUPLISTATUS_PUBLIC_URL`. Corpos padrão armazenados não modificados são atualizados; modelos personalizados são mantidos.

**Visualizar** nesta página abre a mesma caixa de diálogo de visualização que [Configurações → Modelos](/user-guide/settings/notification-templates): Assunto do e-mail mais HTML do e-mail e Texto sem formatação. O HTML do e-mail segue o tema Atual Claro ou Escuro. A visão geral de Texto sem formatação e as tabelas de trabalho mantêm suas colunas alinhadas quando os rótulos incluem emojis.
