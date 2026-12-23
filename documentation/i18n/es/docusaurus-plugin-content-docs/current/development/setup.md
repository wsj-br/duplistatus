# Configuración del desarrollo {/* #development-setup */}

## Requisitos previos {/* #prerequisites */}

- Docker / Docker Compose
- Node.js (consulte `engines.node` en `package.json`)
- pnpm (consulte `engines.pnpm` / `packageManager` en `package.json`)
- SQLite3
- Inkscape (para la traducción de SVG de la documentación y exportación a PNG; requerido solo si ejecuta `translate` o `translate:svg`)
- bat/batcat (para Mostrar una versión bonita de los `translate:help`)
- direnv (para cargar automáticamente los `.env*` archivos)
- Playwright Chromium (ejecute `pnpm take-screenshots:install` después de `pnpm install`; esto ejecuta `playwright install chromium`)

## Pasos {/* #steps */}

### 1. Clonar el repositorio: {/* #1-clone-the-repository */}

    ```bash
    git clone https://github.com/wsj-br/duplistatus.git
    cd duplistatus
    ```

### 2. Instalar dependencias (Debian/Ubuntu): {/* #2-install-dependencies-debianubuntu */}

    ```bash
    sudo apt update
    sudo apt install sqlite3 git inkscape bat -y
    sudo apt install -y build-essential python3 python3-dev python3-setuptools make g++ gcc pkg-config 
    ```

### 3. Eliminar instalaciones antiguas de Node.js (si ya las tiene instaladas) {/* #3-remove-old-nodejs-installations-if-you-already-have-it-installed */}

    ```bash
    sudo apt-get purge nodejs npm -y
    sudo apt-get autoremove -y
    sudo rm -rf /usr/local/bin/npm 
    sudo rm -rf /usr/local/share/man/man1/node* 
    sudo rm -rf /usr/local/lib/dtrace/node.d
    rm -rf ~/.npm
    rm -rf ~/.node-gyp
    sudo rm -rf /opt/local/bin/node
    sudo rm -rf /opt/local/include/node
    sudo rm -rf /opt/local/lib/node_modules
    sudo rm -rf /usr/local/lib/node*
    sudo rm -rf /usr/local/include/node*
    sudo rm -rf /usr/local/bin/node*
    ```

### 4. Instalar Node.js y pnpm: {/* #4-install-nodejs-and-pnpm */}

    ```bash
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
    source ~/.bashrc
    nvm install --lts
    nvm use --lts
    npm config set allow-scripts=pnpm --location=user
    npm install -g pnpm npm-check-updates doctoc
    ```

### 5. Configurar la compatibilidad con direnv {/* #5-set-up-direnv-support */}

Añadir estas líneas a su archivo `~/.bashrc`

    ```bash 
    # direnv support (apt install direnv)
    eval "$(direnv hook bash)"
    ```

con este comando:

    ```bash 
    (echo "# direnv support (apt install direnv)"; echo 'eval "$(direnv hook bash)') >> ~/.bashrc
    ```

en el directorio base del repositorio, ejecute:

    ```bash
    direnv allow
    ```

Añadir estas líneas a su archivo `~/.profile`

    ```bash 
    # export the Bash environment (needed for code editor or AI Agents to load it).
    export BASH_ENV="$HOME/.bashrc"
    ```

con este comando:

    ```bash 
    (echo "# export the Bash environment (needed for code editor or AI Agents to load it)."; \
     echo 'export BASH_ENV="$HOME/.bashrc"') >> ~/.profile
    ```

  :::info
  Debe volver a abrir el terminal o es posible que deba Cerrar/volver a abrir el editor de código IDE (Visual Studio Code, 
  Cursor, Lingma, Antigravity, Zed, ...) para que estos cambios surtan efecto.
  :::

### 6. Crear el archivo `.env` en el directorio base del repositorio con estas variables. {/* #6-create-the-env-file-at-the-repository-basedir-with-these-variables */}

