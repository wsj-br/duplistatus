# Configuração de desenvolvimento {/* #development-setup */}

## Pré-requisitos {/* #prerequisites */}

- Docker / Docker Compose
- Node.js (consulte `engines.node` em `package.json`)
- pnpm (consulte `engines.pnpm` / `packageManager` em `package.json`)
- SQLite3
- Inkscape (para tradução de SVG de documentação e exportação de PNG; necessário apenas se você executar `translate` ou `translate:svg`)
- bat/batcat (para Exibir uma Versão formatada do `translate:help`)
- direnv (para carregar automaticamente os Arquivos `.env*`)
- Playwright Chromium (execute `pnpm take-screenshots:install` após `pnpm install`; isso executa `playwright install chromium`)

## Etapas {/* #steps */}

### 1. Clone o repositório: {/* #1-clone-the-repository */}

    ```bash
    git clone https://github.com/wsj-br/duplistatus.git
    cd duplistatus
    ```

### 2. Instale as dependências (Debian/Ubuntu): {/* #2-install-dependencies-debianubuntu */}

    ```bash
    sudo apt update
    sudo apt install sqlite3 git inkscape bat -y
    sudo apt install -y build-essential python3 python3-dev python3-setuptools make g++ gcc pkg-config 
    ```

### 3. Remova instalações antigas do Node.js (se você já as tiver instaladas) {/* #3-remove-old-nodejs-installations-if-you-already-have-it-installed */}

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

### 4. Instale o Node.js e o pnpm: {/* #4-install-nodejs-and-pnpm */}

    ```bash
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
    source ~/.bashrc
    nvm install --lts
    nvm use --lts
    npm config set allow-scripts=pnpm --location=user
    npm install -g pnpm npm-check-updates doctoc
    ```

### 5. Configure o suporte ao direnv {/* #5-set-up-direnv-support */}

Adicionar estas linhas ao seu arquivo `~/.bashrc`

    ```bash 
    # direnv support (apt install direnv)
    eval "$(direnv hook bash)"
    ```

com este comando:

    ```bash 
    (echo "# direnv support (apt install direnv)"; echo 'eval "$(direnv hook bash)') >> ~/.bashrc
    ```

no diretório base do repositório, execute:

    ```bash
    direnv allow
    ```

Adicionar estas linhas ao seu arquivo `~/.profile`

    ```bash 
    # export the Bash environment (needed for code editor or AI Agents to load it).
    export BASH_ENV="$HOME/.bashrc"
    ```

com este comando:

    ```bash 
    (echo "# export the Bash environment (needed for code editor or AI Agents to load it)."; \
     echo 'export BASH_ENV="$HOME/.bashrc"') >> ~/.profile
    ```

  :::info
  Você precisa reabrir o terminal ou pode precisar Fechar/reabrir o editor de código IDE (Visual Studio Code, 
  Cursor, Lingma, Antigravity, Zed, ...) para que essas alterações entrem em vigor.
  :::

### 6. Crie o arquivo `.env` no diretório base do repositório com estas variáveis. {/* #6-create-the-env-file-at-the-repository-basedir-with-these-variables */}

