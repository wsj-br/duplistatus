# NTFY {/* #ntfy */}

[NTFY](https://github.com/binwiederhier/ntfy) é um serviço de notificação simples que pode enviar notificações push para seu telefone ou desktop. Esta seção permite que você configure a conexão e a autenticação do seu servidor de notificação.

![Configurações do NTFY](../../assets/screen-settings-ntfy.png)

| Configuração          | Descrição                                                                                                                                   |
|:----------------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| **URL do NTFY**          | A URL do seu servidor NTFY (o padrão é o `https://ntfy.sh/` público).                                                                      |
| **Tópico NTFY**        | Um identificador exclusivo para suas notificações. O sistema gerará automaticamente um tópico aleatório se deixado em branco, ou você pode especificar o seu próprio. O link "ver este tópico" abre esse tópico na URL do NTFY acima. |
| **Token de Acesso NTFY** | Um token de acesso opcional para servidores NTFY autenticados. Deixe este campo em branco se o seu servidor não exigir autenticação.               |

<br/>

Um ícone <IIcon2 icon="lucide:message-square" color="green"/> verde ao lado de **NTFY** na barra lateral significa que suas configurações são válidas. Se o ícone estiver <IIcon2 icon="lucide:message-square" color="yellow"/> amarelo, suas configurações não são válidas.
Quando a configuração não for válida, as caixas de seleção do NTFY na guia [**Notificações de backup**](backup-notifications-settings.md) também ficarão esmaecidas.

## Ações disponíveis {/* #available-actions */}

| Botão                                                                | Descrição                                                                                                  |
|:----------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------|
| <IconButton label="Salvar Configurações" />                                  | Salvar quaisquer alterações feitas nas configurações do NTFY.                                                                  |
| <IconButton icon="lucide:send-horizontal" label="Enviar Teste"/> | Enviar uma mensagem de teste para o seu servidor NTFY para Verificar sua configuração.                                         |
| <IconButton icon="lucide:qr-code" label="Configure seu dispositivo"/>          | Exibir um código QR que permite que você configure rapidamente seu dispositivo móvel ou desktop para Notificações NTFY. |

Se uma entrega posterior do ntfy falhar, os administradores verão uma sirene vermelha na barra de ferramentas. Veja [Falhas de entrega](../delivery-failures.md).

## Configuração do dispositivo {/* #device-configuration */}

Você deve instalar o aplicativo NTFY no seu dispositivo antes de configurá-lo ([veja aqui](https://ntfy.sh/)). Clicar no botão <IconButton icon="lucide:qr-code" label="Configure seu dispositivo"/>, ou clicar com o botão direito no ícone <SvgButton svgFilename="ntfy.svg" /> na barra de ferramentas do aplicativo, exibirá um código QR. Escanear este código QR configurará automaticamente seu dispositivo com o Tópico NTFY correto para Notificações.

<br/>

<br/>

:::caution
Se você usar o servidor público **ntfy.sh** sem um token de acesso, qualquer pessoa com o nome do seu tópico pode visualizar suas
Notificações. 
 
Para fornecer um grau de privacidade, um tópico aleatório de 12 caracteres é gerado, oferecendo mais de
3 sextilhões (3.000.000.000.000.000.000.000) de combinações possíveis, tornando-o difícil de adivinhar.

Para maior segurança, considere usar [autenticação por token de acesso](https://docs.ntfy.sh/config/#access-tokens) e [listas de controle de acesso](https://docs.ntfy.sh/config/#access-control-list-acl) para proteger seus tópicos, ou [hospede seu próprio NTFY](https://docs.ntfy.sh/install/#docker) para controle total.

⚠️ **Você é responsável por proteger seus tópicos NTFY. Por favor, use este serviço a seu próprio critério.**
:::

<br/>
<br/>

:::note
 Todos os nomes de produtos, logotipos e marcas registradas são propriedade de seus respectivos proprietários. Ícones e nomes são usados apenas para fins de identificação e não implicam endosso.
:::
