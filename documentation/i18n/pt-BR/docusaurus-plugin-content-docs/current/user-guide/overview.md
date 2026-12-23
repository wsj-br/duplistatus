# Visão geral {/* #overview */}

Bem-vindo ao guia do usuário do duplistatus. Este documento abrangente fornece instruções detalhadas para usar o duplistatus para monitorar e gerenciar suas operações de backup do duplicati em vários servidores.

## O que é o duplistatus? {/* #what-is-duplistatus */}

O duplistatus é um painel de monitoramento poderoso projetado especificamente para sistemas de backup do duplicati. Ele oferece:

- Monitoramento centralizado de vários servidores duplicati a partir de uma única interface
- Rastreamento de status em tempo real de todas as operações de backup
- Detecção automatizada de backups atrasados com alertas configuráveis
- Métricas abrangentes e visualização do desempenho do backup
- Sistema de notificação flexível via NTFY e e-mail
- [Grupos de servidores](settings/server-groups-settings.md) para o painel, acesso de usuário, e-mail de grupo e um Resumo diário separado
- Recursos opcionais de [configuração de segurança](../installation/security-configuration.md)
- Suporte a vários idiomas (inglês, francês, alemão, espanhol, português do Brasil, hindi e chinês simplificado).

## Instalação {/* #installation */}

Para pré-requisitos e instruções detalhadas de instalação, consulte o [Guia de instalação](../installation/installation.md).

## Acessando o painel {/* #accessing-the-dashboard */}

Após a instalação bem-sucedida, acesse a interface web do duplistatus seguindo estas etapas:

1. Abra seu navegador web preferido
2. Navegue até `http://your-server-ip:9666`
   - Substitua `your-server-ip` pelo endereço IP ou Nome de host real do seu servidor duplistatus
   - A Porta padrão é `9666`
3. Você verá uma página de login.

Use estas credenciais para o primeiro uso (ou após uma atualização de versões anteriores à 0.9.x):
    - Nome de usuário: `admin`
    - Senha: `Duplistatus09`

Selecione o Idioma da interface do usuário no canto superior direito <IconButton icon="lucide:languages" label="Idioma" />, ou em <IconButton icon="lucide:user" label="Nome de usuário" /> após o login (veja abaixo).

Um login bem-sucedido inicia uma sessão que expira após 90 dias. Reiniciar uma instância de produção ou restaurar seu banco de dados limpa as sessões, portanto, você precisará entrar novamente. **Lembrar-me** armazena apenas o nome de usuário no navegador.

4. Após o login, o painel principal será exibido automaticamente (sem dados no primeiro uso)

## Visão geral da interface do usuário {/* #user-interface-overview */}

O duplistatus fornece um painel intuitivo para monitorar as operações de backup do duplicati em toda a sua infraestrutura.

![Visão geral do painel](../assets/screen-main-dashboard-card-mode.png)

A interface do usuário é organizada em várias seções principais para fornecer uma experiência de monitoramento clara e abrangente:

