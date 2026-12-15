# Logs do aplicativo {/* #application-logs */}

O Visualizador de logs do aplicativo permite que administradores monitorem todos os logs do aplicativo em um só lugar, com filtragem, exportação e atualizações em tempo real diretamente da interface web.

![Visualizador de logs do aplicativo](../../assets/screen-settings-application-logs.png)

<br/>

## Ações disponíveis {/* #available-actions */}

| Botão                                                              | Descrição                                                                                         |
|:--------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:refresh-cw" label="Atualizar" />            | Recarrega manualmente os logs do arquivo selecionado. Exibe um ícone de carregamento durante a atualização e redefine o rastreamento para detecção de novas linhas. |
| <IconButton icon="lucide:copy" label="Copiar para a área de transferência" />         | Copiar todas as linhas de log filtradas para sua área de transferência. Respeita o filtro de pesquisa atual. Útil para compartilhamento rápido ou colagem em outras ferramentas. |
| <IconButton icon="lucide:download" label="Exportar" />               | Download de logs como um arquivo de texto. Exporta da versão do arquivo selecionada no momento e aplica o filtro de pesquisa atual (se houver). Formato do nome do arquivo: `duplistatus-logs-YYYY-MM-DD.txt` (data no formato ISO). |
| <IconButton icon="lucide:arrow-down-from-line" />                   | Pula rapidamente para o início dos logs exibidos. Útil quando a Rolagem automática está Desabilitado ou ao navegar por arquivos de log longos. |
| <IconButton icon="lucide:arrow-down-to-line" />                    | Pula rapidamente para o final dos logs exibidos. Útil quando a Rolagem automática está Desabilitado ou ao navegar por arquivos de log longos. |

<br/>

## Controles e filtros {/* #controls-and-filters */}

| Controle | Descrição |
|:--------|:-----------|
| **Versão do arquivo** | Selecione qual arquivo de log visualizar: **Atual** (arquivo ativo) ou arquivos rotacionados (`.1`, `.2`, etc., onde números maiores são mais antigos). |
| **Linhas para exibir** | Exibe as **100**, **500**, **1000** (Padrão), **5000** ou **10000** linhas mais recentes do arquivo selecionado. |
| **Rolagem automática** | Quando Habilitado (Padrão para o arquivo atual), rola automaticamente para novas entradas de log e atualiza a cada 2 segundos. Funciona apenas para a versão do arquivo **Atual**. |
| **Pesquisar** | Filtra linhas de log por texto (não diferencia maiúsculas de minúsculas). Os filtros são aplicados às linhas exibidas atualmente. |

<br/>

O cabeçalho de exibição de log mostra a contagem de linhas filtradas, o total de linhas, o Tam. do arquivo e o Data/Hora da última modificação.

<br/>
