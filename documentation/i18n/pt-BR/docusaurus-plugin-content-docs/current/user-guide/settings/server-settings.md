# Servidor {/* #server */}

Use esta página para dar um Alias a cada servidor, adicionar uma Nota descrevendo-o e definir o endereço web da sua interface duplicati.

Os administradores também podem clicar em [**Configurar novo servidor**](#set-up-new-server), ao lado de **Gerenciar grupos de servidores**, para se conectarem a um servidor Duplicati, aplicar as configurações de relatório HTTP e, opcionalmente, coletar seus logs de Backup existentes.

![configurações do servidor](../../assets/screen-settings-server.png)

| Configuração                    | Descrição                                                                                                                                                                                  |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Server Name**                 | O Nome do servidor configurado no duplicati. Um ícone <IIcon2 icon="lucide:key-round" color="#42A5F5"/> aparece quando uma Senha é definida para o servidor. O nome vem do `--machine-name` relatado nos logs de backup e é atualizado sempre que ele muda no duplicati; [coletar logs de backup](../collect-backup-logs.md#how-the-collection-process-works) não renomeia um servidor existente. Se dois servidores relatarem o mesmo nome, o último é armazenado com um sufixo numérico (por exemplo, `oc-micro (2)`). Para alterar como um servidor é exibido, defina um **Alias**. |
| **Alias**                       | Um nome amigável e legível por humanos para o servidor. Passar o mouse sobre um alias exibe o Nome do servidor. Onde for útil para evitar confusão, ambos são exibidos como **Alias (Nome do servidor)**.                     |
| **Note**                        | Texto livre descrevendo o servidor, como seu propósito ou localização. Quando definido, é exibido ao lado do Nome do servidor ou Alias.                                                               |
| **Version**                     | A Versão do duplicati do log de backup mais recente, com a mesma cor e dica de ferramenta que no [painel](../dashboard.md#duplicati-server-version). Texto atenuado significa que a versão é Atual ou Desconhecido; amarelo significa que está desatualizada. |
| **Web Interface Address (URL)** | O Endereço da interface web (URL) do servidor duplicati. URLs `HTTP` e `HTTPS` são suportadas.                                                                                                 |
| **Status**                      | O resultado do último teste de conexão ou coleta de logs de backup.                                                                                                                             |
| **Actions**                     | Testar a conexão, abrir a interface do duplicati, coletar logs de backup ou definir uma Senha. Veja [Ações disponíveis para cada servidor](#available-actions-for-each-server).                       |

<br/>

:::note
Se o Endereço da interface web (URL) não estiver definido, o botão <SvgIcon svgFilename="duplicati_logo.svg" /> 
fica Desabilitado em todas as páginas, e o servidor não é listado em [Configuração do duplicati](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/>.
:::

<br/>

## Configurar novo servidor {/* #set-up-new-server */}

Os administradores podem conectar o **duplistatus** a um servidor Duplicati diretamente nesta página. Clique em **Configurar novo servidor** ao lado de **Gerenciar grupos de servidores**. O botão também é exibido quando nenhum servidor está registrado ainda, e o painel vazio tem links para aqui. Você pode usar a mesma caixa de diálogo para atualizar as configurações de relatório de um servidor que já está registrado.

![Configurar novo servidor](../../assets/screen-setup-server-modal.png)

1. Em **Selecionar servidor**, mantenha **+ Novo servidor** ou escolha um servidor registrado para atualizar suas configurações de relatório.
2. Insira o **Nome de host** (nome ou endereço IP) e a **Porta** (padrão `8200`) do Duplicati.
3. Insira a **Senha** do Duplicati. Para um servidor registrado que já possui uma senha armazenada, deixe este campo vazio, a menos que a senha tenha sido alterada.
4. Verifique a **URL do duplistatus**. O padrão é o endereço `/api/upload` deste servidor **duplistatus**, e o Duplicati deve conseguir acessá-lo. Se [Chaves de API](api-keys-settings.md) forem necessárias, anexe `?api_key=` seguido de uma chave de escopo de upload.
5. Opcionalmente, altere **Máximo de linhas de log** (Padrão `500`). Insira `0` para nenhum limite.
6. Mantenha **Coletar logs de backup agora** Ativado para importar o Histórico de backup imediatamente.
7. Clique em **Configurar servidor**.

**duplistatus** então se conecta ao duplicati, grava as opções de relatório HTTP que correspondem à sua versão do duplicati e registra o servidor. Ele define `--send-http-log-level=Information` e `--allow-paths-in-log-messages=True`, e configura o relatório JSON com `--send-http-json-urls` ou `--send-http-url`. Se você preferir aplicar essas opções manualmente, consulte [Duplicati Server Configuration](../../installation/duplicati-server-configuration.md).

No duplicati 2.4 e posterior, uma instalação nova pode ainda não ter uma `machine-id`. Nesse caso, **Configurar novo servidor** registra o servidor sob o nome de máquina reportado e substitui esse ID temporário quando o primeiro relatório de backup chega. Consulte [Coletar logs de backup](../collect-backup-logs.md#troubleshooting-collection-issues).

## Grupos de servidores {/* #server-groups */}

Assim que pelo menos um grupo contiver um servidor, a lista é exibida nos mesmos grupos recolhíveis que o Monitoramento de backup. Até lá, é uma lista simples. **Gerenciar grupos de servidores**, ao lado de **Coletar Tudo**, abre [Server Groups](server-groups-settings.md).

Novos servidores começam sem grupo, a menos que seu primeiro relatório chegue por meio de uma [chave de upload com escopo de grupo](api-keys-settings.md); nesse caso, eles são adicionados diretamente a esse grupo. Se um servidor for registrado primeiro por meio de **Coletar logs de backup**, atribua-o ao grupo antes de usar a chave de upload desse grupo. Você também pode [filtrar o painel por grupo](../dashboard.md#server-filtering).

## Ações disponíveis para cada servidor {/* #available-actions-for-each-server */}

| Botão | Descrição |
|:------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="Testar"/> | Testar a conexão com o servidor duplicati. |
| <SvgButton svgFilename="duplicati_logo.svg" />                                                              | Abrir a interface web do servidor duplicati em uma nova aba do navegador.         |
| <IconButton icon="lucide:download" />                                                                       | Coletar logs de backup do servidor duplicati.                          |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; ou <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Definir ou alterar a senha usada para coletar logs de backup. O ícone de chave é exibido quando uma senha é definida. |

<br/>

:::info[IMPORTANTE]

Por segurança, você só pode:
- Definir uma Nova senha para o servidor
- Remover (Excluir) a senha existente

A senha é armazenada criptografada no banco de dados e nunca é exibida na interface do usuário.
:::

<br/>

## Ações disponíveis para todos os servidores {/* #available-actions-for-all-servers */}

| Botão | Descrição |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Salvar alterações" /> | Salvar suas alterações nas configurações do servidor. |
| <IconButton icon="lucide:fast-forward" label="Testar todos"/>  | Testar a conexão com todos os servidores duplicati.   |
| <IconButton icon="lucide:import" label="Coletar Tudo (Número)"/> | Coletar logs de backup de todos os servidores duplicati. O Número mostra quantos servidores serão coletados. |
| <IconButton icon="lucide:server-plus" label="Configurar novo servidor"/> | Conectar a um servidor duplicati, aplicar as configurações de relatório HTTP e, opcionalmente, coletar logs de backup. Disponível apenas para administradores. Consulte [Configurar novo servidor](#set-up-new-server). |
| <IconButton icon="lucide:folder-tree" label="Gerenciar grupos de servidores"/> | Abrir [Server Groups](server-groups-settings.md). Disponível apenas para administradores. |

<br/>
