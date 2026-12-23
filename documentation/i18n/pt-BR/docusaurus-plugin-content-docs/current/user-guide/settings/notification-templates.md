# Modelos {/* #templates */}

O **duplistatus** usa quatro modelos para mensagens de notificação. Os corpos dos e-mails são em Markdown (títulos, listas, links e tabelas). O NTFY para Sucesso, Aviso/Erro e Backup atrasado usa o mesmo corpo em Markdown, enviado com `Markdown: yes` para que os clientes ntfy possam renderizá-lo. Qualquer tabela GFM omite sua linha de cabeçalho e envia o corpo como Texto sem formatação, pois o ntfy não renderiza tabelas. O Resumo diário é exclusivo para e-mail.

A Página inclui um seletor de **Idioma do modelo** que define o local para os modelos Padrão. Alterar o idioma atualiza o local para novos padrões, mas **não** altera o texto dos modelos existentes. Para aplicar um novo idioma aos seus modelos, edite-os manualmente ou use **Redefinir este modelo para o padrão** (para a guia Atual) ou **Redefinir tudo para o padrão** (para todos os modelos).

![modelos de notificação](../../assets/screen-settings-templates.png)

| Modelo           | Descrição                                         |
| :----------------- | :-------------------------------------------------- |
| **Sucesso**        | Usado quando os backups são concluídos com sucesso.            |
| **Aviso/Erro**  | Usado quando os backups são concluídos com avisos ou erros. |
| **Backup atrasado** | Usado quando os backups estão atrasados.                      |
| **Resumo diário**  | Modelo de e-mail em Markdown para o snapshot diário opcional. |

<br/>

## Idioma do modelo {/* #template-language */}

Um seletor de **Idioma do modelo** na parte superior da Página permite que você escolha o idioma para os modelos Padrão (Inglês, Alemão, Francês, Espanhol, Português, Hindi e Chinês simplificado). Alterar o idioma atualiza o local para os padrões, mas os modelos personalizados existentes mantêm seu texto Atual até que você os atualize ou use um dos botões de redefinição.

<br/>

## Ações disponíveis {/* #available-actions */}

| Botão                                                              | Descrição                                                                                         |
|:--------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton label="Salvar Configurações do Modelo" />                      | Salva as Configurações ao alterar o modelo. O botão salva o modelo que está sendo exibido (Sucesso, Aviso/Erro, Backup atrasado ou Resumo diário). |
| <IconButton icon="lucide:send" label="Enviar teste de notificação"/>     | Verifica o modelo após atualizá-lo. As variáveis serão substituídas por seus nomes para o Teste. Para Notificações por E-mail, o Título do modelo torna-se a linha de Assunto do e-mail. Não disponível na guia Resumo diário. |
| <IconButton icon="lucide:rotate-ccw" label="Redefinir este modelo para o padrão"/> | Restaura o modelo Padrão para o **modelo selecionado** (a guia Atual). Lembre-se de Salvar após redefinir. |
| <IconButton icon="lucide:rotate-ccw" label="Redefinir tudo para o padrão"/> | Restaura todos os modelos (Sucesso, Aviso/Erro, Backup atrasado e Resumo diário) para os padrões do Idioma do modelo selecionado. Lembre-se de Salvar após redefinir. |

<br/>

## Variáveis {/* #variables */}

Os corpos dos e-mails são em Markdown. Títulos, listas, links e tabelas são suportados. Valores de espaço reservado são inseridos como texto com escape e não podem introduzir Markdown ou HTML. HTML bruto incorporado anteriormente em modelos personalizados agora tem escape. O NTFY recebe o mesmo Markdown, exceto tabelas GFM: a linha de cabeçalho é omitida e as linhas do corpo são enviadas como Texto sem formatação, para qualquer layout de coluna.

Os títulos padrão de Sucesso, Aviso/Erro e Atrasado terminam com `{server_group}`, e seus corpos usam o mesmo estilo Markdown do Resumo diário: um cabeçalho, valores em negrito e uma tabela de visão geral que inclui uma linha de Grupo. Os padrões armazenados não modificados são atualizados ao carregar; os modelos personalizados são mantidos.

Todos os modelos de Sucesso, Aviso/Erro e Backup atrasado suportam variáveis que serão substituídas por valores reais. A tabela a seguir mostra as variáveis disponíveis:

