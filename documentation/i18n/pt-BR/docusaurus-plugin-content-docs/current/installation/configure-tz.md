# Fuso horário {/* #timezone */}

A data e a hora da interface do usuário do aplicativo serão exibidas de acordo com as configurações do navegador. O registro de logs ainda usa a variável de ambiente `TZ`. As notificações de Resumo diário usam o fuso horário IANA salvo em [Configurações → Resumo diário](../user-guide/settings/daily-summary-settings.md), não `TZ`. Outros carimbos de data/hora de notificação que não sejam de Resumo diário ainda seguem `TZ`.

O valor Padrão é `TZ=Europe/London` se esta variável de ambiente estiver Não definido.

:::note
As configurações de Idioma e localidade (formatos de Número e Data) para notificações podem ser configuradas em [Configurações → Modelos](../user-guide/settings/notification-templates.md).
:::

## Configurando o Fuso horário {/* #configuring-the-timezone */}

A data e a hora da interface do usuário do aplicativo serão exibidas de acordo com as configurações do navegador. O registro de logs ainda usa a variável de ambiente `TZ`. As notificações de Resumo diário usam o fuso horário IANA salvo em [Configurações → Resumo diário](../user-guide/settings/daily-summary-settings.md), não `TZ`. Outros carimbos de data/hora de notificação que não sejam de Resumo diário ainda seguem `TZ`.

O valor Padrão é `TZ=Europe/London` se esta variável de ambiente estiver Não definido.

Por exemplo, para alterar o fuso horário para São Paulo, Adicionar estas linhas ao `compose.yml` no diretório `duplistatus`:

```yaml
environment:
  - TZ=America/Sao_Paulo
```

ou passe a variável de ambiente na linha de comando (Docker ou Podman):

```bash
  --env TZ=America/Sao_Paulo
```

### Usando sua Configuração do Linux {/* #using-your-linux-configuration */}

Para obter a configuração do seu host Linux, você pode executar:

```bash
echo TZ=\"$(</etc/timezone)\"
```

### Lista de fusos horários {/* #list-of-timezones */}

Você pode encontrar uma lista de fusos horários aqui: [Wikipedia: List of tz database time zones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List)
