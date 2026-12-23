# Exibir {/* #display */}

Configurar a interface do usuário e as preferências de exibição. Essas escolhas são Salvo na conta conectada, portanto, elas acompanham o Usuário entre navegadores e permanecem definidas após o logout, após a limpeza dos dados do site e após a reinicialização do contêiner.

![Configurações de exibição](../../assets/screen-settings-display.png)

<br/>

| Configuração              | Descrição                                           | Valor padrão       |
|:--------------------------|:----------------------------------------------------|:-------------------|
| **Tamanho da tabela**     | Número de linhas por página na página de detalhes do servidor. | 5 linhas           |
| **Mostrar versão no painel** | Exibir ou ocultar a Versão do duplicati nos cartões do painel. A tabela do painel sempre mostra a coluna Versão. Também disponível em [Versões do duplicati](duplicati-versions.md). | Ativado |
| **Mostrar grupo no painel** | Exibir ou ocultar o nome do Grupo de servidores nos cartões do painel. O indicador permanece oculto quando nenhum grupo contém um servidor. | Ativado |
| **Tema**                  | Escolha claro, escuro ou corresponda à aparência do seu sistema operacional (prefere modo claro/escuro). | Seguir SO quando não definido |
| **Intervalo de tempo do gráfico** | Intervalo de tempo mostrado nos gráficos. Opções disponíveis: **1W** (últimos 7 dias), **2W** (últimos 14 dias), **1M** (últimos 30 dias), **3M** (últimos 90 dias). Você também pode alternar o intervalo de tempo diretamente nos cabeçalhos dos gráficos. | 1 mês              |
| **Estilo do gráfico**     | Escolha entre gráficos de linhas suaves ou visualização de Gráfico de barras. Ambos os modos usam agregação por intervalo de tempo para uma exibição ideal. Você também pode alternar diretamente nos cabeçalhos dos gráficos. | Linhas suaves      |
| **Local de formato**      | Selecione um local de formatação independente do seu Idioma da interface (416 locais suportados). Isso afeta como Data, Hora e Número são exibidos. Frases de tempo relativo (por exemplo, "em 2 horas") seguem o Local de formato, a menos que **Manter tempo relativo no idioma da interface** esteja habilitado. Uma visualização ao vivo inclui Data, Hora, Número e um exemplo de tempo relativo. Exemplo: Idioma da interface = Alemão, Local de formato = Inglês (Reino Unido) → Interface em alemão com formatos de data do Reino Unido. | Com base no local |
| **Manter tempo relativo no idioma da interface** | Quando habilitado, frases como "em 2 horas" seguem **Usuário → Idioma** em vez do Local de formato. Data, Hora e Número ainda usam o Local de formato. Desativado por padrão. | Desativado |
| **Intervalo de atualização automática** | Com que frequência as páginas são atualizadas automaticamente. | 1 minuto           |
| **Ordem de classificação dos cartões** | Como os cartões do painel são ordenados. | Nome do servidor (a-z) |
| **Por grupo primeiro**    | Quando ativado, os cartões permanecem na ordem do nome do grupo, com servidores Sem grupo por último, e a **Ordem de classificação dos cartões** é aplicada dentro de cada grupo. Quando desativado, a **Ordem de classificação dos cartões** é aplicada a toda a lista de cartões. | Ativado |
| **Início da semana**      | Configurar quando a semana começa.                   | Com base no local  |

<br/>

:::tip
**Acesso rápido**: Você pode acessar rapidamente esta página clicando com o botão direito no botão de atualização automática na barra de ferramentas do aplicativo.
:::
