# Entwicklungsreferenz {/* #development-reference */}

## Code-Organisation {/* #code-organisation */}

- **Komponenten**: `src/components/` mit Unterverzeichnissen:
  - `ui/` – shadcn/ui-Komponenten und wiederverwendbare UI-Elemente
  - `dashboard/` – Dashboard-spezifische Komponenten
  - `settings/` – Komponenten für die Seite Einstellungen
  - `server-details/` – Komponenten für die Server-Detailseite
- **API-Routen**: `src/app/api/` mit RESTful-Endpunktstruktur (siehe [API-Referenz](../api-reference/overview))
- **Datenbank**: SQLite mit better-sqlite3, Dienstprogramme in `src/lib/db-utils.ts`, Migrationen in `src/lib/db-migrations.ts`
- **Typen**: TypeScript-Schnittstellen in `src/lib/types.ts`
- **Konfiguration**: Standard-Konfigurationen in `src/lib/default-config.ts`
- **Cron-Dienst**: `src/cron-service/` (läuft auf Port 8667 in der Entwicklung, 9667 in der Produktion)
- **Skripte**: Dienstprogramm-Skripte im Verzeichnis `scripts/`
- **Sicherheit**: CSRF-Schutz in `src/lib/csrf-middleware.ts`, verwenden Sie die Middleware `withCSRF` für geschützte Endpunkte

## Testen & Debugging {/* #testing--debugging */}

- Testdatengenerierung: `pnpm generate-test-data --servers=N`
- Benachrichtigungstests: `/api/notifications/test`-Endpunkt
- Cron-Systemprüfungen: `curl http://localhost:8667/health` oder `curl http://localhost:8666/api/cron/health`
- Testen von Überfälligen Backups: **Einstellungen → Backup-Überwachung** (**Testen überfälliger Backups**), oder `POST /api/notifications/check-overdue` mit Authentifizierung
- Entwicklungsmodus: ausführliche Protokollierung und JSON-Dateispeicherung
- Datenbankwartung: Verwenden Sie das Menü Datenbankwartung für Bereinigungsvorgänge
- Vorabprüfungen: `scripts/pre-checks.sh` zur Fehlerbehebung bei Startproblemen

## Entwicklungsreferenzen {/* #development-references */}

- API-Endpunkte: Siehe [API-Referenz](../api-reference/overview)
- Datenbankschema: Siehe [Datenbankschema](database)
- Befolgen Sie die Muster in `src/lib/db-utils.ts` für Datenbankoperationen

## Frameworks & Bibliotheken {/* #frameworks--libraries */}

:::info
Für genaue Versionen siehe [`package.json`](https://github.com/wsj-br/duplistatus/blob/master/package.json) (`dependencies`, `devDependencies`, `engines` und `packageManager`). Die folgende Liste ist bewusst versionsarm gehalten, damit sie bei Abhängigkeits-Upgrades korrekt bleibt.
:::

### Laufzeit & Paketverwaltung {/* #runtime--package-management */}
- Node.js (siehe `engines.node`)
- pnpm (erzwungen über das Skript `preinstall`; siehe `engines.pnpm` / `packageManager`)

### Kern-Frameworks & Bibliotheken {/* #core-frameworks--libraries */}
- Next.js (App Router)
- React & React-DOM
- Radix UI (`@radix-ui/react-*` Primitiven)
- Tailwind CSS v4 + tailwindcss-animate
- better-sqlite3
- Recharts, react-day-picker, react-hook-form, react-datepicker
- lucide-react, clsx, class-variance-authority
- date-fns, uuid
- bcrypt
- express (Cron-Dienst), node-cron
- nodemailer, qrcode
- `@css-inline/css-inline` (E-Mail-CSS-Inlining)
- ai-i18n-tools, i18next, react-i18next (Übersetzungspipeline für UI + Dokumentation)

### Typüberprüfung & Linting {/* #type-checking--linting */}
- TypeScript (Strict-Modus)
- TSX (zum Ausführen von TypeScript-Skripten)
- ESLint (Flat-Konfiguration `eslint.config.mjs` + `eslint-config-next`; Ausführung über `pnpm lint` → `eslint .`)
- webpack

### Build & Deployment {/* #build--deployment */}
- Next.js-Standalone-Ausgabe (`output: 'standalone'`) mit Container-Entrypoint, der `server.js` startet. Das File-Tracing läuft weiterhin für das Docker-Runtime-Image; `outputFileTracingExcludes` in `next.config.ts` entfernt reine Build-Pakete (webpack, SWC-Compiler-Natives, esbuild, CSS-Minifier) sowie nicht-Linux-`better-sqlite3`-Prebuilds und css-inline-Binärdateien. Schließen Sie nicht `@swc/helpers`, `sharp`, Linux-sqlite-Prebuilds oder Linux-css-inline-Natives aus.
- Docker (node:alpine-Basis) mit Multi-Architektur-Builds (AMD64, ARM64). Das Image baut nur die Next.js-App (nicht die Docusaurus-Site); die pnpm-Version wird aus `packageManager` in `package.json` übernommen.
- GitHub Aktionen-Workflows für CI/CD
- Inkscape für Logos und Bilder
- Docusaurus für Dokumentation
- Greenfish Icon Editor für Symbole

### Projektkonfiguration {/* #project-configuration */}
- `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`
- `pnpm-workspace.yaml`, `components.json` (shadcn/ui)

## System-Funktionen {/* #system-features */}

- **Cron-Dienst**: Separater Dienst für geplante Aufgaben, der bei Docker-Bereitstellungen durch `docker-entrypoint.sh` gestartet wird
- **Benachrichtigungen**: ntfy.sh-Integration und SMTP-E-Mail (nodemailer), konfigurierbare Vorlagen
- **Automatische Aktualisierung**: Konfigurierbare automatische Aktualisierung für Dashboard- und Detailseiten
