# Referência de desenvolvimento {/* #development-reference */}

## Organização do código {/* #code-organisation */}

- **Components**: `src/components/` com subdiretórios:
  - `ui/` - componentes shadcn/ui e elementos de interface reutilizáveis
  - `dashboard/` - componentes específicos do painel
  - `settings/` - componentes da página de Configurações
  - `server-details/` - componentes da página de detalhes do Servidor
- **API Routes**: `src/app/api/` com estrutura de endpoint RESTful (consulte [Referência da API](../api-reference/overview))
- **Database**: SQLite com better-sqlite3, utilitários em `src/lib/db-utils.ts`, migrações em `src/lib/db-migrations.ts`
- **Types**: interfaces TypeScript em `src/lib/types.ts`
- **Configuration**: configurações Padrão em `src/lib/default-config.ts`
- **Cron Service**: `src/cron-service/` (executado na Porta 8667 em dev, 9667 em prod)
- **Scripts**: scripts utilitários no diretório `scripts/`
- **Security**: proteção CSRF em `src/lib/csrf-middleware.ts`, use o middleware `withCSRF` para endpoints protegidos

## Testes e depuração {/* #testing--debugging */}

- Geração de dados de teste: `pnpm generate-test-data --servers=N`
- Teste de notificação: endpoint `/api/notifications/test`
- Verificações de integridade do Cron: `curl http://localhost:8667/health` ou `curl http://localhost:8666/api/cron/health`
- Teste de Backup atrasado: **Configurações → Monitoramento de backup** (**Testar backups atrasados**), ou `POST /api/notifications/check-overdue` com autenticação
- Modo de desenvolvimento: log detalhado e armazenamento em arquivo JSON
- Manutenção do banco de dados: use o menu de Manutenção do banco de dados para operações de limpeza
- Pré-verificações: `scripts/pre-checks.sh` para solucionar problemas de inicialização

## Referências de desenvolvimento {/* #development-references */}

- Endpoints da API: consulte [Referência da API](../api-reference/overview)
- Esquema do banco de dados: consulte [Esquema do banco de dados](database)
- Siga os padrões em `src/lib/db-utils.ts` para operações de banco de dados

## Frameworks e bibliotecas {/* #frameworks--libraries */}

:::info
Para Versão exatas, consulte [`package.json`](https://github.com/wsj-br/duplistatus/blob/master/package.json) (`dependencies`, `devDependencies`, `engines` e `packageManager`). A lista abaixo é intencionalmente leve em relação à Versão para que permaneça precisa durante as atualizações de dependências.
:::

### Runtime e gerenciamento de pacotes {/* #runtime--package-management */}
- Node.js (consulte `engines.node`)
- pnpm (imposto via script `preinstall`; consulte `engines.pnpm` / `packageManager`)

### Frameworks e bibliotecas principais {/* #core-frameworks--libraries */}
- Next.js (App Router)
- React e React-DOM
- Radix UI (primitivas `@radix-ui/react-*`)
- Tailwind CSS v4 + tailwindcss-animate
- better-sqlite3
- Recharts, react-day-picker, react-hook-form, react-datepicker
- lucide-react, clsx, class-variance-authority
- date-fns, uuid
- bcrypt
- express (serviço cron), node-cron
- nodemailer, qrcode
- `@css-inline/css-inline` (inlining de CSS de e-mail)
- ai-i18n-tools, i18next, react-i18next (pipeline de tradução de UI + documentação)

### Verificação de tipos e Linting {/* #type-checking--linting */}
- TypeScript (modo estrito)
- TSX (para executar scripts TypeScript)
- ESLint (configuração flat `eslint.config.mjs` + `eslint-config-next`; execute via `pnpm lint` → `eslint .`)
- webpack

### Build & Deployment {/* #build--deployment */}
- Saída standalone do Next.js (`output: 'standalone'`) com ponto de entrada de contêiner iniciando `server.js`. O rastreamento de arquivos ainda é executado para a imagem de runtime do Docker; `outputFileTracingExcludes` em `next.config.ts` descarta pacotes exclusivos de build (webpack, nativos do compilador SWC, esbuild, minificadores de CSS) e pré-builds `better-sqlite3` que não sejam Linux e binários css-inline. Não exclua `@swc/helpers`, `sharp`, pré-builds de sqlite para Linux ou nativos css-inline para Linux.
- Docker (base node:alpine) com builds de arquitetura múltipla (AMD64, ARM64). A imagem compila apenas o aplicativo Next.js (não o site Docusaurus); a versão do pnpm é obtida de `packageManager` em `package.json`
- Workflows de GitHub Actions para CI/CD
- Inkscape para logotipos e imagens
- Docusaurus para documentação
- Greenfish Icon Editor para ícones

### Configuração do Projeto {/* #project-configuration */}
- `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`
- `pnpm-workspace.yaml`, `components.json` (shadcn/ui)

## Recursos do Sistema {/* #system-features */}

- **Serviço Cron**: Serviço separado para tarefas agendadas, iniciado por `docker-entrypoint.sh` em implantações Docker
- **Notificações**: Integração com ntfy.sh e e-mail SMTP (nodemailer), modelos configuráveis
- **Atualização automática**: Atualização automática configurável para o painel e páginas de detalhes
