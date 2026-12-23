# Guía de instalación {/* #installation-guide */}

La aplicación puede desplegarse utilizando Docker, [Portainer Stacks](https://docs.portainer.io/user/docker/stacks) o Podman. Tras la instalación, es posible que desee configurar la TIMEZONE, tal como se describe en [Configurar zona horaria](./configure-tz.md), y deberá configurar los servidores de Duplicati para enviar los registros de copia de seguridad a **duplistatus**, como se detalla en la sección de [Configuración de duplicati](./duplicati-server-configuration.md).

## Requisitos previos {/* #prerequisites */}

Asegúrese de tener instalado lo siguiente:

- Docker Engine - [Guía de instalación en Debian](https://docs.docker.com/engine/install/debian/)
- Docker Compose - [Guía de instalación en Linux](https://docs.docker.com/compose/install/linux/)
- Portainer (opcional) - [Guía de instalación en Docker](https://docs.portainer.io/start/install-ce/server/docker/linux)
- Podman (opcional) - [Guía de instalación](http://podman.io/docs/installation#debian)

## Autenticación {/* #authentication */}

**duplistatus** desde la versión 0.9.x requiere autenticación de usuario. Se crea automáticamente una cuenta `admin` predeterminada al instalar la aplicación por primera vez o al actualizar desde una versión anterior: 
    - Nombre de usuario: `admin`
    - Contraseña: `Duplistatus09`

Puede crear cuentas de usuario adicionales en [Configuración > Usuarios](../user-guide/settings/user-management-settings.md) después del primer inicio de sesión.

Los administradores también pueden requerir opcionalmente [Claves API](../user-guide/settings/api-keys-settings.md) para Duplicati y Homepage, y restringir el acceso con [listas de permitidos de IP](../user-guide/settings/ip-allowlist-settings.md). Ambas están desactivadas de forma predeterminada.

::::info[IMPORTANTE]
El sistema aplica una longitud y complejidad mínima para la contraseña. Estos requisitos pueden ajustarse utilizando las `PWD_ENFORCE` y `PWD_MIN_LEN` [variables de entorno](environment-variables.md). El uso de una contraseña sin la complejidad suficiente o con una longitud corta puede comprometer la seguridad. Por favor, utilice esta configuración con precaución.
::::

### Imágenes de contenedor {/* #container-images */}

Puede utilizar las imágenes desde:

- **Docker Hub**: `docker.io/wsjbr/duplistatus:latest`
- **GitHub Container Registry**: `ghcr.io/wsj-br/duplistatus:latest`

### Opción 1: Utilizando Docker Compose {/* #option-1-using-docker-compose */}

Este es el método recomendado para despliegues locales o cuando desea personalizar la configuración. Utiliza un archivo `docker compose` para definir y ejecutar el contenedor con toda su configuración.

```bash	
# download the compose file
wget https://github.com/wsj-br/duplistatus/raw/refs/heads/master/production.yml -O duplistatus.yml
# start the container
docker compose -f duplistatus.yml up -d
```

Comprobar la sección de [Zona horaria](./configure-tz.md) para más detalles sobre cómo ajustar la zona horaria y el formato de número/fecha/hora.

### Opción 2: Utilizando Portainer Stacks (Docker Compose) {/* #option-2-using-portainer-stacks-docker-compose */}

1. Vaya a "Stacks" en su servidor de [Portainer](https://docs.portainer.io/user/docker/stacks) y haga clic en "Añadir stack".
2. Ponga un Nombre a su stack (p. ej., "duplistatus").
3. Elija "Build method" como "Web editor".
4. Copiar y pegar esto en el editor web:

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

5. Comprobar la sección de [Zona horaria](./configure-tz.md) para más detalles sobre cómo ajustar la zona horaria y el formato de número/fecha/hora.
6. Haga clic en "Deploy the stack".

### Opción 3: Utilizando Portainer Stacks (Repositorio de GitHub) {/* #option-3-using-portainer-stacks-github-repository */}

1. En [Portainer](https://docs.portainer.io/user/docker/stacks), vaya a "Stacks" y haga clic en "Añadir stack".
2. Ponga un Nombre a su stack (p. ej., "duplistatus").
3. Elija "Build method" como "Repository".
4. Introduzca la URL del repositorio: `https://github.com/wsj-br/duplistatus.git`
5. En el campo "Compose path", introduzca: `production.yml`
6. (opcional) Establezca las variables de entorno `TZ`, `LANG`, `PWD_ENFORCE` y `PWD_MIN_LEN` en la sección "Environment variables". Comprobar la sección [Timezone](./configure-tz.md) para más Detalles sobre cómo ajustar la zona horaria y el formato de Número/Fecha/Hora. 
6. Haga clic en "Deploy the stack".

### Option 4: Using Docker CLI {/* #option-4-using-docker-cli */}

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

- El volumen `duplistatus_data` se utiliza para el almacenamiento persistente. La imagen del contenedor utiliza `Europe/London` como zona horaria Predeterminada y `en_GB` como Idioma predeterminado.

### Option 5: Using Podman (CLI) `rootless` {/* #option-5-using-podman-cli-rootless */}

Para configuraciones básicas, puede iniciar el contenedor sin configuración de DNS:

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

#### Configuring DNS for Podman Containers {/* #configuring-dns-for-podman-containers */}

Si necesita una configuración de DNS Personalizado (por ejemplo, para Tailscale MagicDNS, redes corporativas o configuraciones de DNS personalizadas), puede Configurar manualmente los Servidores DNS y los dominios de búsqueda.

**Finding your DNS configuration:**

1. **For systemd-resolved systems** (la mayoría de las distribuciones de Linux modernas):

   ```bash
   # Get DNS servers
   resolvectl status | grep "DNS Servers:" | awk '{print "--dns " $3}'
   
   # Get DNS search domains
   resolvectl status | grep "DNS Domain:" | awk '{print "--dns-search " $3}'
   ```

2. **For non-systemd systems** o como alternativa:

   ```bash
   cat /run/systemd/resolve/resolv.conf 2>/dev/null || cat /etc/resolv.conf
   ```

Busque las líneas que comienzan con `nameserver` (para Servidores DNS) y `search` (para dominios de búsqueda). Si no está seguro de su Configuración de DNS o de los dominios de búsqueda de red, consulte a su administrador de red para obtener esta información.

**Ejemplo con configuración de DNS:**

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

Puede especificar varios Servidores DNS añadiendo múltiples indicadores `--dns`:

```bash
--dns 8.8.8.8 --dns 1.1.1.1
```

Puede especificar varios dominios de búsqueda añadiendo múltiples indicadores `--dns-search`:

```bash
--dns-search example.com --dns-search internal.local
```

**Nota**: Omita las direcciones IPv6 (que contienen `:`) y las direcciones de localhost (como `127.0.0.53`) al Configurar los Servidores DNS.

Comprobar la sección [Timezone](./configure-tz.md) para más Detalles sobre cómo ajustar la zona horaria y el formato de Número/Fecha/Hora.

### Option 6: Using Podman Pods {/* #option-6-using-podman-pods */}

Los pods de Podman le permiten ejecutar varios contenedores en un espacio de nombres de red compartido. Esto es útil para realizar pruebas o Cuándo necesita ejecutar duplistatus junto con otros contenedores.

**Basic pod setup:**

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

#### Configuring DNS for Podman Pods {/* #configuring-dns-for-podman-pods */}

Al utilizar pods, la configuración de DNS debe establecerse a nivel de pod, no a nivel de contenedor.
Utilice los mismos métodos descritos en la Opción 5 para encontrar sus servidores DNS y dominios de búsqueda.

**Ejemplo con configuración de DNS:**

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

**Administración del pod:**

```bash
# Stop the pod (stops all containers in the pod)
podman pod stop duplistatus-pod

# Start the pod
podman pod start duplistatus-pod

# Remove the pod and all containers
podman pod rm -f duplistatus-pod
```

## Configuración esencial {/* #essential-configuration */}

1. Configure sus [servidores duplicati](duplicati-server-configuration.md) para enviar mensajes de registro de copia de seguridad a duplistatus (obligatorio). Los administradores pueden aplicar la configuración desde [**Configurar nuevo servidor**](../user-guide/settings/server-settings.md#set-up-new-server). En duplicati 2.0.9.106 y versiones posteriores, la alternativa manual es `--send-http-json-urls` tal como se describe en esa guía.
2. Iniciar sesión en duplistatus: consulte las instrucciones en la [Guía del usuario](../user-guide/overview.md#accessing-the-dashboard).
3. Recopilar registros de copia de seguridad iniciales: **Configurar nuevo servidor** puede recopilarlos de inmediato. También puede usar [Recopilar registros de copia de seguridad](../user-guide/collect-backup-logs.md) para completar la base de datos con datos históricos de copia de seguridad de todos sus servidores duplicati. Esto también actualiza automáticamente los intervalos de Supervisión de copia de seguridad según la configuración de cada servidor.
4. Configurar ajustes del servidor: configure alias y notas del servidor en [Configuración → servidor](../user-guide/settings/server-settings.md) para que su panel sea más informativo.
5. Configurar ajustes de NTFY: establezca notificaciones a través de NTFY en [Configuración → NTFY](../user-guide/settings/ntfy-settings.md).
6. Configurar configuración de correo electrónico: establezca Notificaciones por correo electrónico en [Configuración → Correo electrónico](../user-guide/settings/email-settings.md).
7. Configurar notificaciones de copia de seguridad: establezca notificaciones por copia de seguridad o por servidor en [Configuración → Notificaciones de copia de seguridad](../user-guide/settings/backup-notifications-settings.md).

Consulte las siguientes secciones para configurar ajustes opcionales como la zona horaria, el formato de Número y la [configuración de seguridad](security-configuration.md).
