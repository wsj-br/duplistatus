# Manutenção do banco de dados {/* #database-maintenance */}

Gerencie seus dados de backup e otimize o desempenho por meio de operações de manutenção do banco de dados.

![Manutenção do banco de dados](../../assets/screen-settings-database-maintenance.png)

<br/>

## Backup de banco de dados {/* #database-backup */}

Crie um backup de todo o seu banco de dados para fins de segurança ou migração.

1.  Navegue até [Configurações → Manutenção do banco de dados](database-maintenance.md).
2.  Na seção **Backup de banco de dados**, selecione um Formato de backup:
    - **Arquivo de banco de dados (.db)**: Formato binário - backup mais rápido, preserva toda a estrutura do banco de dados exatamente como está
    - **Dump SQL (.sql)**: Formato de texto - instruções SQL legíveis por humanos, podem ser editadas antes da restauração
3.  Clique em <IconButton icon="lucide:download" label="Download Backup" />.
4.  O arquivo de backup será baixado para o seu computador com um nome de arquivo contendo a data e hora.

**Formatos de backup:**

- **Formato .db**: Recomendado para backups regulares. Cria uma cópia exata do arquivo de banco de dados usando a API de backup do SQLite, garantindo consistência mesmo enquanto o banco de dados está em uso.
- **Formato .sql**: Útil para migração, inspeção ou quando você precisa editar os dados antes de restaurar. Contém todas as instruções SQL necessárias para recriar o banco de dados.

Nenhum dos formatos inclui o `/app/data/.duplistatus.key`. Faça o Backup desse arquivo também se precisar restaurar configurações criptografadas em outra instância. Mantenha a chave privada e preserve suas permissões `0400`.

**Melhores práticas:**

- Crie backups regulares antes de operações importantes (limpeza, mesclagem, etc.)
- Armazene os backups em um local seguro separado da aplicação
- Teste os procedimentos de restauração periodicamente para garantir que os backups sejam válidos

<br/>

## Restauração de banco de dados {/* #database-restore */}

Restaure seu banco de dados a partir de um arquivo de backup criado anteriormente.

1.  Navegue até [Configurações → Manutenção do banco de dados](database-maintenance.md).
2.  Na seção **Restauração de banco de dados**, clique na entrada de arquivo e selecione um arquivo de backup:
    - Formatos suportados: `.db`, `.sql`, `.sqlite`, `.sqlite3`
    - Tam. do arquivo: 200MB
3.  Clique em <IconButton icon="lucide:upload" label="Restauração de banco de dados" />.
4.  Confirme a ação na caixa de diálogo.

**Processo de restauração:**

- Um backup de segurança do banco de dados Atual é criado automaticamente antes da restauração
- O banco de dados Atual é substituído pelo arquivo de backup
- Todos os Usuários são desconectados por segurança (os usuários devem Entrar novamente)
- A integridade do banco de dados é verificada após a restauração
- Todos os caches são limpos para garantir dados atualizados

**Formatos de restauração:**

- **Arquivos .db**: O arquivo de banco de dados é substituído diretamente. Método de restauração mais rápido.
- **Arquivos .sql**: As instruções SQL são executadas para recriar o banco de dados. Permite a restauração seletiva, se necessário.

:::warning
Restaurar um banco de dados **substituirá todos os dados atuais**. Esta ação não pode ser desfeita.  
Um backup de segurança é criado automaticamente, mas é recomendável criar seu próprio backup antes de restaurar.
 
**Importante:** Após a restauração, todas as sessões de usuário são encerradas por segurança. Você precisará Entrar novamente.
:::

**Solução de problemas:**

- Se a restauração falhar, o banco de dados original será restaurado automaticamente a partir do backup de segurança
- Certifique-se de que o arquivo de backup não esteja corrompido e corresponda ao formato esperado
- Para uma migração para outra instância, restaure o `.duplistatus.key` correspondente no diretório de dados antes de iniciar a aplicação com o banco de dados restaurado. Sem a chave correspondente, você precisará inserir novamente as configurações criptografadas, como senhas de SMTP e do servidor duplicati.
- Para bancos de dados grandes, o processo de restauração pode levar vários minutos

<br/>

---

<br/>

:::note
Isso se aplica a todas as funções de manutenção abaixo: todas as estatísticas no painel, páginas de detalhes e gráficos são calculadas usando dados do banco de dados **duplistatus**. Excluir informações antigas afetará esses cálculos.
 
Se você excluir dados acidentalmente, poderá restaurá-los usando o recurso [Coletar logs de backup](../collect-backup-logs.md).
:::

O serviço cron também **compacta** o banco de dados todo Domingo às 04:00 UTC. Essa operação exclui linhas de backup cujo servidor não existe mais, linhas de servidor sem relatórios de backup restantes, configurações remanescentes de Monitoramento de backup e notificações de atrasado, linhas antigas de entrega de Resumo diário, e executa o `VACUUM` do SQLite para recuperar espaço em disco. Excluir um servidor ou uma tarefa de backup ainda limpa as configurações correspondentes imediatamente.