| Variável               | Descrição                                     | Disponível em     |
|:-----------------------|:------------------------------------------------|:-----------------|
| `{server_name}`        | Nome do servidor.                             | Sucesso, Aviso, Atrasado |
| `{server_alias}`       | Alias do servidor.                            | Sucesso, Aviso, Atrasado |
| `{server_note}`        | Nota para o servidor.                            | Sucesso, Aviso, Atrasado |
| `{server_group}`       | Nome do grupo de servidores. `-` quando nenhum grupo contém um servidor, ou quando o servidor está sem grupo. | Sucesso, Aviso, Atrasado |
| `{server_url}`         | URL do servidor duplicati de configuração web   | Sucesso, Aviso, Atrasado |
| `{backup_name}`        | Nome do backup.                             | Sucesso, Aviso, Atrasado |
| `{status}`             | Status do Backup (Sucesso, Aviso, Erro, Fatal). | Sucesso, Aviso |
| `{backup_date}`        | Data e Hora do backup.                    | Sucesso, Aviso |
| `{duration}`           | Duração do backup.                         | Sucesso, Aviso |
| `{uploaded_size}`      | Quantidade de dados enviados.                        | Sucesso, Aviso |
| `{storage_size}`       | Informações de Usos de armazenamento.                      | Sucesso, Aviso |
| `{available_versions}` | Número de Versões de backup disponíveis.            | Sucesso, Aviso |
| `{file_count}`         | Número de arquivos processados.                      | Sucesso, Aviso |
| `{file_size}`          | Tamanho total de Arquivos com backup.                  | Sucesso, Aviso |
| `{messages_count}`     | Número de mensagens.                             | Sucesso, Aviso |
| `{warnings_count}`     | Número de avisos.                             | Sucesso, Aviso |
| `{errors_count}`       | Número de erros.                               | Sucesso, Aviso |
| `{log_text}`           | Apenas linhas de log de aviso e erro (não logs de Informação completos). NTFY usa um resumo curto e pode truncar. | Sucesso, Aviso |
| `{last_backup_date}`   | Data do Últ. backup.                        | Atrasado          |
| `{last_elapsed}`       | Tempo decorrido desde o Últ. backup.             | Atrasado          |
| `{expected_date}`      | Data do backup esperada.                           | Atrasado          |
| `{expected_elapsed}`   | Tempo decorrido desde a Data esperada.           | Atrasado          |
| `{backup_interval}`    | String de intervalo (por exemplo, "1D", "2W", "1M").       | Atrasado          |
| `{overdue_tolerance}`  | Configuração de tolerância de atraso.                      | atrasado          |

Os modelos de Resumo diário usam um conjunto diferente de variáveis para o snapshot de status atual:

| Variável | Descrição |
|:---------|:------------|
| `{summary_date}` | Data do calendário local do snapshot |
| `{generated_at}` | Hora em que o snapshot foi gerado |
| `{time_zone}` | Fuso horário IANA salvo |
| `{server_group}` | Nome do grupo de servidores. `-` a menos que todos os servidores no snapshot pertençam ao mesmo grupo nomeado. |
| `{server_count}` / `{job_count}` | Servidores e tarefas conhecidas |
| `{success_count}` / `{warning_count}` / `{error_count}` / `{fatal_count}` / `{unknown_count}` / `{no_report_count}` | Categorias de status mutuamente exclusivas |
| `{overdue_count}` | Tarefas atrasado (ortogonal ao status; pode sobrepor as categorias acima) |
| `{problem_table}` / `{all_jobs_table}` | Tabelas geradas de tarefas que requerem atenção e Todos as tarefas. Colunas: Servidor, Backup, atrasado, Últ. status, Últ. resultado, Duração, Avisos, Erros, Enviado. |
| `{duplistatus_link}` | Link para o painel duplistatus (omitido quando nenhuma URL pública está configurada). Prefira isto em vez de links Markdown criados manualmente. |
| `{duplistatus_url}` | Mesma URL como Texto sem formatação (vazio quando nenhuma URL pública está configurada). |
| `{latest_uploaded_size}` / `{latest_source_size}` / `{latest_storage_size}` / `{latest_file_count}` / `{total_warnings}` / `{total_errors}` | Totais do último resultado |

O assunto do e-mail de Resumo diário Padrão é:

```text
Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal
```

Assuntos padrão armazenados não modificados são atualizados para este formato. Assuntos personalizados permanecem inalterados. `{unknown_count}` e `{no_report_count}` permanecem no corpo do e-mail, não no assunto padrão.

O cabeçalho do corpo do Resumo diário padrão e a tabela de visão geral incluem `{server_group}`. Os corpos padrão armazenados não modificados são atualizados para este formato; os corpos personalizados são mantidos.

Use **Visualizar** para renderizar o assunto do e-mail, o HTML e o texto sem formatação sem enviá-los. As visualizações de Sucesso, Aviso/Erro e atrasado também incluem o payload Markdown do NTFY. A visualização é aberta em uma caixa de diálogo. Os botões HTML do e-mail / Texto sem formatação / NTFY ficam acima do assunto. O HTML do e-mail segue o tema Atual claro ou Escuro. As tabelas de texto sem formatação preenchem cada coluna de acordo com a largura de exibição, para que emojis e outros caracteres largos permaneçam alinhados em uma visualização monoespaçada.
