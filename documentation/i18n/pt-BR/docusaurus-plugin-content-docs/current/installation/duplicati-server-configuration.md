# Configuração do servidor duplicati (obrigatório) {/* #duplicati-server-configuration-required */}

Para que este aplicativo funcione corretamente, cada um dos seus servidores duplicati precisa ser configurado para enviar relatórios HTTP de cada execução de backup para o servidor **duplistatus**.

Os administradores podem aplicar esta configuração a partir do **duplistatus**: abra **Configurações → Servidores**, clique em [Configurar novo servidor](../user-guide/settings/server-settings.md#set-up-new-server), insira o Nome de host, Porta e Senha do duplicati, confirme a URL do **duplistatus** e deixe a opção **Coletar logs de backup agora** como Ativado se desejar que o histórico existente seja importado imediatamente. O **duplistatus** conecta-se ao duplicati, grava as opções de relatório para aquela Versão do duplicati e registra o servidor. Você também pode selecionar um servidor já registrado para atualizar suas configurações de relatório.

Para configurar o duplicati por conta própria, aplique esta configuração a cada um dos seus servidores duplicati:

1. **Configurar relatório de resultados de backup:** Na Página de Configuração do duplicati, selecione **Configurações** e, na seção **Opções Padrão**, inclua as seguintes opções.

![Configuração do duplicati](/img/duplicati-options.png)

Substitua `my.local.server` pelo Nome de host ou Endereço IP que o servidor duplicati usa para alcançar o **duplistatus**. Consulte [Duplicati and duplistatus on the same host](#duplicati-and-duplistatus-on-the-same-host) se ambos estiverem sendo executados na mesma máquina.

Consulte a documentação de [HTTP notifications](https://docs.duplicati.com/monitoring-and-notifications/sending-reports-via-email/sending-http-notifications) do duplicati para obter a referência das opções.

### Opções recomendadas (duplicati 2.0.9.106 e posterior) {/* #recommended-options-duplicati-209106-and-later */}

`--send-http-json-urls` já envia JSON, portanto `--send-http-result-output-format=Json` não é necessário (e é ignorado para essas URLs).

| Opção avançada              | Valor                                    |
    | ---------------------------- | ---------------------------------------- |
    | `send-http-json-urls`        | `http://my.local.server:9666/api/upload` (adicionar `?api_key=` quando Chaves de API forem necessárias) |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |
    | `allow-paths-in-log-messages` | `true`                                  |

Alternativamente, você pode clicar em **Editar como texto** e Copiar as linhas abaixo, substituindo `my.local.server` pelo seu Endereço do servidor real.

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

Quando [API keys](../user-guide/settings/api-keys-settings.md) são necessárias, anexe a chave de Escopo de Upload à URL:

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
```

O duplicati não pode definir cabeçalhos HTTP personalizados. O parâmetro de consulta é a maneira suportada de enviar a chave. Os logs de acesso do proxy reverso conterão o segredo, portanto, restrinja quem pode fazer a Leitura desses logs.

`--send-http-max-log-lines=500` mantém o relatório JSON bem abaixo do limite Padrão de tamanho de upload de 5 MB. `--send-http-max-log-lines=0` (ilimitado) pode exceder esse limite e retornar HTTP 413. Aumente o limite em Configurações → Chaves de API se precisar de relatórios maiores.

### Versões do duplicati mais antigas {/* #older-duplicati-versions */}

Se o seu servidor duplicati for anterior à versão 2.0.9.106, use a opção de URL legada e defina o formato do resultado como JSON:

| Opção avançada                  | Valor                                    |
    | -------------------------------- | ---------------------------------------- |
    | `send-http-url`                  | `http://my.local.server:9666/api/upload` |
    | `send-http-result-output-format` | `Json`                                   |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |

```bash
--send-http-url=http://my.local.server:9666/api/upload
--send-http-result-output-format=Json
--send-http-log-level=Information
--send-http-max-log-lines=500
```

### Log lines and Versões disponíveis {/* #log-lines-and-available-versions */}

**Observações importantes sobre as mensagens enviadas pelo duplicati:**

- Se você omitir `--send-http-log-level=Information`, nenhuma mensagem de log será enviada para o **duplistatus**, apenas estatísticas. Isso impedirá que a **lista** de Versões disponíveis funcione.
- O padrão do duplicati é `--send-http-max-log-lines=100`. O valor recomendado é `500`. O duplicati mantém as **primeiras** N linhas de log. As linhas usadas para a lista de Versões disponíveis (`Backups to consider`) geralmente estão nessas primeiras centenas de linhas; `100` geralmente é muito pouco.
- `--send-http-max-log-lines=0` significa ilimitado. Use isso apenas se a lista de versões ainda estiver faltando e você **não** estiver enviando relatórios para o [Duplicati Monitoring](https://www.duplicati-monitoring.com/). Logs ilimitados podem fazer com que esse serviço retorne HTTP 500 em tarefas grandes.
- A **contagem** de Versões disponíveis ainda vem das estatísticas JSON (`BackupListCount`) mesmo quando a lista detalhada de Data/Hora está faltando. Se o ícone da lista estiver cinza, aumente o limite (ou use `0` ao relatar apenas para o **duplistatus**).
- No duplicati 2.4.1.0 e posterior, defina `--allow-paths-in-log-messages=true`. Sem isso, o duplicati substitui as datas de retenção em `Backups to consider` por `-redacted-`, e a **lista** de Versões disponíveis permanece vazia. A opção também inclui caminhos de arquivos locais de Avisos e Erros no relatório HTTP. Deixe `--reduced-reporting` sem definir, pois essa opção remove o texto da mensagem. `--http-report-status-allow-paths-in-log-messages` aplica-se apenas ao relator de status em tempo real e deixa o JSON de resultado inalterado. Veja [Version list empty after Duplicati 2.4.1.0](../user-guide/troubleshooting.md#version-list-empty-after-duplicati-2410).

:::tip
Após configurar o servidor **duplistatus**, Coletar logs de backup para todos os seus Servidores duplicati usando [Collect Backup Logs](../user-guide/collect-backup-logs.md).
:::

### Relatando para duplistatus e Duplicati Monitoring {/* #reporting-to-duplistatus-and-duplicati-monitoring */}

Você pode enviar relatórios do **mesmo** servidor duplicati para o **duplistatus** e para o [Duplicati Monitoring](https://www.duplicati-monitoring.com/) ao mesmo tempo. O **duplistatus** deve receber JSON. O Duplicati Monitoring espera relatórios codificados por formulário. Não aponte `--send-http-form-urls` para `/api/upload`.

Nesse servidor duplicati, defina as Opções Padrão como:

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-form-urls=https://www.duplicati-monitoring.com/log/<your-endpoint>
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

Substitua `<your-endpoint>` pela URL da sua conta do Duplicati Monitoring.

- Prefira essas opções dedicadas. Não mantenha também `--send-http-url` apontando para os mesmos destinos, a menos que você ainda precise da opção legada.
- `--send-http-log-level` e `--send-http-max-log-lines` aplicam-se a **todos** os Destinos HTTP. Você não pode enviar um log completo para o **duplistatus** e um relatório curto para o Duplicati Monitoring.
- Use `500`, não `0`. Se o Duplicati Monitoring ainda retornar HTTP 500 em tarefas grandes, reduza ainda mais o limite (ou omita `Information`) sabendo que a **lista** de versões pode estar faltando. Se a lista estiver faltando, mas o Monitoring estiver funcionando bem, aumente o limite. Alternativamente, relate apenas para o **duplistatus** para essas tarefas.

:::caution
Se um Destino HTTP falhar (indisponibilidade ou HTTP 500), o duplicati pode não enviar os relatórios restantes. URLs de formulário são enviadas primeiro, depois URLs JSON. Uma indisponibilidade ou erro 500 do Duplicati Monitoring pode, portanto, bloquear o relatório JSON para o **duplistatus**.
:::

[Collect Backup Logs](../user-guide/collect-backup-logs.md) não depende de relatórios HTTP. Use-o para preencher uma execução que não foi recebida.

### duplicati e duplistatus no mesmo host {/* #duplicati-and-duplistatus-on-the-same-host */}

A URL de Upload deve estar acessível **a partir do processo do duplicati**, não do seu navegador.

- **duplicati no host, duplistatus em Docker com a Porta `9666` Publicado:** `http://127.0.0.1:9666/api/upload` (ou o IP da LAN do host).
- **Ambos em Docker em uma rede compartilhada:** `http://duplistatus:9666/api/upload` (o serviço Compose ou nome do contêiner). `localhost` dentro do contêiner do duplicati é aquele contêiner, não o **duplistatus**.
- **Proxy reverso HTTPS no mesmo host:** use a URL HTTPS pública como em [Security Configuration](security-configuration.md).

Coletar logs de backup é a direção inversa: a partir do contêiner **duplistatus**, `localhost:8200` não é o duplicati no host. Use o IP do host, `host.docker.internal` (Docker Desktop, ou um host extra que você configurou), ou o nome do contêiner do duplicati.

2. **Opcional - Permitir acesso remoto à interface:** Se você deseja acessar a interface web do duplicati diretamente pelos links do painel **duplistatus**, Entrar no [Duplicati's UI](https://docs.duplicati.com/getting-started/set-up-a-backup-in-the-ui), selecione **Configurações** e permita o acesso remoto, incluindo uma lista de nomes de host (ou use `*`). Se você pular esta etapa, o **duplistatus** ainda receberá relatórios de backup, mas os links diretos para a interface do duplicati não funcionarão.

:::info
Se você não Ativar o acesso remoto no Duplicati, os links no **Duplistatus** para acessar a __Duplicati UI__ não funcionarão.
:::

![Configurações do Duplicati](/img/duplicati-settings.png)

:::caution
Ativar o acesso remoto apenas se o seu Servidor Duplicati estiver protegido por uma rede segura
(por exemplo, VPN, LAN privada ou regras de firewall). Expor a interface do Duplicati à Internet pública
sem medidas de segurança adequadas pode levar a acesso não autorizado.

Recomenda-se usar Tailscale, Headscale, NetBird, ZeroTier, Nebula, Twingate, Pritunl, Cloudflare Access, Wireguard ou soluções similares para acessar seus Servidores com segurança fora da sua rede local.
:::
