

# Most used commands {/* #most-used-commands */}

## Run in dev mode {/* #run-in-dev-mode */}

```bash
pnpm dev
```

This starts both the Next.js app (port 8666) and the cron service (port 8667). CTRL-C stops both. Use `pnpm dev:next` or `pnpm cron:dev` to run either process alone.

- **JSON File Storage**: All received backup data is stored as JSON files in the `data` directory. These files are named using the timestamp of when they were received, in the format `YYYY-MM-DDTHH-mm-ss-sssZ.json` (UTC time). This feature is only active in development mode and helps with debugging by preserving the raw data received from Duplicati.

- **Verbose Logging**: The application logs more detailed information about database operations and API requests when running in development mode.

- **Version Update**: The development server automatically updates the version information before starting, ensuring the latest version is displayed in the application.

- **Backup Deletion**: On the server detail page, a delete button appears in the backups table that allows you to delete individual backups. This feature is especially useful for testing and debugging the overdue backups functionality.


## Start the production server (in development environment) {/* #start-the-production-server-in-development-environment */}

First, build the application for local production:

```bash
pnpm build-local
```

Then start the production server:

```bash
pnpm start-local
```

## Start a Docker stack (Docker Compose) {/* #start-a-docker-stack-docker-compose */}

```bash
pnpm docker:up
```

Or manually:
```bash
docker compose up --build -d
```

## Stop a Docker stack (Docker Compose) {/* #stop-a-docker-stack-docker-compose */}

```bash
pnpm docker:down
```

Or manually:
```bash
docker compose down
```

## Clean GitHub Actions runs {/* #clean-github-actions-runs */}

```bash
pnpm actions:cleanup:dry
pnpm actions:cleanup
```

Lists or deletes failed and outdated GitHub Actions runs. See [Workspace Admin Scripts & Commands](./workspace-admin-scripts-commands.md#clean-github-actions-runs).

## Clean Docker environment {/* #clean-docker-environment */}

```bash
pnpm docker:clean
```

Or manually:
```bash
./scripts/clean-docker.sh
```

This script performs a complete Docker cleanup, which is useful for:
- Freeing up disk space
- Removing old/unused Docker artefacts
- Cleaning up after development or testing sessions
- Maintaining a clean Docker environment

## Create a development image (to test locally or with Podman) {/* #create-a-development-image-to-test-locally-or-with-podman */}

```bash
export $(grep -v '^#' .env | xargs) && docker build . -t wsj-br/duplistatus:devel-$VERSION
```
