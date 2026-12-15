# Métricas de Backup {/* #backup-metrics */}

Um gráfico das métricas de backup ao longo do tempo é exibido tanto no painel (exibição em tabela) quanto na página de detalhes do servidor.

- **Painel**: o gráfico mostra o número total de backups registrados no banco de dados **duplistatus**. Se você usar o layout de Cards, poderá selecionar um servidor para ver suas métricas consolidadas (quando o painel lateral estiver exibindo métricas).
- **Página de Detalhes do Servidor**: o gráfico mostra as métricas para o servidor selecionado (para todos os seus backups) ou para um único backup específico.

![Métricas de Backup](../assets/screen-metrics.png)

## Controles de Gráfico Integrados {/* #inline-chart-controls */}

Controles de acesso rápido estão disponíveis diretamente nos cabeçalhos do painel de gráficos para facilitar a configuração sem precisar navegar até as Configurações de exibição:

### Seletor de Intervalo de Tempo {/* #time-range-selector */}

Botões tipo pílula aparecem no cabeçalho do gráfico para seleção rápida de intervalo de tempo: **1W | 2W | 1M | 3M**

- **1W**: Últimos 7 dias (janela móvel)
- **2W**: Últimos 14 dias (janela móvel)
- **1M**: Últimos 30 dias (janela móvel, Padrão)
- **3M**: Últimos 90 dias (janela móvel)

As alterações feitas aqui são sincronizadas com suas Configurações de exibição, para que sua preferência seja lembrada após a atualização da página.

### Alternador de Estilo do Gráfico {/* #chart-style-toggle */}

Um botão de alternância no cabeçalho do gráfico permite alternar entre:

- **Linhas suaves**: Exibir pontos de dados conectados com curvas suaves
- **Gráfico de barras**: Exibir dados como barras discretas para cada período de tempo

Ambos os modos usam agregação por intervalo de tempo para uma exibição ideal. Períodos vazios no modo de barra não renderizam nenhuma barra. Sua preferência persiste após a atualização da página e é sincronizada com as Configurações de exibição.

## Consolidação de Dados do Gráfico {/* #chart-data-consolidation */}

Quando vários backups ocorrem no mesmo dia, o **duplistatus** consolida os dados antes de exibi-los nos gráficos:

- **SUM**: Usado para métricas cumulativas (Duração, Contagem de arquivos, Tam. do arquivo, Tam. enviado)
- **LAST**: Usado para Tam. do Arm. (o valor mais recente do dia)
- **MAX**: Usado para Versões disponíveis (a contagem mais alta do dia)

Essa consolidação ocorre antes da aplicação do agrupamento por tempo, garantindo métricas agregadas precisas. Por exemplo, dois backups em 12/05/26 produzirão um ponto de dados consolidado no gráfico.

## Definições de Métricas {/* #metric-definitions */}

- **Tam. enviado**: Quantidade total de dados enviados/transmitidos durante os backups do servidor Duplicati para o destino (armazenamento local, FTP, provedor de nuvem, ...) por dia.
- **Duração**: A duração total de todos os backups recebidos por dia em HH:MM.
- **Contagem de arquivos**: A soma do contador de contagem de arquivos recebido para todos os backups por dia.
- **Tam. do arquivo**: A soma do tamanho do arquivo relatado pelo servidor Duplicati para todos os backups recebidos por dia.
- **Tam. do Arm.**: A soma do Arm. usado no destino de backup relatado pelo servidor duplicati por dia.
- **Versões disponíveis**: A soma de todos os backups disponíveis para Todos os backups por dia.

:::note
Você pode usar o controle [Configurações de exibição](settings/display-settings.md) para Configurar o intervalo de tempo do gráfico.
:::
