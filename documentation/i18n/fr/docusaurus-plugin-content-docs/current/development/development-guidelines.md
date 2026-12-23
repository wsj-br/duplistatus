# Référence de développement {/* #development-reference */}

## Organisation du code {/* #code-organisation */}

- **Components** : `src/components/` avec sous-répertoires :
  - `ui/` - composants shadcn/ui et éléments d'interface réutilisables
  - `dashboard/` - composants spécifiques au tableau de bord
  - `settings/` - composants de la Page Paramètres
  - `server-details/` - composants de la page de détails du Serveur
- **API Routes** : `src/app/api/` avec une structure de points de terminaison RESTful (voir [API Reference](../api-reference/overview))
- **Database** : SQLite avec better-sqlite3, utilitaires dans `src/lib/db-utils.ts`, migrations dans `src/lib/db-migrations.ts`
- **Types** : interfaces TypeScript dans `src/lib/types.ts`
- **Configuration** : Configurations Par défaut dans `src/lib/default-config.ts`
- **Cron Service** : `src/cron-service/` (s'exécute sur le Port 8667 en dev, 9667 en prod)
- **Scripts** : Scripts utilitaires dans le répertoire `scripts/`
- **Security** : Protection CSRF dans `src/lib/csrf-middleware.ts`, utilisez le middleware `withCSRF` pour les points de terminaison protégés

## Tests et débogage {/* #testing--debugging */}

- Génération de données de test : `pnpm generate-test-data --servers=N`
- Test de notification : point de terminaison `/api/notifications/test`
- Vérifications de santé Cron : `curl http://localhost:8667/health` ou `curl http://localhost:8666/api/cron/health`
- Test de Sauvegarde en retard : **Paramètres → Surveillance des sauvegardes** (**Tester les sauvegardes en retard**), ou `POST /api/notifications/check-overdue` avec authentification
- Mode développement : journalisation détaillée et Stockage de fichiers JSON
- Maintenance de la base de données : utilisez le menu Maintenance de la base de données pour les opérations de nettoyage
- Pré-vérifications : `scripts/pre-checks.sh` pour le dépannage des problèmes au démarrage

## Références de développement {/* #development-references */}

- Points de terminaison API : Voir [API Reference](../api-reference/overview)
- Schéma de base de données : Voir [Database Schema](database)
- Suivez les modèles dans `src/lib/db-utils.ts` pour les opérations de base de données

## Frameworks et bibliothèques {/* #frameworks--libraries */}

:::info
Pour les versions exactes, voir [`package.json`](https://github.com/wsj-br/duplistatus/blob/master/package.json) (`dependencies`, `devDependencies`, `engines` et `packageManager`). La liste ci-dessous est volontairement légère en termes de Version pour rester précise malgré les mises à jour des dépendances.
:::

### Runtime et gestion des paquets {/* #runtime--package-management */}
- Node.js (voir `engines.node`)
- pnpm (imposé via le script `preinstall` ; voir `engines.pnpm` / `packageManager`)

### Frameworks et bibliothèques principaux {/* #core-frameworks--libraries */}
- Next.js (App Router)
- React et React-DOM
- Radix UI (primitives `@radix-ui/react-*`)
- Tailwind CSS v4 + tailwindcss-animate
- better-sqlite3
- Recharts, react-day-picker, react-hook-form, react-datepicker
- lucide-react, clsx, class-variance-authority
- date-fns, uuid
- bcrypt
- express (service cron), node-cron
- nodemailer, qrcode
- `@css-inline/css-inline` (inlining CSS pour e-mail)
- ai-i18n-tools, i18next, react-i18next (pipeline de traduction de l'interface utilisateur et de la documentation)

### Vérification de type et linting {/* #type-checking--linting */}
- TypeScript (mode strict)
- TSX (pour exécuter des scripts TypeScript)
- ESLint (configuration flat `eslint.config.mjs` + `eslint-config-next` ; exécution via `pnpm lint` → `eslint .`)
- webpack

### Build & Deployment {/* #build--deployment */}
- Sortie autonome Next.js (`output: 'standalone'`) avec point d'entrée de conteneur démarrant `server.js`. Le traçage de fichiers s'exécute toujours pour l'image d'exécution Docker ; `outputFileTracingExcludes` dans `next.config.ts` supprime les paquets de build uniquement (webpack, binaires natifs du compilateur SWC, esbuild, minificateurs CSS) ainsi que les pré-builds `better-sqlite3` non-Linux et les binaires css-inline. N'excluez pas `@swc/helpers`, `sharp`, les pré-builds sqlite Linux ou les binaires natifs css-inline Linux.
- Docker (base node:alpine) avec builds multi-architectures (AMD64, ARM64). L'image construit uniquement l'application Next.js (pas le site Docusaurus) ; la version pnpm est extraite de `packageManager` dans `package.json`
- Workflows GitHub Actions pour l'intégration et le déploiement continus (CI/CD)
- Inkscape pour les logos et les images
- Docusaurus pour la documentation
- Greenfish Icon Editor pour les icônes

### Configuration du projet {/* #project-configuration */}
- `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`
- `pnpm-workspace.yaml`, `components.json` (shadcn/ui)

## Fonctionnalités du Système {/* #system-features */}

- **Service Cron** : service distinct pour les tâches planifiées, démarré par `docker-entrypoint.sh` dans les déploiements Docker
- **Notifications** : intégration ntfy.sh et e-mail SMTP (nodemailer), Modèles configurables
- **Actualisation automatique** : actualisation automatique configurable pour le tableau de bord et les pages de détail
