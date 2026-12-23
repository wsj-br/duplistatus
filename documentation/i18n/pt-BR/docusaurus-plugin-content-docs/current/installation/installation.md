# Guia de instalação {/* #installation-guide */}

A aplicação pode ser implantada usando Docker, [Portainer Stacks](https://docs.portainer.io/user/docker/stacks) ou Podman. Após a instalação, você pode querer configurar o TIMEZONE, conforme descrito em [Configurar fuso horário](./configure-tz.md), e precisará configurar os servidores do duplicati para enviar logs de backup para o **duplistatus**, conforme descrito na seção [Configuração do duplicati](./duplicati-server-configuration.md).

## Pré-requisitos {/* #prerequisites */}

Certifique-se de ter o seguinte instalado:

- Docker Engine - [Guia de instalação para Debian](https://docs.docker.com/engine/install/debian/)
- Docker Compose - [Guia de instalação para Linux](https://docs.docker.com/compose/install/linux/)
- Portainer (opcional) - [Guia de instalação para Docker](https://docs.portainer.io/start/install-ce/server/docker/linux)
- Podman (opcional) - [Guia de instalação](http://podman.io/docs/installation#debian)

## Autenticação {/* #authentication */}

O **duplistatus** a partir da versão 0.9.x requer autenticação de usuário. Uma conta `admin` padrão é criada automaticamente ao instalar a aplicação pela primeira vez ou ao atualizar de uma versão anterior: 
    - Nome de usuário: `admin`
    - Senha: `Duplistatus09`

Você pode criar contas de usuários adicionais em [Configurações > Usuários](../user-guide/settings/user-management-settings.md) após o primeiro login.

Administradores também podem, opcionalmente, exigir [Chaves de API](../user-guide/settings/api-keys-settings.md) para o duplicati e Homepage, e restringir o acesso com [listas de permissão de IP](../user-guide/settings/ip-allowlist-settings.md). Ambos estão Desativado por padrão.

::::info[IMPORTANTE]
O sistema impõe um comprimento e complexidade mínimos para a senha. Esses requisitos podem ser ajustados usando as `PWD_ENFORCE` e `PWD_MIN_LEN` [variáveis de ambiente](environment-variables.md). Usar uma senha sem complexidade suficiente ou com um comprimento curto pode comprometer a segurança. Por favor, use essas configurações com cuidado.
::::

### Imagens de contêiner {/* #container-images */}

Você pode usar as imagens de:

- **Docker Hub**: `docker.io/wsjbr/duplistatus:latest`
- **GitHub Container Registry**: `ghcr.io/wsj-br/duplistatus:latest`

### Opção 1: Usando Docker Compose {/* #option-1-using-docker-compose */}

Este é o método recomendado para implantações locais ou quando você deseja personalizar a configuração. Ele usa um arquivo `docker compose` para definir e executar o contêiner com todas as suas configurações.

```bash	
# download the compose file
wget https://github.com/wsj-br/duplistatus/raw/refs/heads/master/production.yml -O duplistatus.yml
# start the container
docker compose -f duplistatus.yml up -d
```

Verificar a seção [Fuso horário](./configure-tz.md) para mais detalhes sobre como ajustar o fuso horário e o formato de número/data/hora.

### Opção 2: Usando Portainer Stacks (Docker Compose) {/* #option-2-using-portainer-stacks-docker-compose */}

1. Vá para "Stacks" no seu servidor [Portainer](https://docs.portainer.io/user/docker/stacks) e clique em "Adicionar stack".
2. Dê um Nome à sua stack (por exemplo, "duplistatus").
3. Escolha o "Método de construção" como "Editor web".
4. Copiar e colar isto no editor web:

```yaml
# duplistatus production compose.yml
services:
  duplistatus:
    image: ghcr.io/wsj-br/duplistatus:latest
    container_name: duplistatus
    restart: unless-stopped
    environment:
      - TZ=Europe/London
      - PWD_ENFORCE=true
      - PWD_MIN_LEN=8
    ports:
      - "9666:9666"
    volumes:
      - duplistatus_data:/app/data
    networks:
      - duplistatus_network

networks:
  duplistatus_network:
    driver: bridge

volumes:
  duplistatus_data:
    name: duplistatus_data
``` 

5. Verificar a seção [Fuso horário](./configure-tz.md) para mais detalhes sobre como ajustar o fuso horário e o formato de número/data/hora.
6. Clique em "Implantar a stack".

### Opção 3: Usando Portainer Stacks (Repositório GitHub) {/* #option-3-using-portainer-stacks-github-repository */}

1. No [Portainer](https://docs.portainer.io/user/docker/stacks), vá para "Stacks" e clique em "Adicionar stack".
2. Dê um Nome à sua stack (por exemplo, "duplistatus").
3. Escolha o "Método de construção" como "Repositório".
4. Insira a URL do repositório: `https://github.com/wsj-br/duplistatus.git`
5. No campo "Compose path", insira: `production.yml`
6. (opcional) Defina as variáveis de ambiente `TZ`, `LANG`, `PWD_ENFORCE` e `PWD_MIN_LEN` na seção "Environment variables". Verificar a seção [Timezone](./configure-tz.md) para mais detalhes sobre como ajustar o fuso horário e o formato de número/data/hora. 
6. Clique em "Deploy the stack".

### Opção 4: Usando Docker CLI {/* #option-4-using-docker-cli */}

```bash
# Create the volume
docker volume create duplistatus_data

# Start the container
docker run -d \
  --name duplistatus \
  -p 9666:9666 \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -v duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest
```

- O volume `duplistatus_data` é usado para armazenamento persistente. A imagem do container usa `Europe/London` como o fuso horário Padrão e `en_GB` como o Idioma (locale) Padrão.

### Opção 5: Usando Podman (CLI) `rootless` {/* #option-5-using-podman-cli-rootless */}

Para configurações básicas, você pode iniciar o container sem configuração de DNS:

```bash
mkdir -p ~/duplistatus_data
# Start the container (standalone)
podman run -d \
  --name duplistatus \
  --userns=keep-id \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -p 9666:9666 \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest
```

#### Configurando DNS para containers Podman {/* #configuring-dns-for-podman-containers */}

Se você precisar de uma configuração de DNS Personalizado (por exemplo, para Tailscale MagicDNS, redes corporativas ou configurações de DNS personalizadas), você pode configurar manualmente os Servidores DNS e domínios de Pesquisar.

**Encontrando sua configuração de DNS:**

1. **Para sistemas systemd-resolved** (a maioria das distribuições Linux modernas):

   ```bash
   # Get DNS servers
   resolvectl status | grep "DNS Servers:" | awk '{print "--dns " $3}'
   
   # Get DNS search domains
   resolvectl status | grep "DNS Domain:" | awk '{print "--dns-search " $3}'
   ```

2. **Para sistemas sem systemd** ou como alternativa:

   ```bash
   cat /run/systemd/resolve/resolv.conf 2>/dev/null || cat /etc/resolv.conf
   ```

Procure por linhas começando com `nameserver` (para Servidores DNS) e `search` (para domínios de Pesquisar). Se você não tiver certeza sobre suas Configurações de DNS ou domínios de pesquisa de rede, consulte seu administrador de rede para obter essas informações.

**Exemplo com configuração de DNS:**

```bash
mkdir -p ~/duplistatus_data
# Start the container with DNS configuration
podman run -d \
  --name duplistatus \
  --userns=keep-id \
  --dns 100.100.100.100 \
  --dns-search example.com \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -p 9666:9666 \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest
```

Você pode especificar vários Servidores DNS adicionando várias flags `--dns`:

```bash
--dns 8.8.8.8 --dns 1.1.1.1
```

Você pode especificar vários domínios de Pesquisar adicionando várias flags `--dns-search`:

```bash
--dns-search example.com --dns-search internal.local
```

**Nota**: Ignore endereços IPv6 (contendo `:`) e endereços de localhost (como `127.0.0.53`) ao configurar Servidores DNS.

Verificar a seção [Timezone](./configure-tz.md) para mais detalhes sobre como ajustar o fuso horário e o formato de número/data/hora.

### Opção 6: Usando Pods do Podman {/* #option-6-using-podman-pods */}

Os pods do Podman permitem que você execute vários containers em um namespace de rede compartilhado. Isso é útil para testes ou quando você precisa executar duplistatus junto com outros containers.

**Configuração básica de pod:**

```bash
mkdir -p ~/duplistatus_data

# Create the pod
podman pod create --name duplistatus-pod --publish 9666:9666/tcp

# Create the container in the pod
podman create --name duplistatus \
  --pod duplistatus-pod \
  --user root \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest

# Start the pod
podman pod start duplistatus-pod
```

#### Configurando DNS para Pods do Podman {/* #configuring-dns-for-podman-pods */}

Ao usar pods, a configuração de DNS deve ser definida no nível do pod, não no nível do contêiner.
Use os mesmos métodos descritos na Opção 5 para encontrar seus servidores DNS e domínios de pesquisa.

**Exemplo com configuração de DNS:**

```bash
mkdir -p ~/duplistatus_data

# Create the pod with DNS configuration
podman pod create --name duplistatus-pod \
  --publish 9666:9666/tcp \
  --dns 100.100.100.100 \
  --dns-search example.com

# Create the container in the pod
podman create --name duplistatus \
  --pod duplistatus-pod \
  --user root \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest

# Start the pod
podman pod start duplistatus-pod
```

**Gerenciando o pod:**

```bash
# Stop the pod (stops all containers in the pod)
podman pod stop duplistatus-pod

# Start the pod
podman pod start duplistatus-pod

# Remove the pod and all containers
podman pod rm -f duplistatus-pod
```

## Configuração essencial {/* #essential-configuration */}

1. Configure seus [servidores duplicati](duplicati-server-configuration.md) para enviar mensagens de log de backup para o duplistatus (obrigatório). Os administradores podem aplicar as configurações em [**Configurar novo servidor**](../user-guide/settings/server-settings.md#set-up-new-server). No Duplicati 2.0.9.106 e versões posteriores, a alternativa manual é `--send-http-json-urls`, conforme descrito nesse guia.
2. Entrar no duplistatus – veja as instruções no [Guia do Usuário](../user-guide/overview.md#accessing-the-dashboard).
3. Coletar logs de backup iniciais – **Configurar novo servidor** pode coletá-los imediatamente. Você também pode usar [Coletar logs de backup](../user-guide/collect-backup-logs.md) para preencher o banco de dados com dados históricos de backup de todos os seus servidores duplicati. Isso também atualiza automaticamente os intervalos de Monitoramento de backup com base na configuração de cada servidor.
4. Configurar definições do servidor – configure aliases e notas do servidor em [Configurações → Servidor](../user-guide/settings/server-settings.md) para tornar seu painel mais informativo.
5. Configurar definições do NTFY – configure notificações via NTFY em [Configurações → NTFY](../user-guide/settings/ntfy-settings.md).
6. Configurar definições de e-mail – configure notificações por e-mail em [Configurações → E-mail](../user-guide/settings/email-settings.md).
7. Configurar notificações de backup – configure notificações por backup ou por servidor em [Configurações → Notificações de backup](../user-guide/settings/backup-notifications-settings.md).

Veja as seções a seguir para configurar definições opcionais, como fuso horário, formato de Número e [configuração de segurança](security-configuration.md).
