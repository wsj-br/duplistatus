# Servidor {/* #server */}

Você pode configurar um nome alternativo (Alias) para seus servidores, uma nota para descrever sua função e os endereços web de seus servidores duplicati aqui.

![configurações do servidor](../../assets/screen-settings-server.png)

| Configuração                         | Descrição                                                                                                                                                                                  |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Nome do servidor**                 | Nome do servidor configurado no servidor duplicati. Um <IIcon2 icon="lucide:key-round" color="#42A5F5"/> aparecerá se uma senha estiver definida para o servidor. O nome segue o `--machine-name` relatado nos logs de backup e é atualizado quando alterado no duplicati; [coletar logs de backup](../collect-backup-logs.md#how-the-collection-process-works) não renomeia um servidor existente. Quando dois servidores relatam o mesmo nome, o último é armazenado com um sufixo numérico (por exemplo, `oc-micro (2)`). Use o **Alias** para alterar como o servidor é exibido. |
| **Alias**                       | Um apelido ou nome legível por humanos do seu servidor. Ao passar o mouse sobre um alias, ele mostrará seu nome; em alguns casos, para maior clareza, ele exibirá o alias e o nome entre colchetes. |
| **Nota**                        | Texto livre para descrever a funcionalidade do servidor, local de instalação ou qualquer outra informação. Quando configurado, será exibido ao lado do nome ou alias do servidor.                 |
| **Versão**                     | A versão do duplicati do log de backup mais recente, com a mesma cor e dica de ferramenta do [painel](../dashboard.md#duplicati-server-version). Texto atenuado é atual ou indisponível; amarelo de aviso está desatualizado. |
| **Endereço da interface web (URL)** | Configure a URL para acessar a interface do usuário do servidor duplicati. URLs `HTTP` e `HTTPS` são suportadas.                                                                                           |
| **Status**                      | Exibe os resultados do teste ou da coleta de logs de backup                                                                                                                                              |
| **Ações**                     | Você pode testar, abrir a interface do duplicati, coletar logs e definir uma senha; veja abaixo para mais detalhes.                                                                                         |

<br/>
:::note
Se o Endereço da interface web (URL) não estiver configurado, o botão <SvgIcon svgFilename="duplicati_logo.svg" /> 
será desabilitado em todas as páginas e o servidor não será mostrado na lista de [Configuração do duplicati](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/>.
:::

<br/>

## Grupos de servidores {/* #server-groups */}

Quando pelo menos um grupo contém um servidor, a lista usa os mesmos grupos expansíveis do Monitoramento de backup. **Gerenciar grupos de servidores** fica ao lado de **Salvar alterações** e abre [Grupos de servidores](server-groups-settings.md). Até que um grupo contenha um servidor, a página permanece uma lista simples.

Servidores recém-descobertos começam como Sem grupo. O painel pode filtrar por esses grupos. Veja [Filtragem de servidor](../dashboard.md#server-filtering).

## Ações disponíveis para cada servidor {/* #available-actions-for-each-server */}

| Botão                                                                                                      | Descrição                                                             |
|:------------------------------------------------------------------------------------------------------------|:------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="Testar"/>                                                               | Testar a conexão com o servidor duplicati.                            |
| <SvgButton svgFilename="duplicati_logo.svg" />                                                              | Abrir a interface web do servidor duplicati em uma nova aba do navegador.         |
| <IconButton icon="lucide:download" />                                                                       | Coletar logs de backup do servidor duplicati.                          |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; ou <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Alterar ou definir uma senha para o servidor duplicati para coletar backups. |

<br/>

:::info[IMPORTANTE]

Para proteger sua segurança, você só pode realizar as seguintes ações:
- Definir uma senha para o servidor
- Remover (excluir) a senha completamente
 
A senha é armazenada criptografada no banco de dados e nunca é exibida na interface do usuário.
:::

<br/>

## Ações disponíveis para todos os servidores {/* #available-actions-for-all-servers */}

| Botão                                                     | Descrição                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Salvar alterações" />                        | Salvar as alterações feitas nas configurações do servidor.   |
| <IconButton icon="lucide:fast-forward" label="Testar todos"/>  | Testar a conexão com todos os servidores duplicati.   |
| <IconButton icon="lucide:import" label="Coletar Tudo (#)"/> | Coletar logs de backup de todos os servidores duplicati. |

<br/>
