# Configuration de l'environnement de développement {/* #development-setup */}

## Prérequis {/* #prerequisites */}

- Docker / Docker Compose
- Node.js (voir `engines.node` dans `package.json`)
- pnpm (voir `engines.pnpm` / `packageManager` dans `package.json`)
- SQLite3
- Inkscape (pour la traduction SVG de la documentation et l'exportation PNG ; requis uniquement si vous exécutez `translate` ou `translate:svg`)
- bat/batcat (pour Afficher une jolie Version du `translate:help`)
- direnv (pour charger automatiquement les `.env*` Fichiers)
- Playwright Chromium (exécutez `pnpm take-screenshots:install` après `pnpm install` ; ceci exécute `playwright install chromium`)

## Étapes {/* #steps */}

### 1. Cloner le dépôt : {/* #1-clone-the-repository */}

    ```bash
    git clone https://github.com/wsj-br/duplistatus.git
    cd duplistatus
    ```

### 2. Installer les dépendances (Debian/Ubuntu) : {/* #2-install-dependencies-debianubuntu */}

    ```bash
    sudo apt update
    sudo apt install sqlite3 git inkscape bat -y
    sudo apt install -y build-essential python3 python3-dev python3-setuptools make g++ gcc pkg-config 
    ```

### 3. Supprimer les anciennes installations de Node.js (si déjà installé) {/* #3-remove-old-nodejs-installations-if-you-already-have-it-installed */}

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

### 4. Installer Node.js et pnpm : {/* #4-install-nodejs-and-pnpm */}

    ```bash
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
    source ~/.bashrc
    nvm install --lts
    nvm use --lts
    npm config set allow-scripts=pnpm --location=user
    npm install -g pnpm npm-check-updates doctoc
    ```

### 5. Configurer la prise en charge de direnv {/* #5-set-up-direnv-support */}

Ajouter ces lignes à votre `~/.bashrc` fichier

    ```bash 
    # direnv support (apt install direnv)
    eval "$(direnv hook bash)"
    ```

avec cette commande :

    ```bash 
    (echo "# direnv support (apt install direnv)"; echo 'eval "$(direnv hook bash)') >> ~/.bashrc
    ```

dans le répertoire de base du dépôt, exécutez :

    ```bash
    direnv allow
    ```

Ajouter ces lignes à votre `~/.profile` fichier

    ```bash 
    # export the Bash environment (needed for code editor or AI Agents to load it).
    export BASH_ENV="$HOME/.bashrc"
    ```

avec cette commande :

    ```bash 
    (echo "# export the Bash environment (needed for code editor or AI Agents to load it)."; \
     echo 'export BASH_ENV="$HOME/.bashrc"') >> ~/.profile
    ```

  :::info
  Vous devez rouvrir le terminal ou peut-être Fermer/rouvrir l'éditeur de code (Visual Studio Code, 
  Cursor, Lingma, Antigravity, Zed, ...) pour que ces modifications prennent effet.
  :::

### 6. Créer le `.env` fichier dans le répertoire de base du dépôt avec ces variables. {/* #6-create-the-env-file-at-the-repository-basedir-with-these-variables */}

