# Configuração do duplicati {/* #duplicati-configuration */}

O botão <SvgButton svgFilename="duplicati_logo.svg" /> na [Barra de Ferramentas do Aplicativo](overview.md#application-toolbar) abre a interface web do servidor duplicati em uma nova guia.

Você pode selecionar um servidor na lista suspensa. Se você já tiver selecionado um servidor (clicando em seu cartão) ou estiver visualizando seus Detalhes, o botão abrirá diretamente a Configuração do duplicati daquele servidor específico.

![Configuração do duplicati](../assets/screen-duplicati-configuration.png)

- A lista de servidores exibirá o **Nome do servidor** ou **Alias do servidor (Nome do servidor)**.
- Os Endereços do servidor são configurados em [Configurações → Servidor](settings/server-settings.md).
- O aplicativo salva automaticamente a URL de um servidor quando você usa o recurso <IconButton icon="lucide:download" height="16" href="collect-backup-logs" /> [Coletar logs de backup](collect-backup-logs.md).
- Os servidores não aparecerão na lista de servidores se o endereço deles não tiver sido configurado.

## Acessando a interface antiga do duplicati {/* #accessing-the-old-duplicati-ui */}

Se você encontrar problemas de login com a nova interface web do duplicati (`/ngclient/`), você pode clicar com o botão direito no botão <SvgButton svgFilename="duplicati_logo.svg" /> ou em qualquer item de servidor no popover de seleção de servidor para abrir a interface antiga do duplicati (`/ngax/`) em uma nova guia.

<br/><br/>

:::note
 Todos os nomes de produtos, logotipos e marcas registradas são propriedade de seus respectivos proprietários. Ícones e nomes são usados apenas para fins de identificação e não implicam endosso.
:::
