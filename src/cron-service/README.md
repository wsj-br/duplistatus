<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents**  *generated with [DocToc](https://github.com/thlorenz/doctoc)*

- [Duplistatus Cron Service](#duplistatus-cron-service)
  - [Features](#features)
  - [Running the Service](#running-the-service)
    - [Development](#development)
    - [Production](#production)
  - [Configuration](#configuration)
  - [API Endpoints](#api-endpoints)
    - [GET /health](#get-health)
    - [POST /trigger/:taskName](#post-triggertaskname)
    - [POST /stop/:taskName](#post-stoptaskname)
    - [POST /start/:taskName](#post-starttaskname)
  - [Environment Variables](#environment-variables)
  - [Client Usage](#client-usage)
  - [Architecture](#architecture)
  - [Adding New Tasks](#adding-new-tasks)
  - [Type Definitions](#type-definitions)
  - [Benefits Over Previous Implementation](#benefits-over-previous-implementation)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# Duplistatus Cron Service

This is an external service that handles periodic tasks for the DupliStatus application. It runs as a separate process to ensure better reliability and scalability of background tasks.

## Features

- Runs periodic tasks independently from the main Next.js application
- Provides REST API for task management
- Configurable through database settings
- Graceful shutdown handling
- Task status monitoring
- Manual task triggering

## Running the Service

### Development

`pnpm dev` starts this service together with the Next.js app. To run cron alone:

```bash
# Start in development mode with auto-reload
pnpm cron:dev
```

### Production

```bash
# Start in production mode
pnpm cron:start
```

## Configuration

The service can be configured through the database using the `cron_service` configuration key. The configuration schema is:

```typescript
interface CronServiceConfig {
  port: number;
  tasks: {
    [taskName: string]: {
      cronExpression: string;
      enabled: boolean;
    };
  };
}
```

Default configuration:
- Port: `CRON_PORT` or `PORT+1` or defaults to 9667 (see Environment Variables below)
- Tasks:
  - overdue-backup-check: Runs every 10 minutes (`*/10 * * * *`)
  - audit-log-cleanup: Runs daily at 2 AM UTC (`0 2 * * *`)
  - duplicati-version-refresh: Updates cached Duplicati channel versions from GitHub. Default is daily at 3 AM UTC (`0 3 * * *`); the interval and start hour are configured in Settings → Duplicati Versions.
  - database-compact: Weekly Sunday 04:00 UTC (`0 4 * * 0`). Removes leftover notification settings, backup rows without a server, servers with no backups, and vacuums SQLite.
  - daily-summary-dispatch: Sends the Daily Summary email once per day at `daily_summary.utcTime` (`minute hour * * *` UTC). Default is 01:00 UTC (`0 1 * * *`). Changing the send time updates this expression and requires a cron reload. Generic `POST /trigger/daily-summary-dispatch` is rejected.

## API Endpoints

### GET /health
Get the current status of the cron service.

### POST /trigger/:taskName
Manually trigger a specific task.

### POST /stop/:taskName
Stop a running task.

### POST /start/:taskName
Start a stopped task.

## Environment Variables

- `CRON_SERVICE_URL`: Base URL of the cron service (default: http://localhost:9667)
- `CRON_PORT`: Port for the cron service (if not set, uses PORT + 1, or defaults to 9667)
- `CRON_BIND_HOST`: Address the service listens on (default: `127.0.0.1`)
- `CRON_SERVICE_SECRET`: Required when `CRON_BIND_HOST` is not loopback; mutating routes check `X-Cron-Service-Secret`
- `PORT`: Base port for the main application (used to calculate CRON_PORT if CRON_PORT is not set)

## Client Usage

The main application can interact with the cron service using the provided client:

```typescript
import { cronClient } from '@/lib/cron-client';

// Get service status
const status = await cronClient.getStatus();

// Trigger a task manually
await cronClient.triggerTask('overdue-backup-check');

// Stop a task
await cronClient.stopTask('overdue-backup-check');

// Start a task
await cronClient.startTask('overdue-backup-check');
```

## Architecture

The cron service is designed to:
1. Run independently from the main Next.js application
2. Share the same database for configuration and data
3. Provide a REST API for monitoring and control
4. Handle graceful shutdowns
5. Support dynamic task configuration

## Adding New Tasks

1. Add the task function to the appropriate module (e.g., `/lib/overdue-backup-checker.ts`)
2. Update the task execution logic in `service.ts` to handle the new task
3. Add the task configuration to the database using the cron service configuration
4. Update types in `/lib/types.ts` if new interfaces are needed

## Type Definitions

All type definitions for the cron service are centralized in `/lib/types.ts`:
- `CronServiceConfig`: Service configuration interface
- `CronServiceStatus`: Service status interface  
- `TaskExecutionResult`: Task execution result interface
- `OverdueBackupCheckResult`: Result interface for overdue backup checks

## Benefits Over Previous Implementation

1. **Reliability**: Tasks run independently from the web server
2. **Scalability**: Can be scaled separately from the main application
3. **Monitoring**: Better visibility into task execution
4. **Control**: Tasks can be started/stopped/triggered manually
5. **Configuration**: Dynamic configuration through database 