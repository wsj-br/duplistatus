# Configuração de segurança {/* #security-configuration */}

A proteção do **duplistatus** em produção é feita em camadas, e cada camada é opcional. Todos os recursos descritos aqui estão desativados por padrão, portanto, uma instalação nova continua funcionando até que você escolha ativá-los. Existem três camadas independentes:

- **Chaves de API** — segredos com escopo para as APIs externas de upload e leitura; geralmente o primeiro passo mais fácil em um homelab
- **Lista de permissão de IP** — restrições CIDR na interface de administração, nas APIs externas ou em ambas
- **Proxy reverso HTTPS** — tráfego criptografado, com a porta `9666` mantida fora da internet pública

## Ordem recomendada {/* #recommended-order */}

1. Mantenha a porta `9666` fora da internet pública: vincule a aplicação ao localhost ou a uma rede privada.
2. Crie [Chaves de API](#api-keys) e ative **Exigir chaves de API para APIs externas**. Isso funciona sem um proxy reverso e é o primeiro passo mais fácil.
3. Sirva o **duplistatus** através de um [proxy reverso com HTTPS](#https-with-a-reverse-proxy).
4. Adicione o endereço de conexão do proxy aos **Proxies confiáveis** (ou `IP_TRUSTED_PROXIES`) se você pretende usar listas de permissão.
5. Opcionalmente, ative as [Lista de permissão de IP](#ip-allowlist) da administração e externas, usando o **IP detectado** e as sugestões de IP recente para evitar bloquear seu próprio acesso.

## Restringir acesso com Chaves de API e Lista de permissão de IP {/* #restrict-access-with-api-keys-and-ip-allowlists */}

Esses dois recursos de Configurações limitam quem pode acessar o painel e as APIs de dados externas. Eles são independentes: quando ambos estão ativados, uma solicitação deve passar por **ambas** as verificações.

### Chaves de API {/* #api-keys */}

[Chaves de API](../user-guide/settings/api-keys-settings.md) são a proteção mais simples de adicionar, especialmente em um homelab. Crie segredos com escopo para uploads do duplicati e widgets do Homepage, e então exija-os — sem necessidade de proxy reverso ou planejamento de CIDR.

| Escopo | Endpoints |
|-------|-----------|
| Upload | `POST /api/upload` |
| Leitura | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

Crie pelo menos uma chave de upload e uma chave de leitura **antes** de ativar **Exigir chaves de API para APIs externas**. Caso contrário, os uploads do duplicati e os widgets do Homepage param de funcionar assim que a opção for ativada.

O duplicati não pode incluir cabeçalhos personalizados em suas solicitações, portanto, você deve fornecer sua chave de API adicionando `?api_key=…` à URL do relatório. Note que usar a string de consulta expõe a chave de API nos logs de acesso do proxy reverso. Para outros clientes que suportam cabeçalhos personalizados, recomenda-se usar o cabeçalho `X-Api-Key` ou o cabeçalho `Authorization: Bearer` em vez disso para maior segurança.

O limite de tamanho de upload e os limites de taxa por IP na mesma página de Configurações se aplicam mesmo enquanto as chaves são opcionais. As chaves de API protegem apenas as APIs de dados externas; elas não restringem a interface de administração, que é protegida por login e, opcionalmente, pela lista de permissão de IP da administração.

### Lista de permissão de IP {/* #ip-allowlist */}

[Lista de permissão de IP](../user-guide/settings/ip-allowlist-settings.md) fornece duas listas CIDR separadas, ambas desativadas por padrão:

- **Interface de administração** — páginas, login, CSRF e APIs de sessão
- **APIs externas** — `/api/upload`, `/api/summary` e `/api/lastbackup*`
- **Saúde e ping** — `/api/health` e `/api/ping` permanecem públicos enquanto ambas as listas estiverem desativadas. Quando qualquer uma das listas está ativada, eles aceitam loopback mais CIDRs da lista de administração **ou** externa, e clientes que não são de loopback têm a taxa limitada. Os limites no nível da aplicação não impedem um flood de conexão volumétrico; adicione `limit_req` / Caddy `rate_limit` no proxy reverso se a instância estiver exposta à internet.

Antes de ativar qualquer uma das listas, verifique o **IP detectado** em **Configurações → Lista de permissão de IP** e compare o **IP do par** com o **IP da lista de permissões**. Use **Adicionar IP atual** ou as sugestões de IP recente para que você não se bloqueie. As etapas de recuperação estão em [Bloqueado pela Lista de permissão de IP](../user-guide/troubleshooting.md#locked-out-by-ip-allowlist).

Se o **duplistatus** estiver atrás de um proxy reverso, configure os **Proxies confiáveis** primeiro (veja [Proxies confiáveis para listas de permissão de IP](#trusted-proxies-for-ip-allowlists) abaixo). Sem isso, as decisões da lista de permissão são tomadas com base no endereço do proxy em vez do endereço do cliente.

## HTTPS com um proxy reverso {/* #https-with-a-reverse-proxy */}

Para implantações em produção, disponibilize o **duplistatus** via HTTPS atrás de um proxy reverso. Os exemplos abaixo cobrem duas opções populares.

### Opção 1: Nginx com Certbot (Let's Encrypt) {/* #option-1-nginx-with-certbot-lets-encrypt */}

O [Nginx](https://nginx.org/) é um servidor web amplamente utilizado que pode atuar como um proxy reverso, e o [Certbot](https://certbot.eff.org/) emite certificados TLS gratuitos da Let's Encrypt.

**Pré-requisitos:**

- Um nome de domínio cujo registro DNS A (ou AAAA) aponte para o seu Servidor
- Nginx instalado no seu Sistema
- Certbot instalado para o seu sistema operacional

**Passo 1: Instalar o Nginx e o Certbot**

No Ubuntu/Debian:

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx
```

**Passo 2: Criar a configuração do Nginx**

Crie `/etc/nginx/sites-available/duplistatus`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Nginx defaults to 1 MB. Keep this at or above database restore (200 MB)
    # and the upload limit on Settings → API Keys (5 MB by default).
    client_max_body_size 256m;

    location / {
        proxy_pass http://localhost:9666;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Este exemplo **sobrescreve** `X-Forwarded-For` e `X-Real-IP` com `$remote_addr`. Não use `$proxy_add_x_forwarded_for` em vez disso: ele anexa ao que o cliente enviou, deixando valores controlados pelo cliente em um cabeçalho do qual as listas de permissão dependem.

**Passo 3: Ativar o site e obter o certificado**

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/duplistatus /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Obtain the TLS certificate
sudo certbot --nginx -d your-domain.com
```

O Certbot adiciona as Configurações de TLS à sua configuração do Nginx e redireciona HTTP para HTTPS. Ele também instala um temporizador de renovação, que você pode verificar com:

```bash
sudo certbot renew --dry-run
```

**Documentação:**

- [Documentação do Nginx](https://nginx.org/en/docs/)
- [Documentação do Certbot](https://certbot.eff.org/instructions)
- [Documentação da Let's Encrypt](https://letsencrypt.org/docs/)

### Opção 2: Caddy {/* #option-2-caddy */}

O [Caddy](https://caddyserver.com/) é um servidor web moderno que obtém e renova certificados TLS automaticamente, o que elimina a maior parte do trabalho de gerenciamento de certificados.

**Pré-requisitos:**

- Um nome de domínio cujo registro DNS A (ou AAAA) aponte para o seu Servidor
- Caddy instalado no seu Sistema

**Passo 1: Instalar o Caddy**

Siga o [guia oficial de instalação](https://caddyserver.com/docs/install) para o seu sistema operacional.

**Passo 2: Criar o Caddyfile**

As instalações via pacote leem `/etc/caddy/Caddyfile`. Defina seu conteúdo como:

```caddy
your-domain.com {
    reverse_proxy localhost:9666
}
```

A diretiva `reverse_proxy` do Caddy define os cabeçalhos de IP do cliente para você. Você ainda precisa listar o endereço de conexão do proxy em **Proxies confiáveis** ao usar listas de permissão de IP (veja [abaixo](#trusted-proxies-for-ip-allowlists)).

**Passo 3: Iniciar ou recarregar o Caddy**

Se você instalou o Caddy a partir de um pacote, aplique a configuração através do serviço gerenciado:

```bash
sudo systemctl reload caddy
```

Para executar o Caddy manualmente — por exemplo, a partir de um Caddyfile no diretório atual — pare o serviço gerenciado primeiro para liberar as portas 80 e 443 e, em seguida, execute:

```bash
sudo caddy run --config Caddyfile
```

O Caddy obtém o certificado na primeira vez que atende o site e o renova antes do vencimento.

**Documentação:**

- [Documentação do Caddy](https://caddyserver.com/docs/)
- [Guia de Proxy Reverso do Caddy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)

### Proxies confiáveis para listas de permissão de IP {/* #trusted-proxies-for-ip-allowlists */}

Vincule o **duplistatus** ao localhost ou a uma rede privada para que o proxy reverso seja o único ouvinte público. A porta `9666` nunca deve estar acessível pela internet.

Quando [listas de permissão de IP](../user-guide/settings/ip-allowlist-settings.md) estão Habilitado, liste o proxy em **Proxies confiáveis** (ou defina `IP_TRUSTED_PROXIES`). O aplicativo respeita `X-Forwarded-For` e `X-Real-IP` apenas quando o endereço de conexão é um proxy confiável; caso contrário, ele os ignora.

- Configure o proxy para **sobrescrever** esses cabeçalhos com o endereço do cliente que está se conectando, como no exemplo do Nginx acima. Não anexe.
- Quando o proxy for executado no host e o **duplistatus** for executado em um contêiner, o **IP do par** geralmente é o gateway da ponte do Docker (por exemplo, `172.17.0.1`). Coloque esse endereço ou CIDR em **Proxies confiáveis** e coloque os CIDRs reais dos clientes na lista de permissões do admin ou externa.
- Antes de ativar uma lista de permissões, abra **Configurações → Lista de permissão de IP** e verifique o **IP detectado**: o **IP do par** deve ser o proxy (ou o gateway da ponte) e o **IP da lista de permissões** deve ser o cliente. Se o IP da lista de permissões ainda mostrar o proxy, a configuração de proxy confiável ainda não está correta.

### Após habilitar HTTPS {/* #after-enabling-https */}

:::info[IMPORTANTE]
Atualize a configuração do seu servidor duplicati para usar a URL HTTPS:

```bash
--send-http-json-urls=https://your-domain.com/api/upload
```

Anexe `?api_key=YOUR_UPLOAD_KEY` se as Chaves de API forem necessárias. Em versões do duplicati anteriores à 2.0.9.106, use `--send-http-url=https://your-domain.com/api/upload` junto com `--send-http-result-output-format=Json`. Veja [Configuração do Servidor duplicati](duplicati-server-configuration.md).
:::

:::tip

- Substitua `your-domain.com` pelo seu próprio domínio em todos os exemplos.
- Confirme se o registro DNS A (ou AAAA) do domínio aponta para o seu servidor antes de solicitar um certificado.
- Ambas as opções renovam certificados automaticamente: o Certbot através de seu timer systemd, o Caddy através de seu gerenciador de certificados integrado.
- Restrinja o firewall do host à porta 443 e mantenha `80` e `9666` fechadas para o exterior.
:::
