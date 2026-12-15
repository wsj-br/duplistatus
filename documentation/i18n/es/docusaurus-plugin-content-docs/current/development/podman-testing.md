# Pruebas de Podman {/* #podman-testing */}

Copiar y ejecutar los scripts ubicados en `scripts/podman_testing` en el Servidor de pruebas de Podman.

## Configuración inicial y gestión {/* #initial-setup-and-management */}

1. `copy.docker.duplistatus.local`: Copia la imagen de Docker desde el demonio de Docker local a Podman (para pruebas locales).
2. `copy.docker.duplistatus.remote`: Copia la imagen de Docker desde un servidor de desarrollo remoto a Podman (requiere acceso SSH).
   - Cree la imagen en el servidor de desarrollo usando: `docker build . -t wsj-br/duplistatus:devel`
3. `start.duplistatus`: Inicia el contenedor en modo rootless (sin privilegios de root).
4. `pod.testing`: Prueba el contenedor dentro de un pod de Podman (con privilegios de root).
5. `stop.duplistatus`: Detiene el pod y elimina el contenedor.
6. `clean.duplistatus`: Detiene los contenedores, elimina los pods y limpia las imágenes antiguas.

## Configuración de DNS {/* #dns-configuration */}

Los scripts detectan y configuran automáticamente la configuración de DNS del sistema anfitrión:

- **Detección automática**: Usos `resolvectl status` (systemd-resolved) para extraer servidores DNS y dominios de búsqueda
- **Soporte de reserva**: Utiliza el análisis de `/etc/resolv.conf` en sistemas que no son systemd
- **Filtrado inteligente**: Filtra automáticamente las direcciones de localhost y los servidores de nombres IPv6
- **Funciona con**:
  - Tailscale MagicDNS (100.100.100.100)
  - Servidores DNS corporativos
  - Configuraciones de red estándar
  - Configuraciones de DNS Personalizado

No se necesita configuración manual de DNS: ¡los scripts lo gestionan automáticamente!

## Monitorización y comprobaciones de estado {/* #monitoring-and-health-checks */}

- `check.duplistatus`: Comprueba los registros, la conectividad y el estado de la aplicación.

## Comandos de depuración {/* #debugging-commands */}

- `logs.duplistatus`: Muestra los registros del pod.
- `exec.shell.duplistatus`: Abre un shell en el contenedor.
- `restart.duplistatus`: Detiene el pod, elimina el contenedor, copia la imagen, crea el contenedor e inicia el pod.

## Flujo de trabajo de uso {/* #usage-workflow */}

### Servidor de desarrollo {/* #development-server */}

Cree la imagen de Docker en el servidor de desarrollo:

```bash
docker build . -t wsj-br/duplistatus:devel
```

### Servidor: Podman {/* #podman-server */}

1. Transfiera la imagen de Docker:
   - Use `./copy.docker.duplistatus.local` si Docker y Podman están en la misma máquina
   - Use `./copy.docker.duplistatus.remote` si copia desde un servidor de desarrollo remoto (requiere el archivo `.env` con `REMOTE_USER` y `REMOTE_HOST`)
2. Inicie el contenedor con `./start.duplistatus` (independiente, rootless)
   - O use `./pod.testing` para probar en modo pod (con root)
3. Monitorice con `./check.duplistatus` y `./logs.duplistatus`
4. Detenga con `./stop.duplistatus` cuando termine
5. Use `./restart.duplistatus` para un ciclo de reinicio completo (detener, copiar imagen, iniciar)
   - **Nota**: Este script hace referencia actualmente a `copy.docker.duplistatus`, que debe reemplazarse por la variante `.local` o `.remote`
6. Use `./clean.duplistatus` para eliminar contenedores, pods e imágenes antiguas

# Prueba de la aplicación {/* #testing-the-application */}

Si está ejecutando el servidor de Podman en la misma máquina, utilice `http://localhost:9666`.

Si se encuentra en otro servidor, obtenga la URL con:

```bash
echo "http://$(hostname -I | awk '{print $1}'):9666"
```

## Notas importantes {/* #important-notes */}

### Redes de pods de Podman {/* #podman-pod-networking */}

Al ejecutarse en pods de Podman, la aplicación requiere:
- Configuración de DNS explícita (gestionada automáticamente por el script `pod.testing`)
- Enlace de puerto a Todos los interfaces (`0.0.0.0:9666`)

Los scripts gestionan estos requisitos automáticamente; no se necesita configuración manual.

### Modo rootless frente a modo root {/* #rootless-vs-root-mode */}

- **Modo independiente** (`start.duplistatus`): Se ejecuta sin privilegios de root con `--userns=keep-id`
- **Modo pod** (`pod.testing`): Se ejecuta como root dentro del pod para fines de prueba

Ambos modos funcionan correctamente con la detección automática de DNS.

## Configuración del entorno {/* #environment-configuration */}

Tanto `copy.docker.duplistatus.local` como `copy.docker.duplistatus.remote` requieren un archivo `.env` en el directorio `scripts/podman_testing`:

**Para copia local** (`copy.docker.duplistatus.local`):

```
IMAGE=wsj-br/duplistatus:devel
```

**Para copia remota** (`copy.docker.duplistatus.remote`):

```
IMAGE=wsj-br/duplistatus:devel
REMOTE_USER=your_username
REMOTE_HOST=your_hostname
```

El script `start.duplistatus` requiere un archivo `.env` con al menos la variable `IMAGE`:

```
IMAGE=wsj-br/duplistatus:devel
```

**Nota**: El Mensaje de error del script menciona `REMOTE_USER` y `REMOTE_HOST`, pero estos no son utilizados realmente por `start.duplistatus`; solo se requiere `IMAGE`.