- Você pode usar qualquer valor para `VERSION`; ele será atualizado automaticamente ao usar os scripts de desenvolvimento.
- Use senhas aleatórias para `ADMIN_PASSWORD` e `USER_PASSWORD`; essas senhas serão usadas no script `pnpm take-screenshots`.
- Você pode obter a `OPENROUTER_API_KEY` em [openrouter.ai](https://openrouter.ai).

    ```bash
    VERSION=x.x.x

    # Development user passwords
    ADMIN_PASSWORD="admin_secret"
    USER_PASSWORD="user_secret"


    # Openrouter.ai API key for translation scripts in documentation 
    OPENROUTER_API_KEY=sk-or-v1-your-key-for-translate-files
    ```

## Scripts disponíveis {/* #available-scripts */}

O projeto inclui vários scripts npm para diferentes tarefas de desenvolvimento:

### Scripts de Desenvolvimento {/* #development-scripts */}
- `pnpm dev` - Inicia o servidor de desenvolvimento Next.js (porta 8666) e o serviço cron (porta 8667) juntos via `concurrently` (inclui verificações prévias). CTRL-C interrompe ambos. `NODE_OPTIONS` para Next.js carrega `scripts/dev-preload.cjs`, que aplica `scripts/peer-ip.cjs` (endereço de par TCP para listas de permissão de IP) e carimbos de data/hora de log de solicitação.
- `pnpm dev:next` - Inicia apenas o servidor de desenvolvimento Next.js na porta 8666 (sem cron).
- `pnpm build` - Compila a aplicação para produção (inclui verificações prévias)
- `pnpm lint` - Executa o ESLint para Verificar a qualidade do código
- `pnpm typecheck` - Executa a verificação de tipos do TypeScript
- `scripts/upgrade-dependencies.sh` — Atualização segura para compilação de cada pacote do workspace (detectado automaticamente). Resolve as versões mais recentes com `npm-check-updates`, instala a partir da raiz do workspace e mantém apenas as atualizações que passam no `typecheck`/`lint` de cada pacote (os peer gates fixam `eslint` / `typescript` quando a pilha de lint não permite a versão principal mais recente). Em seguida, executa `pnpm audit` / `audit --fix` e aplica à força (e relata) qualquer correção de segurança que exija alterações no código. Atualiza o arquivo de bloqueio do workspace e o browserslist. Quando `scripts/check-domutils-compat.js` está presente, também relata se `packages/domutils-compat` pode ser removido. Prefira `source ./scripts/upgrade-dependencies.sh` para que o **nvm** seja aplicado ao seu shell; em CI ou automação, use `CI=1` ou `UPGRADE_ALLOW_EXEC=1` ao executar o arquivo diretamente. Consulte também `scripts/upgrade-tools.sh` apenas para ferramentas Node/pnpm.
- `pnpm check:domutils-compat` — Relata se `packages/domutils-compat` ainda é necessário. O script de atualização executa esta verificação automaticamente. Remova esse wrapper temporário apenas Quando a verificação indicar que nenhum pacote instalado ainda precisa dos auxiliares `domutils` restaurados.
- `scripts/clean-workspace.sh` - Limpa o workspace
- `pnpm i18n:tools --local` / `--remote` — Vincula um checkout de `ai-i18n-tools` irmão ou restaura o pacote npm mais recente (`scripts/link-ai-i18n-tools.sh`). Reinicie o `pnpm dev` após a alternância para que o servidor Next.js reconheça o checkout vinculado. Não confirme o especificador `link:`.

**Nota:** O script `preinstall` impõe automaticamente o pnpm como o gerenciador de pacotes.

### Scripts de Documentação {/* #documentation-scripts */}

Estes scripts devem ser executados a partir do diretório `documentation/`:

- `pnpm start` - Compila e serve o site de documentação em modo de produção (porta 3000 por padrão)
- `pnpm start:en` - Inicia o servidor de desenvolvimento da documentação em inglês (recarregamento a quente habilitado)
- `pnpm start:fr` - Inicia o servidor de desenvolvimento da documentação no idioma francês (recarregamento a quente habilitado)
- `pnpm start:de` - Inicia o servidor de desenvolvimento da documentação no idioma alemão (recarregamento a quente habilitado)
- `pnpm start:es` - Inicia o servidor de desenvolvimento da documentação no idioma espanhol (recarregamento a quente habilitado)
- `pnpm start:pt-br` - Inicia o servidor de desenvolvimento da documentação no idioma português (Brasil) (recarregamento a quente habilitado)
- `pnpm build` - Compila o site de documentação para produção
- `pnpm write-translations` - Extrai strings traduzíveis da documentação
- `pnpm translate` - Traduz arquivos de documentação usando IA (veja [Fluxo de Trabalho de Tradução](translation-workflow))
- `pnpm lint` - Executa o ESLint nos arquivos de origem da documentação

Os servidores de desenvolvimento (`start:*`) fornecem substituição de módulo a quente para desenvolvimento rápido. A porta padrão é 3000.

### Scripts de Produção {/* #production-scripts */}
- `pnpm build-local` - Compila e prepara para produção local (inclui verificações prévias, copia arquivos estáticos para o diretório standalone)
- `pnpm start-local` - Inicia o servidor de produção localmente (porta 8666, inclui verificações prévias). **Nota:** Execute `pnpm build-local` primeiro. Inicia o servidor standalone com `--require ./scripts/peer-ip.cjs`.
- `pnpm start` - Inicia o servidor de produção (porta 9666) com o mesmo preload de peer-ip. O Docker usa `docker-entrypoint.sh` para carregar o mesmo script.

### Scripts Docker {/* #docker-scripts */}
- `pnpm docker:up` - Inicia a stack do Docker Compose
- `pnpm docker:down` - Para a stack do Docker Compose
- `pnpm docker:clean` - Limpa o ambiente e o cache do Docker
- `pnpm docker:devel` - Compila uma imagem Docker de desenvolvimento marcada como `wsj-br/duplistatus:devel`

### Scripts do Serviço Cron {/* #cron-service-scripts */}
- `pnpm cron:start` - Inicia o serviço cron em modo de produção
- `pnpm cron:dev` - Inicia apenas o serviço cron em modo de desenvolvimento com monitoramento de arquivos (porta 8667). Geralmente desnecessário ao usar `pnpm dev`, que já inicia o cron.
- `pnpm cron:start-local` - Inicia o serviço cron localmente para Testar (porta 8667)

### Scripts de Teste {/* #test-scripts */}
- `pnpm generate-test-data` - Gera dados de Backup de teste (requer o parâmetro --servers=N)
- `pnpm validate-csv-export` - Valida a funcionalidade de exportação CSV
- `pnpm test-entrypoint` - Testar script de entrypoint do Docker no desenvolvimento local (veja [Scripts de Teste](test-scripts))
- `pnpm take-screenshots` - Tira capturas de tela para a documentação (veja [Ferramentas de Documentação](documentation-tools))

Verificações de itens atrasado, verificações de integridade do cron e testes de SMTP são feitos através da aplicação em execução e `curl` (veja [Scripts de Teste](test-scripts)); os antigos auxiliares standalone `pnpm` para isso foram removidos.