<br/>

## Período de limpeza de dados {/* #data-cleanup-period */}

Remova registros de backup obsoletos para liberar espaço de armazenamento e melhorar o desempenho do sistema.

1.  Navegue até [Configurações → Manutenção do banco de dados](database-maintenance.md).
2.  Escolha um período de retenção:
    - **6 meses**: Reter registros dos últimos 6 meses.
    - **1 ano**: Reter registros do último ano.
    - **2 anos**: Reter registros dos últimos 2 anos (Padrão).
    - **Excluir todos os dados**: Remover todos os registros de backup e servidores. 
3.  Clique em <IconButton icon="lucide:trash-2" label="Limpar registros antigos" />.
4.  Confirme a ação na caixa de diálogo.

**Efeitos da limpeza:**

- Exclui registros de backup mais antigos que o período selecionado
- Atualiza todas as estatísticas e Métricas relacionadas

:::warning

Selecionar a opção "Excluir todos os dados" **removerá permanentemente todos os registros de backup e configurações** do sistema.

É altamente recomendável criar um Backup de banco de dados antes de prosseguir com esta ação.

:::

<br/>

## Excluir dados da tarefa de backup {/* #delete-backup-job-data */}

Remova dados de uma tarefa de backup (tipo) específica.

1.  Navegue até [Configurações → Manutenção do banco de dados](database-maintenance.md).
2.  Selecione uma tarefa de backup na lista suspensa.
    - Os backups serão ordenados por Alias do servidor ou Nome, e depois pelo Nome do backup.
3.  Clique em <IconButton icon="lucide:folder-open" label="Excluir tarefa de backup" />.
4.  Confirme a ação na caixa de diálogo.

**Efeitos da exclusão:**

- Exclui permanentemente todos os dados associados a esta tarefa de backup / Servidor.
- Limpa as configurações associadas.
- Atualiza as estatísticas do painel adequadamente.

<br/>

## Excluir dados do servidor {/* #delete-server-data */}

Remova um servidor específico e todos os seus dados de backup associados.

1.  Navegue até [Configurações → Manutenção do banco de dados](database-maintenance.md).
2.  Selecione um servidor na lista suspensa.
3.  Clique em <IconButton icon="lucide:server" label="Excluir dados do servidor" />.
4.  Confirme a ação na caixa de diálogo.

**Efeitos da exclusão:**

- Exclui permanentemente o servidor selecionado e todos os seus registros de backup
- Limpa as configurações associadas
- Atualiza as estatísticas do painel adequadamente

<br/>

## Mesclar servidores duplicados {/* #merge-duplicate-servers */}

Detecte e mescle servidores duplicados que possuem o mesmo nome, mas IDs diferentes. Use este recurso para consolidá-los em uma única entrada de servidor.

Isso pode ocorrer quando o `machine-id` do duplicati muda após uma atualização ou reinstalação. Servidores duplicados só são exibidos quando existem. Se nenhuma duplicata for detectada, a seção exibirá uma mensagem indicando que todos os servidores possuem nomes exclusivos.

1.  Navegue até [Configurações → Manutenção do banco de dados](database-maintenance.md).
2.  Se servidores duplicados forem detectados, uma seção **Mesclar servidores duplicados** aparecerá.
3.  Revise a lista de grupos de servidores duplicados:
    - Cada grupo mostra servidores com o mesmo nome, mas IDs diferentes
    - O **Servidor de destino** (o mais recente por Data de criação) é destacado
    - **IDs de servidor antigos** que serão mesclados são listados separadamente
4.  Selecione os grupos de servidores que deseja mesclar marcando a caixa de seleção ao lado de cada grupo.
5.  Clique em <IconButton icon="lucide:git-merge" label="Mesclar servidores selecionados" />.
6.  Confirme a ação na caixa de diálogo.

**Processo de mesclagem:**

- Todos os IDs de servidor antigos são mesclados no servidor de destino (o mais recente por Data de criação)
- Se os servidores sendo mesclados pertencerem a mais de um [Grupo de servidores](server-settings.md#server-groups), a mesclagem para até que eles compartilhem um grupo ou estejam todos Sem grupo. Um único grupo é mantido no servidor sobrevivente
- Todos os registros de Backup e Configurações são transferidos para o servidor de destino
- Valores de `backup_id` duplicados para o mesmo Nome do backup são consolidados em um único ID (a linha de backup mais recente prevalece)
- As entradas de servidor antigas são excluídas
- As Estatísticas do painel são atualizadas automaticamente

:::info[IMPORTANTE]
Esta ação não pode ser desfeita. Um Backup de banco de dados é recomendado antes de confirmar.
:::

<br/>