- Puede usar cualquier valor para `VERSION`; se actualizará automáticamente al usar los scripts de desarrollo.
- Use contraseñas aleatorias para `ADMIN_PASSWORD` y `USER_PASSWORD`; estas contraseñas se usarán en el script `pnpm take-screenshots`.
- Puede obtener la `OPENROUTER_API_KEY` en [openrouter.ai](https://openrouter.ai).

    ```bash
    VERSION=x.x.x

    # Development user passwords
    ADMIN_PASSWORD="admin_secret"
    USER_PASSWORD="user_secret"


    # Openrouter.ai API key for translation scripts in documentation 
    OPENROUTER_API_KEY=sk-or-v1-your-key-for-translate-files
    ```

## Scripts disponibles {/* #available-scripts */}

El proyecto incluye varios scripts de npm para diferentes tareas de desarrollo:

### Scripts de desarrollo {/* #development-scripts */}
- `pnpm dev` - Inicia el servidor de desarrollo de Next.js (puerto 8666) y el servicio cron (puerto 8667) conjuntamente mediante `concurrently` (incluye comprobaciones previas). CTRL-C detiene ambos. `NODE_OPTIONS` para Next.js carga `scripts/dev-preload.cjs`, que aplica `scripts/peer-ip.cjs` (dirección de par TCP para listas de permitidos de IP) y marcas de tiempo de registro de solicitudes.
- `pnpm dev:next` - Inicia solo el servidor de desarrollo de Next.js en el puerto 8666 (sin cron).
- `pnpm build` - Compila la aplicación para producción (incluye comprobaciones previas)
- `pnpm lint` - Ejecutar ESLint para Comprobar la calidad del código
- `pnpm typecheck` - Ejecutar la comprobación de tipos de TypeScript
- `scripts/upgrade-dependencies.sh` — Actualización segura para la compilación de cada paquete del espacio de trabajo (detectado automáticamente). Resuelve las versiones más recientes con `npm-check-updates`, realiza la instalación desde la raíz del espacio de trabajo y mantiene solo las actualizaciones que superan `typecheck`/`lint` de cada paquete (las puertas de pares fijan `eslint` / `typescript` cuando la pila de lint no permite la versión principal más reciente). A continuación, ejecuta `pnpm audit` / `audit --fix` y aplica (e informa) cualquier corrección de seguridad que requiera cambios en el código. Actualiza el archivo de bloqueo del espacio de trabajo y browserslist. Cuándo `scripts/check-domutils-compat.js` está presente, también informa si `packages/domutils-compat` se puede eliminar. Se prefiere `source ./scripts/upgrade-dependencies.sh` para que **nvm** se aplique a su shell; en CI o automatización, utilice `CI=1` o `UPGRADE_ALLOW_EXEC=1` al ejecutar el archivo directamente. Consulte también `scripts/upgrade-tools.sh` solo para herramientas de Node/pnpm.
- `pnpm check:domutils-compat` — Informa si `packages/domutils-compat` sigue siendo necesario. El script de actualización ejecuta esta comprobación automáticamente. Elimine ese contenedor temporal solo cuando la comprobación indique que ningún paquete instalado necesita los asistentes `domutils` restaurados.
- `scripts/clean-workspace.sh` - Limpiar el espacio de trabajo
- `pnpm i18n:tools --local` / `--remote` — Vincular un checkout de `ai-i18n-tools` relacionado o restaurar el paquete npm más reciente (`scripts/link-ai-i18n-tools.sh`). Reinicie `pnpm dev` después de cambiar para que el servidor de Next.js detecte el checkout vinculado. No confirme el especificador `link:`.

**Nota:** El script `preinstall` aplica automáticamente pnpm como gestor de paquetes.

### Scripts de documentación {/* #documentation-scripts */}

Estos scripts deben ejecutarse desde el directorio `documentation/`:

- `pnpm start` - Compila y sirve el sitio de documentación en modo de producción (puerto 3000 de forma Predeterminada)
- `pnpm start:en` - Inicia el servidor de desarrollo de documentación en inglés (recarga en caliente Habilitado)
- `pnpm start:fr` - Inicia el servidor de desarrollo de documentación en la configuración regional francesa (recarga en caliente Habilitado)
- `pnpm start:de` - Inicia el servidor de desarrollo de documentación en la configuración regional alemana (recarga en caliente Habilitado)
- `pnpm start:es` - Inicia el servidor de desarrollo de documentación en la configuración regional española (recarga en caliente Habilitado)
- `pnpm start:pt-br` - Inicia el servidor de desarrollo de documentación en la configuración regional de portugués (Brasil) (recarga en caliente Habilitado)
- `pnpm build` - Compila el sitio de documentación para producción
- `pnpm write-translations` - Extrae cadenas traducibles de la documentación
- `pnpm translate` - Traduce Archivos de documentación mediante IA (consulte [Translation Workflow](translation-workflow))
- `pnpm lint` - Ejecuta ESLint en los archivos fuente de la documentación

Los servidores de desarrollo (`start:*`) proporcionan reemplazo de módulos en caliente para un desarrollo rápido. El puerto Predeterminado es 3000.

### Scripts de producción {/* #production-scripts */}
- `pnpm build-local` - Compila y prepara para la producción local (incluye comprobaciones previas, copia archivos estáticos al directorio independiente)
- `pnpm start-local` - Inicia el servidor de producción localmente (puerto 8666, incluye comprobaciones previas). **Nota:** Ejecute `pnpm build-local` primero. Inicia el servidor independiente con `--require ./scripts/peer-ip.cjs`.
- `pnpm start` - Inicia el servidor de producción (puerto 9666) con la misma precarga de IP de par. Docker utiliza `docker-entrypoint.sh` para cargar el mismo script.

### Scripts de Docker {/* #docker-scripts */}
- `pnpm docker:up` - Inicia la pila de Docker Compose
- `pnpm docker:down` - Detiene la pila de Docker Compose
- `pnpm docker:clean` - Limpia el entorno y la caché de Docker
- `pnpm docker:devel` - Compila una imagen de Docker de desarrollo etiquetada como `wsj-br/duplistatus:devel`

### Scripts del servicio Cron {/* #cron-service-scripts */}
- `pnpm cron:start` - Inicia el servicio cron en modo de producción
- `pnpm cron:dev` - Inicia solo el servicio cron en modo de desarrollo con vigilancia de archivos (puerto 8667). Generalmente innecesario cuando se utiliza `pnpm dev`, que ya inicia cron.
- `pnpm cron:start-local` - Inicia el servicio cron localmente para Probar (puerto 8667)

### Scripts de prueba {/* #test-scripts */}
- `pnpm generate-test-data` - Genera datos de Copia de seguridad de prueba (requiere el parámetro --servers=N)
- `pnpm validate-csv-export` - Valida la funcionalidad de exportación CSV
- `pnpm test-entrypoint` - Probar el script de punto de entrada de Docker en el desarrollo local (consulte [Test Scripts](test-scripts))
- `pnpm take-screenshots` - Toma capturas de pantalla para la documentación (consulte [Documentation Tools](documentation-tools))

Las comprobaciones atrasada, las comprobaciones de estado de cron y las pruebas SMTP se realizan a través de la aplicación en ejecución y `curl` (consulte [Test Scripts](test-scripts)); los antiguos ayudantes independientes `pnpm` para ello fueron eliminados.