1. [Barra de ferramentas do aplicativo](#application-toolbar): Acesso rápido a funções e configurações essenciais
2. [Resumo do painel](dashboard.md#dashboard-summary): Estatísticas de visão geral para todos os servidores monitorados
3. Visão geral dos Servidores: [Layout de cartões](dashboard.md#cards-layout) ou [layout de tabela](dashboard.md#table-layout) mostrando o status mais recente de todos os backups, incluindo a [Versão do servidor duplicati](dashboard.md#duplicati-server-version) do último log de backup recebido
4. [Detalhes do atraso](dashboard.md#overdue-details): Avisos visuais para backups atrasados com informações detalhadas ao passar o mouse
5. [Versões de backup disponíveis](dashboard.md#available-backup-versions): Clique no ícone azul para ver as versões de backup disponíveis no destino
6. [Métricas de backup](backup-metrics.md): Gráficos interativos exibindo o desempenho do backup ao longo do tempo
7. [Detalhes do servidor](server-details.md): Lista abrangente de backups registrados para servidores específicos, incluindo estatísticas detalhadas
8. [Detalhes do backup](server-details.md#backup-details): Informações detalhadas para backups individuais, incluindo logs de execução, Avisos e Erros

## Barra de ferramentas do aplicativo {/* #application-toolbar */}

A barra de ferramentas do aplicativo oferece acesso conveniente a funções e configurações principais, organizadas para um fluxo de trabalho eficiente.

![Barra de ferramentas do aplicativo](../assets/duplistatus_toolbar.svg)

<table>
  <thead>
    <tr>
      <th style={{whiteSpace: 'nowrap'}}>Botão</th>
      <th>Descrição</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton label="Todos os servidores visíveis" /></td>
      <td>Filtre servidores por grupo de servidores. Consulte [Grupos de servidores](settings/server-groups-settings.md). <br/> _Não visível se nenhum grupo de servidores estiver configurado ou se todos os grupos estiverem vazios._</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:search" /> &nbsp; Filtrar</td>
      <td>Pesquise e filtre servidores por ID, URL ou nome do trabalho de backup.</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:rotate-ccw" /> &nbsp; Atualizar tela</td>
      <td>Execute uma atualização manual imediata da tela de todos os dados</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton label="Atualização automática" /></td>
      <td>Ative ou desative a funcionalidade de atualização automática. Configure em [Configurações de exibição](settings/display-settings.md) <br/> _Clique com o botão direito_ para abrir a página de Configurações de exibição</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="ntfy.svg" /> &nbsp; Abrir NTFY</td>
      <td>Abra o servidor NTFY configurado para o seu tópico de notificação. <br/> _Clique com o botão direito_ para exibir um código QR para configurar seu dispositivo para receber notificações do duplistatus.</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> &nbsp; [Configuração do duplicati](duplicati-configuration.md)</td>
      <td>Abra a interface web do servidor Duplicati selecionado <br/> _Clique com o botão direito_ para abrir a interface legada do Duplicati (`/ngax`) em uma nova guia</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:download" href="collect-backup-logs" /> &nbsp; [Coletar logs](collect-backup-logs.md)</td>
      <td>Conecte-se aos servidores Duplicati e recupere logs de backup <br/> _Clique com o botão direito_ para coletar logs de todos os servidores configurados</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:siren" tone="alert" href="delivery-failures" /> &nbsp; [Falhas de entrega](delivery-failures.md)</td>
      <td>Exibido para administradores quando a entrega por e-mail ou ntfy falha. Se nenhuma falha for registrada, o botão fica oculto. Consulte [Falhas de entrega](delivery-failures.md).</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:settings" href="settings/backup-notifications-settings" /> &nbsp; [Configurações](settings/backup-notifications-settings.md)</td>
      <td>Configure notificações, monitoramento, servidor SMTP e modelos de notificação</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:user" label="nome de usuário" /></td>
      <td>Exibe o usuário conectado, tipo de usuário (**Admin**, **Usuário**), clique para o menu do usuário (inclui seleção de idioma). Veja mais em [Gerenciamento de usuários](settings/user-management-settings.md)</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:book-open-text" href="overview" /> &nbsp; Guia do usuário</td>
      <td>Abra o [Guia do usuário](overview.md) na seção relevante para a página que você está visualizando no momento. A dica de ferramenta mostra "Ajuda para [Nome da página]" para indicar qual documentação será aberta.</td>
    </tr>
  </tbody>
</table>

### Menu do Usuário {/* #user-menu */}

Clicar no botão de usuário abre um menu suspenso com opções específicas do usuário. As opções do menu diferem dependendo se você está conectado como administrador ou como um usuário comum. Ambas as funções podem alterar o idioma da interface através do submenu **Idioma**. O idioma selecionado é Salvo na conta conectada (não como uma configuração de Sistema), portanto, contas diferentes podem manter idiomas diferentes e a escolha segue o usuário para outro navegador. Idiomas suportados: inglês, francês, alemão, espanhol, português do Brasil, hindi e chinês simplificado.

<table>
  <tr>
    <th>Admin</th>
    <th>Usuário comum</th>
  </tr>
  <tr>
    <td style={{verticalAlign: 'top'}}>![Menu do Usuário - Admin](../assets/screen-user-menu-admin.png)</td>
    <td style={{verticalAlign: 'top'}}>![Menu do Usuário - Usuário](../assets/screen-user-menu-user.png)</td>
  </tr>
</table>

## Configuração essencial {/* #essential-configuration */}

1. Configure seus [servidores duplicati](../installation/duplicati-server-configuration.md) para enviar mensagens de log de backup para o duplistatus (obrigatório). Os administradores podem fazer isso em [Configurações → Servidores](settings/server-settings.md) com [**Configurar novo servidor**](settings/server-settings.md#set-up-new-server).
2. Coletar logs de backup iniciais – **Configurar novo servidor** pode coletá-los imediatamente. Você também pode usar [Coletar logs de backup](collect-backup-logs.md) para preencher o banco de dados com dados históricos de backup de todos os seus servidores duplicati. Isso também atualiza automaticamente os intervalos de Monitoramento de backup com base na configuração de cada servidor.
3. Configurar definições do servidor – configure aliases e notas do servidor em [Configurações → Servidor](settings/server-settings.md) para tornar seu painel mais informativo.
4. Configurar definições do NTFY – configure Notificações via NTFY em [Configurações → NTFY](settings/ntfy-settings.md).
5. Configurar configurações de e-mail – configure notificações por e-mail em [Configurações → E-mail](settings/email-settings.md).
6. Configurar notificações de backup – configure notificações por backup ou por servidor em [Configurações → Notificações de backup](settings/backup-notifications-settings.md).
7. Opcionalmente, restrinja o acesso – crie [Chaves de API](settings/api-keys-settings.md) e/ou [listas de permissão de IP](settings/ip-allowlist-settings.md) se você quiser proteger `/api/upload` e a interface de administração. Ambas estão como Desativado por Padrão.

<br/>

:::info[IMPORTANTE]
Lembre-se de configurar os Servidores duplicati para enviar logs de backup para o duplistatus, conforme descrito na seção [Configuração do duplicati](../installation/duplicati-server-configuration.md).
:::

<br/>

:::note
 Todos os nomes de produtos, logotipos e marcas registradas são propriedade de seus respectivos proprietários. Ícones e nomes são usados apenas para fins de identificação e não implicam endosso.
:::

<small>

> **Nota sobre traduções da interface e documentação:** Todos os idiomas da interface e da documentação, exceto o inglês (Reino Unido), foram traduzidos com IA usando [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/); a redação pode estar imprecisa ou conter Erros.

</small>
