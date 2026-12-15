# Visão geral {/* #overview */}

A página de Configurações oferece uma interface unificada para configurar todos os aspectos do **duplistatus**. Você pode acessá-la clicando no botão <IconButton icon="lucide:settings" /> **Configurações** na [Barra de ferramentas do aplicativo](../overview.md#application-toolbar). Nota que usuários comuns verão um menu simplificado com menos opções em comparação aos administradores.

## Visualização de administrador {/* #administrator-view */}

Os administradores veem todas as configurações disponíveis.

<table>
  <tr>
    <td>
      ![Barra lateral de configurações - Visualização de administrador](../../assets/screen-settings-left-panel-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Notificações</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Notificações de backup</a>: Configurar definições de notificação por backup</li>
            <li><a href="backup-monitoring-settings.md">Monitoramento de backup</a>: Configurar detecção e alertas de backup atrasado</li>
            <li><a href="daily-summary-settings.md">Resumo diário</a>: Instantâneo diário opcional que substitui e-mails para o destinatário padrão (destinos adicionais continuam)</li>
            <li><a href="notification-templates.md">Modelos</a>: Personalizar modelos de mensagem de notificação</li>
          </ul>
        </li><br/>
        <li>
          <strong>Integrações</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: Configurar serviço de notificação push NTFY</li>
            <li><a href="email-settings.md">E-mail</a>: Configurar notificações de e-mail SMTP</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">Sistema</strong>
          <ul>
            <li><a href="server-settings.md">Servidores</a>: Gerenciar configurações do servidor duplicati</li>
            <li><a href="server-groups-settings.md">Grupos de servidores</a>: Mover servidores entre grupos e definir destinatários de e-mail de backup do grupo (apenas admin)</li>
            <li><a href="display-settings.md">Configurações de exibição</a>: Configurar tema, intervalo de tempo do gráfico, estilo do gráfico, local de formato, intervalo de atualização automática, ordem de classificação de cartões, ordem de cartões por grupo, o nome do grupo do painel e início da semana</li>
            <li><a href="duplicati-versions.md">Versões do duplicati</a>: Ver versões de lançamento do duplicati em cache e configurar o agendamento de verificar</li>
            <li><a href="database-maintenance.md">Manutenção do banco de dados</a>: Realizar limpeza do banco de dados (apenas admin)</li>
            <li><a href="api-keys-settings.md">Chaves de API</a>: Gerenciar chaves com escopo e proteção de API externa (apenas admin)</li>
            <li><a href="ip-allowlist-settings.md">Lista de permissão de IP</a>: Restringir a interface de administração e APIs externas (apenas admin)</li>
            <li><a href="user-management-settings.md">Usuários</a>: Gerenciar contas de usuário (apenas admin)</li>
            <li><a href="audit-logs-viewer.md">Log de auditoria</a>: Ver logs de auditoria do sistema</li>
            <li><a href="audit-logs-retention.md">Retenção de log de auditoria</a>: Configurar retenção de log de auditoria (apenas admin)</li>
            <li><a href="application-logs-settings.md">Logs do aplicativo</a>: Ver e exportar logs do aplicativo (apenas admin)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Visualização de não administrador {/* #non-administrator-view */}

Usuários comuns veem um conjunto limitado de configurações. Nomes de servidores e dados de backup nessas páginas seguem a concessão de servidor de [Usuários](user-management-settings.md#server-visibility).

<table>
  <tr>
    <td>
      ![Barra lateral de configurações - Visualização de não Admin](../../assets/screen-settings-left-panel-non-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Notificações</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Backup Notifications</a>: Ver configurações de notificação por backup (somente leitura)</li>
            <li><a href="backup-monitoring-settings.md">Backup Monitoring</a>: Ver configurações de backup atrasado (somente leitura)</li>
            <li><a href="daily-summary-settings.md">Daily Summary</a>: Ver configurações de resumo diário (somente leitura)</li>
            <li><a href="notification-templates.md">Templates</a>: Ver modelos de notificação (somente leitura)</li>
          </ul>
        </li><br/>
        <li>
          <strong>Integrações</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: Ver configurações do NTFY (somente leitura)</li>
            <li><a href="email-settings.md">Email</a>: Ver configurações de e-mail (somente leitura)</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">Sistema</strong>
          <ul>
            <li><a href="server-settings.md">Servers</a>: Ver configurações do servidor (somente leitura)</li>
            <li><a href="display-settings.md">Display</a>: Configurar tema, Chart time range, Chart style, Format locale, Auto-refresh Interval, ordem de classificação de cartões e início da semana</li>
            <li><a href="duplicati-versions.md">Duplicati Versions</a>: Ver versões do duplicati em cache (alterações de agendamento são exclusivas do administrador)</li>
            <li><a href="audit-logs-viewer.md">Audit Log</a>: Ver logs de auditoria do sistema (somente leitura)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Ícones de status {/* #status-icons */}

A barra lateral exibe ícones de status ao lado das configurações de integração **NTFY** e **Email**:
- <IIcon2 icon="lucide:message-square" color="green"/> <IIcon2 icon="lucide:mail" color="green"/> **Ícone verde**: Suas configurações são válidas e estão configuradas corretamente
- <IIcon2 icon="lucide:message-square" color="yellow"/> <IIcon2 icon="lucide:mail" color="yellow"/> **Ícone amarelo**: Suas configurações são inválidas ou não configurado

Quando a configuração é inválida, as caixas de seleção correspondentes na guia [Backup Notifications](backup-notifications-settings.md) ficarão cinzas e serão desabilitadas. Para mais detalhes, consulte as páginas [NTFY Settings](ntfy-settings.md) e [Email Settings](email-settings.md).

<br/>

:::important
Um ícone verde não significa necessariamente que as notificações estão funcionando corretamente. Sempre use os recursos de teste disponíveis para confirmar se suas notificações estão funcionando antes de depender delas. 
:::

<br/>