- Vous pouvez utiliser n'importe quelle valeur pour `VERSION` ; elle sera automatiquement mise à jour lors de l'utilisation des scripts de développement.
- Utilisez des mots de passe aléatoires pour `ADMIN_PASSWORD` et `USER_PASSWORD` ; ces mots de passe seront utilisés dans le `pnpm take-screenshots` script.
- Vous pouvez obtenir la `OPENROUTER_API_KEY` sur [openrouter.ai](https://openrouter.ai).

    ```bash
    VERSION=x.x.x

    # Development user passwords
    ADMIN_PASSWORD="admin_secret"
    USER_PASSWORD="user_secret"


    # Openrouter.ai API key for translation scripts in documentation 
    OPENROUTER_API_KEY=sk-or-v1-your-key-for-translate-files
    ```

## Scripts disponibles {/* #available-scripts */}

Le projet inclut plusieurs scripts npm pour différentes tâches de développement :

### Scripts de développement {/* #development-scripts */}
- `pnpm dev` - Démarre le serveur de développement Next.js (port 8666) et le service cron (port 8667) simultanément via `concurrently` (inclut des vérifications préalables). CTRL-C arrête les deux. `NODE_OPTIONS` pour Next.js charge `scripts/dev-preload.cjs`, qui applique `scripts/peer-ip.cjs` (adresse IP homologue TCP pour les listes d'autorisation IP) et les horodatages des journaux de requêtes.
- `pnpm dev:next` - Démarre uniquement le serveur de développement Next.js sur le port 8666 (sans cron).
- `pnpm build` - Compile l'application pour la production (inclut des vérifications préalables)
- `pnpm lint` - Exécuter ESLint pour Vérifier la qualité du code
- `pnpm typecheck` - Exécuter la vérification de type TypeScript
- `scripts/upgrade-dependencies.sh` — Mise à niveau sécurisée de chaque package de l'espace de travail (détection automatique). Résout les dernières versions avec `npm-check-updates`, installe depuis la racine de l'espace de travail et ne conserve que les mises à niveau qui réussissent le `typecheck`/`lint` de chaque package (les portes homologues épinglent `eslint` / `typescript` quand la pile de lint n'autorise pas la dernière version majeure). Exécute ensuite `pnpm audit` / `audit --fix` et applique de force (et signale) tout correctif de sécurité nécessitant des modifications de code. Actualise le fichier de verrouillage de l'espace de travail et browserslist. Quand `scripts/check-domutils-compat.js` est présent, il signale également si `packages/domutils-compat` peut être supprimé. Préférez `source ./scripts/upgrade-dependencies.sh` pour que **nvm** s'applique à votre shell ; en CI ou en automatisation, utilisez `CI=1` ou `UPGRADE_ALLOW_EXEC=1` lors de l'exécution directe du fichier. Voir aussi `scripts/upgrade-tools.sh` pour les outils Node/pnpm uniquement.
- `pnpm check:domutils-compat` — Signale si `packages/domutils-compat` est toujours requis. Le script de mise à niveau exécute cette vérification automatiquement. Supprimez ce wrapper temporaire uniquement quand la vérification indique qu'aucun package installé n'a encore besoin des assistants `domutils` restaurés.
- `scripts/clean-workspace.sh` - Nettoyer l'espace de travail
- `pnpm i18n:tools --local` / `--remote` — Lier un checkout `ai-i18n-tools` frère ou restaurer le dernier package npm (`scripts/link-ai-i18n-tools.sh`). Redémarrez `pnpm dev` après le basculement afin que le serveur Next.js prenne en compte le checkout lié. Ne validez pas le spécificateur `link:`.

**Remarque :** Le script `preinstall` impose automatiquement pnpm comme gestionnaire de paquets.

### Scripts de documentation {/* #documentation-scripts */}

Ces scripts doivent être exécutés depuis le répertoire `documentation/` :

- `pnpm start` - Compile et sert le site de documentation en mode production (port 3000 Par défaut)
- `pnpm start:en` - Démarre le serveur de développement de la documentation en anglais (rechargement à chaud Activé)
- `pnpm start:fr` - Démarre le serveur de développement de la documentation en français (rechargement à chaud Activé)
- `pnpm start:de` - Démarre le serveur de développement de la documentation en allemand (rechargement à chaud Activé)
- `pnpm start:es` - Démarre le serveur de développement de la documentation en espagnol (rechargement à chaud Activé)
- `pnpm start:pt-br` - Démarre le serveur de développement de la documentation en portugais (Brésil) (rechargement à chaud Activé)
- `pnpm build` - Compile le site de documentation pour la production
- `pnpm write-translations` - Extrait les chaînes traduisibles de la documentation
- `pnpm translate` - Traduit les Fichiers de documentation à l'aide de l'IA (voir [Translation Workflow](translation-workflow))
- `pnpm lint` - Exécute ESLint sur les Fichiers source de la documentation

Les serveurs de développement (`start:*`) fournissent le remplacement de module à chaud pour un développement rapide. Le port Par défaut est 3000.

### Scripts de production {/* #production-scripts */}
- `pnpm build-local` - Compile et prépare pour la production locale (inclut des vérifications préalables, copie les Fichiers statiques vers le répertoire autonome)
- `pnpm start-local` - Démarre le Serveur de production localement (port 8666, inclut des vérifications préalables). **Remarque :** Exécutez `pnpm build-local` d'abord. Démarre le serveur autonome avec `--require ./scripts/peer-ip.cjs`.
- `pnpm start` - Démarre le Serveur de production (port 9666) avec le même préchargement peer-ip. Docker utilise `docker-entrypoint.sh` pour charger le même script.

### Scripts Docker {/* #docker-scripts */}
- `pnpm docker:up` - Démarre la pile Docker Compose
- `pnpm docker:down` - Arrête la pile Docker Compose
- `pnpm docker:clean` - Nettoie l'environnement Docker et le cache
- `pnpm docker:devel` - Compile une image Docker de développement étiquetée comme `wsj-br/duplistatus:devel`

### Scripts du service Cron {/* #cron-service-scripts */}
- `pnpm cron:start` - Démarre le service cron en mode production
- `pnpm cron:dev` - Démarre uniquement le service cron en mode développement avec surveillance des Fichiers (port 8667). Généralement inutile lors de l'utilisation de `pnpm dev`, qui démarre déjà cron.
- `pnpm cron:start-local` - Démarre le service cron localement pour Tester (port 8667)

### Scripts de test {/* #test-scripts */}
- `pnpm generate-test-data` - Génère des données de Sauvegarde de test (nécessite le paramètre --servers=N)
- `pnpm validate-csv-export` - Valide la fonctionnalité d'export CSV
- `pnpm test-entrypoint` - Tester le script de point d'entrée Docker en développement local (voir [Test Scripts](test-scripts))
- `pnpm take-screenshots` - Capture des captures d'écran pour la documentation (voir [Documentation Tools](documentation-tools))

Les vérifications en retard, les contrôles de santé cron et les tests SMTP sont effectués via l'application en cours d'exécution et `curl` (voir [Test Scripts](test-scripts)) ; les anciens assistants autonomes `pnpm` pour ceux-ci ont été supprimés.
