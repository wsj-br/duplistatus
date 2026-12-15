# Versões do duplicati {/* #duplicati-versions */}

Esta Página mostra as versões de lançamento mais recentes do duplicati armazenadas no cache do **duplistatus** e permite que administradores configurem com que frequência essas versões são atualizadas a partir do GitHub.

![Versões do duplicati](../../assets/screen-settings-duplicati-versions.png)

O cache é usado pelo [painel](../dashboard.md#duplicati-server-version) e pela página de [Servidores](server-settings.md) para colorir a versão de cada servidor e mostrar se ela está Atual ou desatualizada.

## Versões de canal mais recentes {/* #latest-channel-versions */}

A tabela lista a versão em cache mais recente para cada Canal do duplicati:

| Canal        | Descrição                                      |
|:---------------|:-------------------------------------------------|
| **Estável**     | Último lançamento estável                            |
| **Beta**       | Último lançamento beta                              |
| **Experimental** | Último lançamento experimental                    |
| **Canary**     | Último lançamento canary                            |

A Hora da última atualização bem-sucedida do GitHub é exibida acima da tabela. Se um Canal ainda não tiver sido encontrado, ou se o cache nunca tiver sido atualizado, a Página mostrará que a Versão está Indisponível.

Administradores podem clicar em **Atualizar agora** para buscar os lançamentos mais recentes imediatamente. Isso não requer que o serviço cron esteja em execução. Se o GitHub não puder ser alcançado, o **duplistatus** mantém o cache Anterior.

## Agendamento de verificação de versão {/* #version-check-schedule */}

**Mostrar versão no painel** ativa ou desativa o selo de versão na visualização de cartão do [painel](../dashboard.md#duplicati-server-version). A tabela do painel sempre exibe a coluna **Versão**. Ela está Ativado por Padrão e também está disponível em [Configurações de exibição](display-settings.md). Esta é uma preferência de exibição por Usuário.

Administradores podem escolher com que frequência o **duplistatus** Verificar o GitHub em busca de novos lançamentos do duplicati:

| Intervalo           | Execuções                                                         |
|:-------------------|:-------------------------------------------------------------|
| **Uma vez por dia**     | Uma vez no horário de início configurado                            |
| **A cada 12 horas** | No horário de início e 12 horas depois                         |
| **A cada 6 horas**  | No horário de início e a cada 6 horas depois disso               |

O horário de início é escolhido no fuso horário do seu navegador usando o mesmo controle de Hora compacto do Resumo diário. Escolha qualquer `HH:mm` Hora. O **duplistatus** armazena esse valor em UTC e o serviço cron executa a verificação em UTC.

Exemplos:

- Diário com hora de início às 06:00 é executado às 06:00.
- Diário com hora de início às 06:30 é executado às 06:30.
- A cada 12 horas com hora de início às 08:15 é executado às 08:15 e 20:15.
- A cada 6 horas com hora de início às 02:45 é executado às 02:45, 08:45, 14:45 e 20:45.

Na inicialização, o **duplistatus** também atualiza o cache se ele for mais antigo que o intervalo selecionado (24 horas, 12 horas ou 6 horas), inclusive em um novo banco de dados vazio. Falhas transitórias do GitHub, como HTTP 504, são tentadas novamente. Atualizações com Falha mantêm as últimas versões em cache.

Usuários comuns podem visualizar as versões em cache e o agendamento, e podem definir **Mostrar versão no painel** como Ativado ou Desativado. Apenas administradores podem alterar o intervalo, a Hora de início ou forçar uma atualização.

:::note
Alterar o agendamento grava uma entrada de `duplicati_version_check_updated` no [Log de auditoria](audit-logs-viewer.md). Atualizações do GitHub bem-sucedidas e com Falha são registradas como `duplicati_version_refresh` com um gatilho de `startup`, `cron` ou `manual`.
:::
