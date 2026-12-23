# Grupos de servidores {/* #server-groups */}

Administradores gerenciam grupos em **Configurações → Grupos de servidores**. Cada servidor pertence a Um grupo ou permanece **Sem grupo**. Use grupos para filtrar o painel, limitar um Usuário ou uma [API key](api-keys-settings.md), e enviar e-mail de Backup ou um [Resumo diário](daily-summary-settings.md#group-summaries) para as pessoas responsáveis por esse grupo.

![Grupos de servidores](../../assets/screen-settings-server-groups.png)

## Visualizar e mover servidores {/* #view-and-move-servers */}

A Página lista todos os grupos, incluindo grupos vazios e **Sem grupo**. Expanda um grupo para ver e selecionar servidores individuais. A caixa de seleção de um grupo seleciona todos os servidores nesse grupo, mesmo quando ele está recolhido. **Selecionar tudo** seleciona todos os servidores, incluindo servidores sem grupo e servidores em grupos recolhidos. **Novo grupo** e **Criar grupo** ficam na mesma linha, com um espaçamento maior após **Mover selecionados para…**. A caixa de seleção de um grupo exibe uma marca de seleção mista quando apenas alguns de seus servidores estão selecionados.

Arraste um servidor pela sua alça até o cabeçalho de um grupo. Um grupo recolhido ainda é um destino de soltura. Arrastar um servidor selecionado move toda a seleção. Arrastar um servidor que não está selecionado move apenas esse servidor. Soltar a seleção onde esses servidores já pertencem não faz nada. **Mover selecionados para…** é a lista de grupos. Escolher um abre a mesma confirmação que um arrastar. Nada é gravado até que você confirme, portanto, um grupo incorreto pode ser cancelado lá.

A confirmação lista quem ganha ou perde o acesso, incluindo o acesso ao histórico de backup existente, quais Resumos Diários são alterados e se as chaves de API de leitura ganham ou perdem esses servidores. Os Destinatários de e-mail de backup do grupo de destino substituem os destinatários do grupo anterior. Os destinatários configurados no servidor ou no trabalho de backup permanecem. Nada é gravado até que você confirme. Se a composição dos membros for alterada após a visualização, a movimentação é rejeitada e você deve revisá-la novamente.

## Ações de grupo {/* #group-actions */}

Cada grupo nomeado tem ícones de renomear, backup por e-mail e excluir ao lado do nome. Excluir um grupo desagrupa seus servidores e mantém o histórico de backup deles. Usuários que estavam limitados àquele grupo não veem nenhum servidor até que um administrador atribua acesso novamente. Um Resumo diário habilitado para aquele grupo é interrompido, e as entregas passadas permanecem. As chaves de API de leitura e upload criadas para aquele grupo são desabilitadas e não são transformadas em chaves para cada servidor.

**Destinatários de e-mail de backup** são separados da lista de destinatários do Resumo diário. Os endereços adicionados aqui são incluídos em e-mails de resultado de backup elegíveis e de itens atrasado. Se um endereço já estiver recebendo o mesmo alerta por meio das Configurações de notificação existentes, o grupo não adiciona outra cópia. Uma lista vazia não altera nada. O NTFY permanece inalterado.

## Página de servidores {/* #servers-page */}

**Configurações → Servidores** lista os servidores sob seus respectivos grupos assim que um grupo contém um servidor. **Gerenciar grupos de servidores**, ao lado de **Coletar Tudo**, abre esta página.
