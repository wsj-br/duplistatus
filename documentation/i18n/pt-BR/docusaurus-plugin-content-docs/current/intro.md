# Bem-vindo ao duplistatus {/* #welcome-to-duplistatus */}

**duplistatus** - Monitore múltiplos servidores do [Duplicati](https://github.com/duplicati/duplicati) a partir de um único painel

## Recursos {/* #features */}

- **Configuração rápida**: Implantação conteinerizada simples, com imagens disponíveis no Docker Hub e GitHub.
- **Painel unificado**: Visualize o status do backup, histórico, versão do duplicati e detalhes de todos os servidores em um só lugar.
- **Grupos de servidores**: Coloque cada servidor em um grupo nomeado ou deixe-o sem grupo. Filtre o painel, conceda a uma conta de usuário ou a uma nova chave de API acesso a um grupo e defina destinatários separados para alertas de backup do grupo e resumos diários.
- **Monitoramento de backup**: Verificação e alerta automatizados para backups agendados atrasados.
- **Visualização de dados e logs**: Gráficos e logs de relatórios recebidos do duplicati, com coleta sob demanda de logs históricos.
- **Notificações e alertas**: Suporte integrado a NTFY e e-mail SMTP para alertas de backup, incluindo notificações de backup atrasado.
- **Gerenciamento de usuários**: Login com funções de Admin e Usuário, políticas de senha configuráveis, bloqueio de conta e administração de usuários.
- **Configuração de segurança**: Proteção extra opcional, Chaves de API para uploads do duplicati e widgets do Homepage (com limites de tamanho e taxa de upload), listas de permissão de IP independentes para a interface de administração e as APIs externas, proteção contra spoofing e orientação para proxy reverso HTTPS.
- **Log de auditoria**: Revise eventos registrados, como logins, alterações de configuração e entregas de notificações, com filtragem, exportação e retenção configurável.
- **Visualizador de logs do aplicativo**: Interface exclusiva para Admin para visualizar, pesquisar e exportar logs do aplicativo diretamente da interface web com recursos de monitoramento em tempo real.
- **Suporte a vários idiomas**: Interface e documentação disponíveis em inglês, francês, alemão, espanhol, português do Brasil, hindi e chinês simplificado.

## Instalação {/* #installation */}

O aplicativo pode ser implantado usando Docker, Portainer Stacks ou Podman. 
Veja os detalhes no [Guia de Instalação](installation/installation.md).

- Se você estiver atualizando de uma versão anterior, seu banco de dados será automaticamente
  [migrado](migration/version_upgrade.md) para o novo esquema durante o processo de atualização.

- Ao usar Podman (seja como um contêiner independente ou dentro de um pod), e se você precisar de configurações de DNS personalizadas 
(como para Tailscale MagicDNS, redes corporativas ou outras configurações de DNS personalizadas), você pode especificar manualmente 
os servidores DNS e domínios de pesquisa. Consulte o guia de instalação para mais detalhes.

## Configuração de Servidores Duplicati (obrigatório) {/* #duplicati-servers-configuration-required */}

Assim que o seu servidor **duplistatus** estiver em execução, os administradores podem conectar cada servidor duplicati a partir de [Configurar novo servidor](user-guide/settings/server-settings.md). Você também pode realizar a Configuração do duplicati por conta própria, conforme descrito na seção [Configuração do duplicati](installation/duplicati-server-configuration.md) do Guia de Instalação. Sem essa configuração, o painel não receberá dados de Backup dos seus servidores duplicati.

## Guia do Usuário {/* #user-guide */}

Consulte o [Guia do Usuário](user-guide/overview.md) para instruções detalhadas sobre como configurar e usar o **duplistatus**, incluindo a configuração inicial, configuração de recursos e solução de problemas.

## Capturas de Tela {/* #screenshots */}

### Painel {/* #dashboard */}

![painel](assets/screen-main-dashboard-card-mode.png)

### Histórico de backup {/* #backup-history */}

![detalhe-do-servidor](assets/screen-server-backup-list.png)

### Detalhes do Backup {/* #backup-details */}

![detalhes-do-backup](assets/screen-backup-detail.png)

### Backups atrasados {/* #overdue-backups */}

![backups atrasados](assets/screen-overdue-backup-hover-card.png)

### Notificações de atraso no seu telefone {/* #overdue-notifications-on-your-phone */}

![mensagem de atraso do NTFY](/img/screen-overdue-notification.png)

## Referência da API {/* #api-reference */}

Consulte a [Documentação dos Endpoints da API](api-reference/overview.md) para obter Detalhes sobre os endpoints disponíveis, formatos de solicitação/resposta e exemplos.

## Desenvolvimento {/* #development */}

Para obter instruções sobre como baixar, alterar ou executar o código, consulte [Configuração de Desenvolvimento](development/setup.md).

Este projeto foi construído principalmente com a ajuda de IA. Para saber como, consulte [Como eu construo esta aplicação usando ferramentas de IA](development/how-i-build-with-ai).

## Créditos {/* #credits */}

- Primeiramente, obrigado a Kenneth Skovhede por criar o duplicati — esta incrível ferramenta de Backup. Obrigado também a todos os colaboradores.

💙 Se você acha o [duplicati](https://www.duplicati.com) útil, considere apoiar o desenvolvedor. Mais Detalhes estão disponíveis no site ou na página do GitHub deles.

- Ideia/implementação de Chaves de API e listas de permissão de IP por `henmohr` na issue [#79](https://github.com/wsj-br/duplistatus/issues/79)
- Ícone SVG do duplicati de https://dashboardicons.com/icons/duplicati
- Ícone SVG do NTFY de https://dashboardicons.com/icons/ntfy
- Ícone SVG do GitHub de https://github.com/logos

:::note
 Todos os nomes de produtos, logotipos e marcas registradas são propriedade de seus respectivos proprietários. Ícones e nomes são usados apenas para fins de identificação e não implicam endosso.
:::

## Licença {/* #license */}

O projeto está licenciado sob a [Apache License 2.0](LICENSE.md).

**Copyright © 2026 Waldemar Scudeller Jr.**

<small>

> **Nota sobre traduções da interface e documentação:** Todos os idiomas da interface e da documentação, exceto o inglês (Reino Unido), foram traduzidos com IA usando [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/); a redação pode estar imprecisa ou conter Erros.

</small>
