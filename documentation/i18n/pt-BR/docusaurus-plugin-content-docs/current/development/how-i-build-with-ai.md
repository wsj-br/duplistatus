# Como construí esta aplicação usando ferramentas de IA {/* #how-i-build-this-application-using-ai-tools */}

# Motivação {/* #motivation */}

Comecei a usar o duplicati como uma ferramenta de backup para meus servidores domésticos. Tentei usar o [Duplicati dashboard](https://app.duplicati.com/) oficial e o [Duplicati Monitoring](https://www.duplicati-monitoring.com/), mas eu tinha dois requisitos principais: (1) ser self-hosted; e (2) uma API exposta para integração com o [Homepage](https://gethomepage.dev/), já que o utilizo para a homepage do meu home lab.

Também tentei conectar diretamente a cada servidor duplicati na rede, mas o método de autenticação não era compatível com o Homepage (ou eu não consegui configurá-lo corretamente).

Como eu também estava experimentando ferramentas de código com IA, decidi tentar usar IA para construir esta ferramenta. Aqui está o processo que utilizei...

# Ferramentas utilizadas {/* #tools-used */}

1. Para a UI: [Google's Firebase Studio](https://firebase.studio/)
2. Para a implementação: Cursor (https://www.cursor.com/)

:::note
Usei o Firebase para a UI, mas você também pode usar o [v0.app](https://v0.app/) ou qualquer outra ferramenta para gerar o protótipo. Usei o Cursor para gerar a implementação, mas você pode usar outras ferramentas, como VS Code/Copilot, Windsurf, ...
:::

# UI {/* #ui */}

Criei um novo projeto no [Firebase Studio](https://studio.firebase.google.com/) e usei este prompt no recurso "Prototype an app with AI":

> Uma aplicação de dashboard web usando tailwind/react para consolidar em um banco de dados sqllite3 o resultado do backup enviado pela solução de backup duplicati usando a opção --send-http-url (formato JSON) de várias máquinas, mantendo o rastreamento do status do backup, tamanho, tamanhos enviados.
> 
> A primeira página do dashboard deve ter uma tabela com o últ. backup de cada máquina na primeira página, incluindo o Nome, número de backups armazenados no banco de dados, o Status do últ. backup, Duração (hh:mm:ss), Número de avisos e Erros.
> 
> Ao clicar em uma linha de máquina, exibir uma Página de detalhes da máquina selecionada com uma lista dos backups armazenados (paginada), incluindo o Nome do backup, Data e Hora do backup, incluindo há quanto tempo foi, o Status, Número de avisos e Erros, Número de Arquivos, o tamanho dos Arquivos, Tam. enviado e o Arm. total utilizado. Também inclua na Página de detalhes um gráfico usando Tremor com a evolução dos campos: Tam. enviado; Duração em minutos, número de arquivos examinados, tamanho dos arquivos examinados. O gráfico deve plotar um campo por vez, com um menu suspenso para selecionar o campo desejado para plotar. Além disso, o gráfico deve apresentar todos os backups armazenados no banco de dados, não apenas os que aparecem na tabela paginada.
> 
> A aplicação deve expor um endpoint de API para receber o post do servidor duplicati e outro endpoint de API para recuperar todos os detalhes do últ. backup de uma máquina como um JSON.
> 
> O design deve ser moderno, responsivo e incluir ícones e outros recursos visuais para facilitar a leitura. O código deve ser limpo, conciso e fácil de manter. Use ferramentas modernas como pnpm para lidar com dependências.
> 
> A aplicação deve ter um tema Escuro e Claro selecionável.
> 
> O banco de dados deve armazenar estes campos recebidos pelo JSON do duplicati:

```json
"{ "Data": { "DeletedFiles": 0, "DeletedFolders": 0, "ModifiedFiles": 0, "ExaminedFiles": 15399, "OpenedFiles": 1861, "AddedFiles": 1861, "SizeOfModifiedFiles": 0, "SizeOfAddedFiles": 13450481, "SizeOfExaminedFiles": 11086692615, "SizeOfOpenedFiles": 13450481, "NotProcessedFiles": 0, "AddedFolders": 419, "TooLargeFiles": 0, "FilesWithError": 0, "ModifiedFolders": 0, "ModifiedSymlinks": 0, "AddedSymlinks": 0, "DeletedSymlinks": 0, "PartialBackup": false, "Dryrun": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "EndTime": "2025-04-21T23:46:38.3568274Z", "BeginTime": "2025-04-21T23:45:46.9712217Z", "Duration": "00:00:51.3856057", "WarningsActualLength": 0, "ErrorsActualLength": 0, "BackendStatistics": { "BytesUploaded": 8290314, "BytesDownloaded": 53550393, "KnownFileSize": 9920312634, "LastBackupDate": "2025-04-22T00:45:46+01:00", "BackupListCount": 6, "ReportedQuotaError": false, "ReportedQuotaWarning": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "BeginTime": "2025-04-21T23:45:46.9712252Z", "Duration": "00:00:00", "WarningsActualLength": 0, "ErrorsActualLength": 0 } }, "Extra": { "OperationName": "Backup", "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", "machine-name": "WSJ-SER5", "backup-name": "WSJ-SER5 Local files", "backup-id": "DB-2" } } "
```

isso gerou um App Blueprint, que eu então modifiquei levemente (como abaixo) antes de clicar em **Prototype this App**:

![appblueprint](/img/app-blueprint.png)

Mais tarde, usei estes prompts para ajustar e refinar o design e o comportamento:

> remova o botão "Ver detalhes" da página de visão geral do dashboard e o link no Nome, se o usuário clicar em qualquer lugar na linha, ele mostrará a Página de detalhes.

> ao apresentar tamanhos em bytes, use uma escala automática (KB, MB, GB, TB).

> na Página de detalhes, mova o gráfico para depois da tabela. Altere a cor do gráfico de barras para alguma outra cor compatível com temas Claro e Escuro.

> na Página de detalhes, reduza o número de linhas para apresentar 5 backups por página.

> na visão geral do dashboard, coloque um resumo no topo com o Número de máquinas no banco de dados, número total de backups de Todos os backups, o Tam. total enviado de Todos os backups e Arm. total utilizado por todas as máquinas. Inclua ícones para facilitar a visualização.

> por favor, persista o tema selecionado pelo usuário. Além disso, adicione algumas margens laterais e faça com que a UI use 90% da largura disponível.

> no cabeçalho do cartão de detalhes da máquina, inclua um resumo com o total de backups armazenados para esta máquina, uma estatística do status do backup, o número de avisos e erros do último backup, a duração média em hh:mm:ss, o tamanho total enviado de todos os backups e o Arm. usado com base nas Informações do backup recebidas.

> torne o resumo menor e mais compacto para reduzir o espaço ocupado.

> ao apresentar a Data do últ. backup, mostre na mesma célula, em uma fonte cinza pequena, há quanto tempo o backup ocorreu (por exemplo, x minutos atrás, x horas atrás, x dias atrás, x semanas atrás, x meses atrás, x anos atrás).

> na visão geral do painel, coloque a Data do últ. backup antes do Status do últ. backup

Após iterar por esses prompts, o Firebase gerou o protótipo conforme mostrado nas capturas de tela abaixo:

![protótipo](/img/screen-prototype.png)

![detalhes-do-protótipo](/img/screen-prototype-detail.png)

:::note
Um ponto interessante foi que, desde a primeira interação, o Firebase Studio gerou dados aleatórios para preencher as páginas/gráficos, fazendo com que o protótipo funcionasse como uma aplicação real.
:::

Após concluir o protótipo inicial, acessei o código-fonte clicando no botão `</>` na interface. Em seguida, usei a extensão do Git para exportar o código e enviá-lo para um repositório privado no [GitHub](https://www.github.com).

# Backend {/* #backend */}

## Configuração {/* #setup */}

Baixei o código do GitHub (usando o comando `git clone`) para uma pasta local (no meu caso, um Raspberry Pi 5 rodando Linux) e instalei as dependências Node.js, npm e pnpm. Veja mais detalhes em [DEVELOPMENT.md](../development/setup.md).

Configurei o Cursor para acessar a pasta de código a partir da minha máquina Windows usando uma conexão SSH.

Copiei uma amostra do JSON enviado pelo duplicati para um arquivo (veja o documento [sample backup report](../api-reference/database-values)), limpando alguns campos indesejados.

## Implementação {/* #implementation */}

Usei um prompt inicial para começar a implementação, focando em persistência, correções e novos recursos. Foi um processo longo, mas muito interessante.

### Usando IA para gerar o prompt {/* #using-ai-to-generate-the-prompt */}

Eu criei um prompt detalhado usando o Cursor Chat (modo **Manual**, modelo **Auto**):

> melhore este texto como um prompt para a ferramenta cursor ai para gerar a implementação de um protótipo de aplicação:
> 
> por favor, crie um plano para gerar a implementação completa de um protótipo de aplicação Next.js a partir desta base de código. Sua implementação deve analisar minuciosamente a base de código fornecida para manter a estética visual, a experiência do usuário e o fluxo de navegação exatos. Para armazenamento de dados, utilize SQLite3. Gere o banco de dados e preencha-o usando a estrutura e o conteúdo encontrados no documento [sample backup report](../api-reference/database-values), garantindo que cada campo do JSON seja totalmente integrado e persistido.

A IA gerou o seguinte prompt:

>Crie um plano de implementação abrangente para um protótipo de aplicação Next.js com os seguintes requisitos:
>
>1. Stack técnica:
>   - Next.js 14+ com App Router
>   - TypeScript para segurança de tipos
>   - SQLite3 para persistência de dados
>   - TailwindCSS para estilização
>   - React Server Components onde apropriado
>   - Componentes de cliente para elementos interativos
>
>2. Design de banco de dados:
>   - Analise o documento de relatório de backup de exemplo para criar um esquema SQLite ideal
>   - Projete tabelas para armazenar com eficiência todos os dados de backup
>   - Inclua índices para consultas comuns
>   - Implemente validação de dados e segurança de tipos
>
>3. Estrutura da aplicação:
>   - Implemente a UI/UX exata da base de código fornecida
>   - Crie componentes reutilizáveis para elementos comuns
>   - Configure o roteamento adequado usando o App Router
>   - Implemente layouts responsivos
>   - Adicione suporte ao tema Escuro/Claro
>
>4. Funcionalidades principais:
>   - Dashboard visão geral com tabela de status do Servidor
>   - Visualização detalhada da máquina com Histórico de backup
>   - Visualização de dados usando gráficos
>   - Atualizações de status de backup em tempo real
>   - Tratamento de Erros e estados de carregamento adequados
>
>5. Gerenciamento de dados:
>   - Crie rotas de API para operações de dados
>   - Implemente estratégias eficientes de busca de dados
>   - Adicione validação de dados adequada
>   - Inclua tratamento de erros para operações de banco de dados
>
>Por favor, forneça um plano de implementação detalhado que cubra todos esses aspectos, mantendo o design visual e a experiência do Usuário existentes.

Copiei o prompt gerado para a área de transferência.

### Inicie a jornada de implementação {/* #start-the-implementation-journey */}

Eu criei um novo chat clicando no botão **+**, mudei para o modo **Agent** e colei o prompt usando Ctrl+Shift+V (como texto).

Após o plano ser gerado, digitei `please, implement this plan` no chat para iniciar a implementação.

:::note
Incluí apenas o ponto de partida, já que não gravei todos os prompts usados. Foram muitos.
:::

# Notas {/* #notes */}

- Alguns modelos podem ficar presos ao corrigir bugs. "claude-3.5" e "claude-4" geralmente são melhores, mas às vezes você precisa tentar outro modelo (GPT, Gemini, etc.).
Para bugs ou Erros complexos, use um prompt para analisar as possíveis causas do erro em vez de simplesmente pedir para corrigir.
- Ao fazer modificações complexas, use um prompt para criar um plano e, em seguida, peça ao agente de IA para implementá-lo. Isso sempre funciona melhor.
- Seja específico ao alterar o código-fonte. Se possível, selecione a parte relevante do código no editor e pressione Ctrl+L para incluí-la no chat como contexto.
- Inclua também uma referência ao arquivo que você está mencionando no chat para ajudar o agente de IA a focar na parte relevante do código e evitar fazer alterações em outras partes.
- Tenho a tendência de antropomorfizar o agente de IA, dado que ele usa persistentemente "nós", "nosso código" e "gostaria que eu...". Isso também é para melhorar minhas chances de sobrevivência caso (ou [quando](https://ai-2027.com/)) a Skynet se torne senciente e o Exterminador seja inventado.
- Às vezes, use [Gemini](https://gemini.google.com/app), [Deepseek](https://chat.deepseek.com/), [ChatGPT](https://chat.openai.com/), [Manus](https://manus.im/app),... para gerar prompts com instruções melhores para o agente de IA.
