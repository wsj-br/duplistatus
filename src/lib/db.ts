import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { DatabaseMigrator, DAILY_SUMMARY_DELIVERIES_SCHEMA, GROUP_SUMMARY_SCHEMA, LATEST_SCHEMA_VERSION, SERVER_GROUPS_SCHEMA } from './db-migrations';
import bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { BackupNotificationConfig } from '@/lib/types';
import { defaultAuthConfig } from './default-config';
import { getDataDir } from './paths';
import { isNextProductionBuild } from './next-build-phase';

const databaseTimestamp = (): string =>
  new Date().toLocaleString(undefined, { hour12: false });

const formatDatabaseMessage = (message: string): string => {
  if (message.startsWith('[')) {
    const closing = message.indexOf(']');
    if (closing !== -1) {
      const label = message.slice(0, closing + 1);
      const remainder = message.slice(closing + 1);
      return `${label} ${databaseTimestamp()}${remainder}`;
    }
  }
  return `[Database] ${databaseTimestamp()} ${message}`;
};

const shouldLogDatabaseInfo = (message: string): boolean =>
  message.includes('Received') || message.includes('✅ Database connection closed successfully');

function logWithTimestamp(...args: unknown[]): void {
  if (!args.length) {
    return;
  }
  const [first, ...rest] = args;
  if (typeof first !== 'string' || !first.startsWith('[Database]')) {
    return;
  }
  if (!shouldLogDatabaseInfo(first)) {
    return;
  }
  console.log(formatDatabaseMessage(first), ...rest);
}

function warnWithTimestamp(...args: unknown[]): void {
  if (!args.length) {
    return;
  }
  const [first, ...rest] = args;
  if (typeof first === 'string' && first.startsWith('[Database]')) {
    console.warn(formatDatabaseMessage(first), ...rest);
  } else {
    console.warn(...args);
  }
}

function errorWithTimestamp(...args: unknown[]): void {
  if (!args.length) {
    return;
  }
  const [first, ...rest] = args;
  if (typeof first === 'string' && first.startsWith('[Database]')) {
    console.error(formatDatabaseMessage(first), ...rest);
  } else {
    console.error(...args);
  }
}

// Ensure this runs in Node.js runtime, not Edge Runtime
export const runtime = 'nodejs';

// Ensure we're running on the server side
if (typeof window !== 'undefined') {
  throw new Error('Database can only be initialized on the server side');
}

// Create data directory if it doesn't exist
const dataDir = getDataDir();
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'backups.db');
// console.log(`[Database] Using database at: ${path.resolve(dbPath)}`);

// Use a global singleton to prevent multiple database connections during hot reload
// This is critical in development mode where Next.js may re-import modules
// Also store initialization state in globals to share across SSR chunks
declare global {
  var __dbInstance: Database.Database | undefined;
  var __dbCleanupRegistered: boolean | undefined;
  var __startupInitialization: Promise<void> | null | undefined;
  var __databaseStatus: DatabaseStatus | undefined;
  var __initializationPromise: Promise<void> | null | undefined;
}

let db: Database.Database;

// Function to update db variable (used by reinitializeDatabaseConnection)
function updateDbInstance(newInstance: Database.Database): void {
  db = newInstance;
}

// Reuse existing database connection if available (hot reload in dev).
// During `next build`, page-data workers import this module in parallel.
// Opening the on-disk file and setting WAL from several processes races
// (SQLITE_BUSY). Use an in-memory stub; compile does not need real data.
if (isNextProductionBuild()) {
  db = new Database(':memory:');
  global.__dbInstance = db;
} else if (global.__dbInstance) {
  db = global.__dbInstance;
} else {
  try {
    db = new Database(dbPath, {
      // Add verbose logging in development
      // verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
      // Add timeout and other options for better reliability
      timeout: 10000, // Increased timeout for better reliability
      readonly: false,
      // Disable file locking to avoid I/O errors in development
      fileMustExist: false
    });
    
    // Configure SQLite for better concurrency and performance
    // Only set pragmas that are safe to change on existing databases
    // busy_timeout first so a later WAL change can wait instead of failing immediately
    db.pragma('busy_timeout = 30000'); // 30 second busy timeout
    try {
      db.pragma('journal_mode = WAL'); // Write-Ahead Logging for better concurrency
    } catch (error) {
      warnWithTimestamp('Could not set WAL mode:', error);
    }
    
    db.pragma('synchronous = NORMAL'); // Balanced safety and performance
    db.pragma('cache_size = -10000'); // 10MB cache (negative means KB)
    db.pragma('temp_store = memory'); // Store temp tables in memory
    db.pragma('mmap_size = 0'); // Disable memory-mapped I/O to avoid I/O errors
    // Note: page_size and auto_vacuum can only be set during database creation
    db.pragma('wal_autocheckpoint = 1000'); // Checkpoint every 1000 pages
    
    // Store in global for hot reload persistence
    global.__dbInstance = db;
    
    // Register cleanup handler for graceful shutdown (only once per process)
    // This ensures WAL checkpoint is performed on program exit or docker stop
    if (!global.__dbCleanupRegistered) {
      logWithTimestamp('[Database] Registering cleanup handlers for graceful shutdown');
      let cleanupPerformed = false;

      const cleanupDatabase = (reason?: string) => {
        if (cleanupPerformed) {
          return;
        }

        try {
          const dbInstance = global.__dbInstance;
          if (!dbInstance || !dbInstance.open) {
            cleanupPerformed = true;
            return;
          }

          if (reason && reason.startsWith('SIG')) {
            logWithTimestamp(`[Database] 🔔 ${reason} received, closing database...`);
          }

          cleanupPerformed = true;
          dbInstance.close();
          //logWithTimestamp('[Database] ✅ Database connection closed successfully');
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          errorWithTimestamp('[Database] ❌ Error while closing database:', errorMessage);
        }
      };

      process.on('exit', (code) => {
        cleanupDatabase(`process-exit (${code})`);
      });

      process.on('SIGTERM', () => {
        cleanupDatabase('SIGTERM');
      });

      process.on('SIGINT', () => {
        cleanupDatabase('SIGINT');
      });

      global.__dbCleanupRegistered = true;
      logWithTimestamp('[Database] ✅ Cleanup handlers registered successfully');

      (global as typeof globalThis & { __dbCleanupFunction?: (reason?: string) => void }).__dbCleanupFunction = cleanupDatabase;
    } else {
      logWithTimestamp('[Database] Cleanup handlers already registered, skipping...');
    }
  } catch (error) {
    errorWithTimestamp('Failed to initialize database:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

// Database initialization lock mechanism
class DatabaseInitLock {
  private lockFilePath: string;
  private lockFileHandle: number | null = null;
  private readonly LOCK_TIMEOUT = 30000; // 30 seconds
  private readonly RETRY_INTERVAL = 100; // 100ms for faster retries during build

  constructor(dbPath: string) {
    const dbDir = path.dirname(dbPath);
    this.lockFilePath = path.join(dbDir, '.db-init.lock');
  }

  acquireLockSync(): boolean {
    const startTime = Date.now();
    
    while (Date.now() - startTime < this.LOCK_TIMEOUT) {
      try {
        // Try to create lock file exclusively
        this.lockFileHandle = fs.openSync(this.lockFilePath, 'wx');
        
        // Write process info to lock file
        const lockInfo = {
          pid: process.pid,
          timestamp: new Date().toISOString(),
          process: process.title || 'unknown'
        };
        fs.writeFileSync(this.lockFileHandle, JSON.stringify(lockInfo, null, 2));
        
        return true;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
          // Lock file exists, check if it's stale
          try {
            const lockContent = fs.readFileSync(this.lockFilePath, 'utf8');
            const lockInfo = JSON.parse(lockContent);
            
            // Check if the process that created the lock is still running
            try {
              process.kill(lockInfo.pid, 0); // Signal 0 just checks if process exists
              // Process exists, wait and retry - use synchronous busy wait
              const sleepSync = (ms: number) => {
                const start = Date.now();
                while (Date.now() - start < ms) {
                  // Busy wait
                }
              };
              sleepSync(this.RETRY_INTERVAL);
              continue;
            } catch {
              // Process doesn't exist, remove stale lock
              try {
                if (fs.existsSync(this.lockFilePath)) {
                  fs.unlinkSync(this.lockFilePath);
                }
              } catch {
                // Ignore - file may have been removed by another process
              }
              continue;
            }
          } catch {
            // Lock file is corrupted, remove it
            try {
              if (fs.existsSync(this.lockFilePath)) {
                fs.unlinkSync(this.lockFilePath);
              }
            } catch {
              // Ignore - file may have been removed by another process
            }
            continue;
          }
        } else {
          throw error;
        }
      }
    }
    
    errorWithTimestamp('[DatabaseInitLock] Failed to acquire initialization lock within timeout');
    return false;
  }

  releaseLock(): void {
    if (this.lockFileHandle !== null) {
      try {
        fs.closeSync(this.lockFileHandle);
        this.lockFileHandle = null;
      } catch (error) {
        // Ignore close errors
      }
      
      // Try to remove lock file, but don't error if it doesn't exist
      try {
        if (fs.existsSync(this.lockFilePath)) {
          fs.unlinkSync(this.lockFilePath);
        }
      } catch (error) {
        // Ignore unlink errors - file may have been removed by another process
      }
    } else {
      // No handle, but try to clean up lock file if it exists
      try {
        if (fs.existsSync(this.lockFilePath)) {
          fs.unlinkSync(this.lockFilePath);
        }
      } catch (error) {
        // Ignore - file may have been removed by another process
      }
    }
  }
}

// Track if we just created a fresh database (to skip migrations)
let isFreshDatabase = false;
const initLock = new DatabaseInitLock(dbPath);

// Check if database is empty and initialize schema if needed.
// Skip during `next build` — the in-memory stub has no tables and compile
// must not create a real schema or contend for the on-disk file.
if (!isNextProductionBuild()) {
  try {
  // Check if any tables exist by querying sqlite_master
  const tableCount = db.prepare(`
    SELECT COUNT(*) as count 
    FROM sqlite_master 
    WHERE type='table' AND name IN ('servers', 'backups')
  `).get() as { count: number };
  
  // If no tables exist, create the complete schema with latest version
  // Use a lock to ensure only one process initializes the database
  if (tableCount.count === 0) {
    // Acquire lock before initializing
    const lockAcquired = initLock.acquireLockSync();
    
    if (!lockAcquired) {
      // Could not acquire lock, wait a bit and check if database was initialized by another process
      const sleepSync = (ms: number) => {
        const start = Date.now();
        while (Date.now() - start < ms) {
          // Busy wait
        }
      };
      sleepSync(500); // Wait 500ms
      
      // Re-check if tables exist (another process may have created them)
      const tableCountAfterWait = db.prepare(`
        SELECT COUNT(*) as count 
        FROM sqlite_master 
        WHERE type='table' AND name IN ('servers', 'backups')
      `).get() as { count: number };
      
      if (tableCountAfterWait.count > 0) {
        // Database was initialized by another process
        // Check version to confirm it's at 4.0
        try {
          const versionCheck = db.prepare('SELECT version FROM db_version WHERE version = ?').get(LATEST_SCHEMA_VERSION) as { version: string } | undefined;
          if (versionCheck) {
            isFreshDatabase = true;
            // Silent - another process handled it
          } else {
            throw new Error('Database tables exist but version is not set');
          }
        } catch (error) {
          throw new Error('Failed to verify database version after waiting for initialization');
        }
      } else {
        throw new Error('Failed to acquire database initialization lock');
      }
    } else {
      try {
        // Double-check tables don't exist (another process may have created them while we waited)
        const tableCountRecheck = db.prepare(`
          SELECT COUNT(*) as count 
          FROM sqlite_master 
          WHERE type='table' AND name IN ('servers', 'backups')
        `).get() as { count: number };
        
        if (tableCountRecheck.count === 0) {
          isFreshDatabase = true;
          logWithTimestamp(`Initializing new database with latest schema (v${LATEST_SCHEMA_VERSION})...`);
    
          // Note: bcrypt and randomBytes are already imported at the top of this file
          
          // CRITICAL: Create db_version table FIRST and set version to the latest schema IMMEDIATELY
          // This prevents other processes from trying to run migrations while we're initializing
          db.exec(`
            CREATE TABLE IF NOT EXISTS db_version (
              version TEXT PRIMARY KEY,
              applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
          `);
          
          // Set version immediately - this is critical to prevent migrations from running
          db.prepare('INSERT OR REPLACE INTO db_version (version, applied_at) VALUES (?, CURRENT_TIMESTAMP)').run(LATEST_SCHEMA_VERSION);
          
          db.exec(`
            -- Core application tables (from v3.1)
      ${SERVER_GROUPS_SCHEMA}

      CREATE TABLE IF NOT EXISTS servers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        server_url TEXT DEFAULT '',
        alias TEXT DEFAULT '',
        note TEXT DEFAULT '',
        server_password TEXT DEFAULT '',
        group_id TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (group_id) REFERENCES server_groups(id) ON DELETE SET NULL
      );

      CREATE INDEX IF NOT EXISTS idx_servers_group_id ON servers(group_id);

      CREATE TABLE IF NOT EXISTS backups (
        id TEXT PRIMARY KEY,
        server_id TEXT NOT NULL,
        backup_name TEXT NOT NULL,
        backup_id TEXT NOT NULL,
        date DATETIME NOT NULL,
        status TEXT NOT NULL,
        duration_seconds INTEGER NOT NULL,
        size INTEGER NOT NULL DEFAULT 0,
        uploaded_size INTEGER NOT NULL DEFAULT 0,
        examined_files INTEGER NOT NULL DEFAULT 0,
        warnings INTEGER NOT NULL DEFAULT 0,
        errors INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        
        -- Message arrays stored as JSON blobs
        messages_array TEXT DEFAULT '[]',
        warnings_array TEXT DEFAULT '[]',
        errors_array TEXT DEFAULT '[]',
        available_backups TEXT DEFAULT '[]',
        
        -- Data fields
        deleted_files INTEGER NOT NULL DEFAULT 0,
        deleted_folders INTEGER NOT NULL DEFAULT 0,
        modified_files INTEGER NOT NULL DEFAULT 0,
        opened_files INTEGER NOT NULL DEFAULT 0,
        added_files INTEGER NOT NULL DEFAULT 0,
        size_of_modified_files INTEGER NOT NULL DEFAULT 0,
        size_of_added_files INTEGER NOT NULL DEFAULT 0,
        size_of_examined_files INTEGER NOT NULL DEFAULT 0,
        size_of_opened_files INTEGER NOT NULL DEFAULT 0,
        not_processed_files INTEGER NOT NULL DEFAULT 0,
        added_folders INTEGER NOT NULL DEFAULT 0,
        too_large_files INTEGER NOT NULL DEFAULT 0,
        files_with_error INTEGER NOT NULL DEFAULT 0,
        modified_folders INTEGER NOT NULL DEFAULT 0,
        modified_symlinks INTEGER NOT NULL DEFAULT 0,
        added_symlinks INTEGER NOT NULL DEFAULT 0,
        deleted_symlinks INTEGER NOT NULL DEFAULT 0,
        partial_backup BOOLEAN NOT NULL DEFAULT 0,
        dryrun BOOLEAN NOT NULL DEFAULT 0,
        main_operation TEXT NOT NULL,
        parsed_result TEXT NOT NULL,
        interrupted BOOLEAN NOT NULL DEFAULT 0,
        version TEXT,
        begin_time DATETIME NOT NULL,
        end_time DATETIME NOT NULL,
        warnings_actual_length INTEGER NOT NULL DEFAULT 0,
        errors_actual_length INTEGER NOT NULL DEFAULT 0,
        messages_actual_length INTEGER NOT NULL DEFAULT 0,
        
        -- BackendStatistics fields
        bytes_downloaded INTEGER NOT NULL DEFAULT 0,
        known_file_size INTEGER NOT NULL DEFAULT 0,
        last_backup_date DATETIME,
        backup_list_count INTEGER NOT NULL DEFAULT 0,
        reported_quota_error BOOLEAN NOT NULL DEFAULT 0,
        reported_quota_warning BOOLEAN NOT NULL DEFAULT 0,
        backend_main_operation TEXT,
        backend_parsed_result TEXT,
        backend_interrupted BOOLEAN NOT NULL DEFAULT 0,
        backend_version TEXT,
        backend_begin_time DATETIME,
        backend_duration TEXT,
        backend_warnings_actual_length INTEGER NOT NULL DEFAULT 0,
        backend_errors_actual_length INTEGER NOT NULL DEFAULT 0,
        
        FOREIGN KEY (server_id) REFERENCES servers(id)
      );

      CREATE INDEX IF NOT EXISTS idx_backups_server_id ON backups(server_id);
      CREATE INDEX IF NOT EXISTS idx_backups_date ON backups(date);
      CREATE INDEX IF NOT EXISTS idx_backups_begin_time ON backups(begin_time);
      CREATE INDEX IF NOT EXISTS idx_backups_end_time ON backups(end_time);
      CREATE INDEX IF NOT EXISTS idx_backups_backup_id ON backups(backup_id);

      CREATE TABLE IF NOT EXISTS configurations (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT
      );

      -- User Access Control tables (from v4.0)
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        is_admin BOOLEAN NOT NULL DEFAULT 0,
        must_change_password BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_login_at DATETIME,
        last_login_ip TEXT,
        failed_login_attempts INTEGER DEFAULT 0,
        locked_until DATETIME,
        access_all_servers INTEGER NOT NULL DEFAULT 1,
        access_group_id TEXT,
        FOREIGN KEY (access_group_id) REFERENCES server_groups(id) ON DELETE SET NULL
      );

      CREATE INDEX IF NOT EXISTS idx_users_access_group_id ON users(access_group_id);

      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
      CREATE INDEX IF NOT EXISTS idx_users_last_login ON users(last_login_at);

      CREATE TABLE IF NOT EXISTS user_servers (
        user_id TEXT NOT NULL,
        server_id TEXT NOT NULL,
        PRIMARY KEY (user_id, server_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_user_servers_server_id ON user_servers(server_id);

      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_accessed DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME NOT NULL,
        ip_address TEXT,
        user_agent TEXT,
        csrf_token TEXT,
        csrf_expires_at DATETIME,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
      CREATE INDEX IF NOT EXISTS idx_sessions_last_accessed ON sessions(last_accessed);

      CREATE TABLE IF NOT EXISTS audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        user_id TEXT,
        username TEXT,
        action TEXT NOT NULL,
        category TEXT NOT NULL,
        target_type TEXT,
        target_id TEXT,
        details TEXT,
        ip_address TEXT,
        user_agent TEXT,
        status TEXT NOT NULL,
        error_message TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      );

      CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_log(timestamp);
      CREATE INDEX IF NOT EXISTS idx_audit_user_id ON audit_log(user_id);
      CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_log(action);
      CREATE INDEX IF NOT EXISTS idx_audit_category ON audit_log(category);
      CREATE INDEX IF NOT EXISTS idx_audit_status ON audit_log(status);

      CREATE TABLE IF NOT EXISTS api_keys (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        key_hash TEXT UNIQUE NOT NULL,
        key_prefix TEXT NOT NULL,
        key_suffix TEXT NOT NULL,
        scope TEXT NOT NULL DEFAULT 'read',
        description TEXT DEFAULT '',
        enabled INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_by TEXT,
        expires_at DATETIME,
        last_used_at DATETIME,
        usage_count INTEGER DEFAULT 0,
        group_id TEXT,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      );

      CREATE INDEX IF NOT EXISTS idx_api_keys_key_hash ON api_keys(key_hash);
      CREATE INDEX IF NOT EXISTS idx_api_keys_enabled ON api_keys(enabled);
      CREATE INDEX IF NOT EXISTS idx_api_keys_group_id ON api_keys(group_id);
    `);
          db.exec(DAILY_SUMMARY_DELIVERIES_SCHEMA);
          db.exec(GROUP_SUMMARY_SCHEMA);
          
          // Create admin user with bcrypt hash (use INSERT OR IGNORE to handle race conditions)
          // Even with the lock, there might be edge cases, so use INSERT OR IGNORE
          let adminUserCreated = false;
          const adminId = 'admin-' + randomBytes(16).toString('hex');
          const adminPasswordHash = bcrypt.hashSync(defaultAuthConfig.defaultPassword, 12);
          
          try {
            db.prepare(`
              INSERT INTO users (
                id, 
                username, 
                password_hash, 
                is_admin, 
                must_change_password
              ) VALUES (?, ?, ?, ?, ?)
            `).run(
              adminId,
              'admin',
              adminPasswordHash,
              1,
              1
            );
            adminUserCreated = true;
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            // If admin user already exists (UNIQUE constraint), that's okay
            if (errorMessage.includes('UNIQUE constraint') || errorMessage.includes('username')) {
              // Silent - admin user already exists, another process created it
            } else {
              throw error;
            }
          }
          
          // Set audit retention configuration
          db.prepare(
            'INSERT OR REPLACE INTO configurations (key, value) VALUES (?, ?)'
          ).run('audit_retention_days', '90');
          
          // Log initial database creation (only if not already logged)
          // Check if initialization log already exists to handle concurrent builds
          const existingInitLog = db.prepare(`
            SELECT id FROM audit_log 
            WHERE action = 'database_initialization' AND category = 'system'
            LIMIT 1
          `).get() as { id: number } | undefined;
          
          if (!existingInitLog) {
            db.prepare(`
              INSERT INTO audit_log (
                action, 
                category, 
                status, 
                username,
                details
              ) VALUES (?, ?, ?, ?, ?)
            `).run(
              'database_initialization',
              'system',
              'success',
              'system',
              JSON.stringify({ 
                schema_version: LATEST_SCHEMA_VERSION,
                description: 'New database initialized with full schema',
                tables_created: ['servers', 'backups', 'configurations', 'users', 'sessions', 'audit_log', 'api_keys', 'daily_summary_deliveries'],
                admin_user_created: true,
                default_password: `${defaultAuthConfig.defaultPassword} (must change on first login)`,
                sessions_note: 'user_id is nullable to support unauthenticated sessions'
              })
            );
          }
          
          // Version was already set at the beginning of initialization
          // Just verify it's still set correctly
          const versionCheck = db.prepare('SELECT version FROM db_version WHERE version = ?').get(LATEST_SCHEMA_VERSION) as { version: string } | undefined;
          if (!versionCheck) {
            // Version was somehow lost, set it again
            db.prepare('INSERT OR REPLACE INTO db_version (version, applied_at) VALUES (?, CURRENT_TIMESTAMP)').run(LATEST_SCHEMA_VERSION);
          }
          
          logWithTimestamp(`Database initialized with schema v${LATEST_SCHEMA_VERSION}`);
          if (adminUserCreated) {
            logWithTimestamp(`Admin user created: username="admin", password="${defaultAuthConfig.defaultPassword}" (must change on first login)`);
          }
          logWithTimestamp('Database schema initialized successfully');
          
          // Populate default configurations for new databases (silent - uses INSERT OR REPLACE)
          populateDefaultConfigurations().catch(error => {
            errorWithTimestamp('Failed to populate default configurations:', error instanceof Error ? error.message : String(error));
          });
        } else {
          // Tables were created by another process while we waited for the lock
          // Verify version is set
          try {
            const versionCheck = db.prepare('SELECT version FROM db_version WHERE version = ?').get(LATEST_SCHEMA_VERSION) as { version: string } | undefined;
            if (versionCheck) {
              isFreshDatabase = true;
              // Silent - another process handled it
            } else {
              throw new Error('Database tables exist but version is not set');
            }
          } catch (error) {
            throw new Error('Failed to verify database version after lock acquisition');
          }
        }
      } finally {
        // Always release the lock
        initLock.releaseLock();
      }
    }
  } else {
    // Database already exists, not a fresh database
    isFreshDatabase = false;
  }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    // During concurrent builds, tables might already exist - this is okay
    // Check if the error is about tables already existing
    if (errorMessage.includes('already exists') || errorMessage.includes('table') && errorMessage.includes('exists')) {
      logWithTimestamp('Database tables already exist (likely from concurrent build process), continuing...');
      // Don't throw - the database is already initialized
      isFreshDatabase = true; // Mark as fresh so migrations are skipped
    } else {
      errorWithTimestamp('Failed to initialize database schema:', errorMessage);
      throw error;
    }
  }
}

// Helper function to safely prepare statements with error handling
function safePrepare(sql: string, name: string) {
  try {
    const stmt = db.prepare(sql);
    // log(`Prepared statement '${name}' successfully`);
    return stmt;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    // If table doesn't exist (e.g., pre-migration), create a dummy statement
    // This allows the app to start even if new tables aren't created yet
    if (errorMessage.includes('no such table')) {
      warnWithTimestamp(`[Database] Table doesn't exist yet for statement '${name}', creating placeholder`);
      // Return a dummy statement that will throw a helpful error if called
      return {
        run: () => { throw new Error(`Table for '${name}' doesn't exist yet. Run migration 4.0.`); },
        get: () => { throw new Error(`Table for '${name}' doesn't exist yet. Run migration 4.0.`); },
        all: () => { throw new Error(`Table for '${name}' doesn't exist yet. Run migration 4.0.`); },
      } as any;
    }
    
    errorWithTimestamp(`Failed to prepare statement '${name}':`, errorMessage);
    throw error;
  }
}

// Function to populate default configurations
async function populateDefaultConfigurations() {
  try {
    
    // Import default configurations
    const { 
      defaultCronConfig, 
      generateDefaultNtfyTopic,
      defaultNtfyConfig,
      defaultOverdueTolerance,
      defaultNotificationFrequencyConfig,
      defaultNotificationTemplates
    } = await import('./default-config');
    
    // Generate default ntfy topic
    const defaultTopic = generateDefaultNtfyTopic();
    const ntfyConfig = { ...defaultNtfyConfig, topic: defaultTopic };
    // Set cron_service configuration
    db.prepare('INSERT OR REPLACE INTO configurations (key, value) VALUES (?, ?)').run(
      'cron_service', 
      JSON.stringify(defaultCronConfig)
    );
    
    // Set overdue_tolerance configuration
    db.prepare('INSERT OR REPLACE INTO configurations (key, value) VALUES (?, ?)').run(
      'overdue_tolerance', 
      defaultOverdueTolerance
    );
    
    // Set ntfy_config and notification_templates configuration
    db.prepare('INSERT OR REPLACE INTO configurations (key, value) VALUES (?, ?)').run(
      'ntfy_config', 
      JSON.stringify(ntfyConfig)
    );
    db.prepare('INSERT OR REPLACE INTO configurations (key, value) VALUES (?, ?)').run(
      'notification_templates', 
      JSON.stringify(defaultNotificationTemplates)
    );
    
    // Set notification_frequency configuration
    db.prepare('INSERT OR REPLACE INTO configurations (key, value) VALUES (?, ?)').run(
      'notification_frequency', 
      defaultNotificationFrequencyConfig
    );

    db.prepare('INSERT OR IGNORE INTO configurations (key, value) VALUES (?, ?)').run(
      'external_api_require_api_key',
      'false'
    );
    db.prepare('INSERT OR IGNORE INTO configurations (key, value) VALUES (?, ?)').run(
      'ip_trusted_proxies',
      JSON.stringify({ trustProxy: false, trustedProxies: [] })
    );
    db.prepare('INSERT OR IGNORE INTO configurations (key, value) VALUES (?, ?)').run(
      'admin_ip_allowlist',
      JSON.stringify({ enabled: false, cidrs: ['127.0.0.1', '::1'] })
    );
    db.prepare('INSERT OR IGNORE INTO configurations (key, value) VALUES (?, ?)').run(
      'external_api_ip_allowlist',
      JSON.stringify({ enabled: false, cidrs: ['127.0.0.1', '::1'] })
    );
    db.prepare('INSERT OR IGNORE INTO configurations (key, value) VALUES (?, ?)').run(
      'upload_limits',
      JSON.stringify({ enabled: true, maxBytes: 5242880, perMinute: 20, perHour: 200 })
    );

    db.prepare('INSERT OR IGNORE INTO configurations (key, value) VALUES (?, ?)').run(
      'daily_summary',
      JSON.stringify({
        enabled: false,
        utcTime: '01:00',
        timeZone: 'UTC',
        effectiveFromIso: new Date().toISOString(),
        publicUrl: '',
        smtpRecipient: '',
      })
    );
    
    // Silent - configurations are populated/updated using INSERT OR REPLACE
    // No need to log unless there's an actual change or error
  } catch (error) {
    errorWithTimestamp('Failed to populate default configurations:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

// Initialize migrations and database operations
let migrator: DatabaseMigrator = new DatabaseMigrator(db, dbPath);

// In dev (Turbopack/HMR), it's possible to have multiple module instances in-memory.
// Store the actual dbOps in global so all module instances share the same underlying ops.
type GlobalWithDupliDbOps = typeof globalThis & {
  __duplistatusDbOps?: ReturnType<typeof createDbOps> | null;
};
const globalWithDupliDbOps = global as GlobalWithDupliDbOps;
if (globalWithDupliDbOps.__duplistatusDbOps === undefined) {
  globalWithDupliDbOps.__duplistatusDbOps = null;
}

let dbOps: ReturnType<typeof createDbOps> | null = globalWithDupliDbOps.__duplistatusDbOps;
// Use global for initializationPromise to share across SSR chunks
let initializationPromise: Promise<void> | null = global.__initializationPromise || null;

// Database initialization status tracking
export enum DatabaseStatus {
  NOT_STARTED = 'not_started',
  INITIALIZING = 'initializing',
  READY = 'ready',
  ERROR = 'error'
}

// Use global for databaseStatus to share across SSR chunks (Next.js/Turbopack creates separate module instances)
let databaseStatus: DatabaseStatus = global.__databaseStatus || DatabaseStatus.NOT_STARTED;
let initializationError: Error | null = null;

// Function to ensure database is fully initialized
async function ensureDatabaseInitialized() {
  if (isNextProductionBuild()) {
    return;
  }

  // Sync with global state (important for SSR chunks that have separate module instances)
  if (global.__databaseStatus) {
    databaseStatus = global.__databaseStatus;
  }
  if (global.__initializationPromise) {
    initializationPromise = global.__initializationPromise;
  }
  
  // If already ready, return immediately (no logging)
  if (databaseStatus === DatabaseStatus.READY) {
    return;
  }

  // If there's an error, throw it
  if (databaseStatus === DatabaseStatus.ERROR && initializationError) {
    throw initializationError;
  }

  // If already initializing, wait for the existing promise
  if (initializationPromise) {
    return initializationPromise;
  }

  // Start initialization
  databaseStatus = DatabaseStatus.INITIALIZING;
  global.__databaseStatus = databaseStatus;
  initializationError = null;

  initializationPromise = (async () => {
    try {
      // Check the actual database version before deciding whether to run migrations
      const currentVersion = migrator.getCurrentVersion();
      
      if (currentVersion === LATEST_SCHEMA_VERSION) {
        // Database is at latest version, no migrations needed
        // Only log if we actually created a fresh database
        if (isFreshDatabase) {
          // Already logged during initialization
        }
      } else if (isFreshDatabase) {
        // Fresh database but version check failed - shouldn't happen, but skip migrations
      } else {
        // Database exists but is not at the latest version, run migrations
        await migrator.runMigrations();
      }
      
      // Create database operations if not already created
      if (!dbOps) {
        dbOps = createDbOps();
        // Keep global in sync for HMR/multi-module-instance scenarios
        globalWithDupliDbOps.__duplistatusDbOps = dbOps;
      }
      
      databaseStatus = DatabaseStatus.READY;
      global.__databaseStatus = databaseStatus;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      // Don't log ENOENT errors for lock files - they're expected in concurrent scenarios
      if (!errorMessage.includes('ENOENT') || !errorMessage.includes('lock')) {
        errorWithTimestamp('[Database] Initialization failed:', errorMessage);
      }
      databaseStatus = DatabaseStatus.ERROR;
      global.__databaseStatus = databaseStatus;
      initializationError = error instanceof Error ? error : new Error(errorMessage);
      // Only throw if it's not a lock file ENOENT error
      if (!errorMessage.includes('ENOENT') || !errorMessage.includes('lock')) {
        throw initializationError;
      } else {
        // For lock file ENOENT errors, just mark as ready (another process handled it)
        databaseStatus = DatabaseStatus.READY;
        global.__databaseStatus = databaseStatus;
        initializationError = null;
      }
    }
  })();

  // Store in global to share across SSR chunks
  global.__initializationPromise = initializationPromise;
  return initializationPromise;
}

// Function to get current database status
function getDatabaseStatus(): { status: DatabaseStatus; error?: Error } {
  return {
    status: databaseStatus,
    error: initializationError || undefined
  };
}

// Function to check database connection health
function checkDatabaseHealth(): { healthy: boolean; error?: string; details?: Record<string, unknown> } {
  try {
    // Test basic connection
    const testResult = db.prepare('SELECT 1 as test').get() as { test: number };
    
    if (!testResult || testResult.test !== 1) {
      return { healthy: false, error: 'Database connection test failed' };
    }
    
    // Check WAL mode
    const walMode = db.pragma('journal_mode') as { journal_mode: string };
    
    // Check if database is locked
    const busyTimeout = db.pragma('busy_timeout') as { busy_timeout: number };
    
    return {
      healthy: true,
      details: {
        walMode: walMode.journal_mode,
        busyTimeout: busyTimeout.busy_timeout,
        status: databaseStatus
      }
    };
  } catch (error) {
    return {
      healthy: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

// Function to perform database maintenance
function performDatabaseMaintenance(): { success: boolean; error?: string } {
  try {
    // Checkpoint WAL file
    const checkpointResult = db.pragma('wal_checkpoint(TRUNCATE)') as { 
      busy: number; 
      log: number; 
      checkpointed: number 
    };
    
    // Incremental vacuum
    db.pragma('incremental_vacuum');
    
    logWithTimestamp('[Database] Maintenance completed:', checkpointResult);
    
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    errorWithTimestamp('[Database] Maintenance failed:', errorMessage);
    return { success: false, error: errorMessage };
  }
}

function vacuumDatabase(): { pageCountBefore: number; pageCountAfter: number } {
  const pageCountBefore = Number(db.pragma('page_count', { simple: true }));
  db.exec('VACUUM');
  db.pragma('wal_checkpoint(TRUNCATE)');
  const pageCountAfter = Number(db.pragma('page_count', { simple: true }));
  logWithTimestamp('[Database] VACUUM completed:', { pageCountBefore, pageCountAfter });
  return { pageCountBefore, pageCountAfter };
}

// Start initialization immediately and block until complete
// This ensures database is ready before any routes/pages try to access it
let startupInitialization: Promise<void> | null = null;
let initializationComplete = false;

// Reuse existing startupInitialization if it exists (prevents recreation on module reload)
if (global.__startupInitialization) {
  startupInitialization = global.__startupInitialization;
  initializationComplete = true;
} else {
  // First time initialization - just ensure database is ready
  startupInitialization = ensureDatabaseInitialized()
    .then(() => {
      initializationComplete = true;
    })
    .catch(error => {
      const errorMessage = error instanceof Error ? error.message : String(error);
      // Don't log ENOENT errors for lock files
      if (!errorMessage.includes('ENOENT') || !errorMessage.includes('lock')) {
        errorWithTimestamp('[Database] Startup initialization failed:', error);
      }
      throw error; // Propagate error to prevent app startup with broken database
    });
  
  // Store in global to persist across module reloads
  global.__startupInitialization = startupInitialization;
}

// Export helper to wait for startup initialization
export async function waitForDatabaseReady(): Promise<void> {
  if (startupInitialization) {
    await startupInitialization;
  }
  await ensureDatabaseInitialized();
}

// Helper functions for database operations
function createDbOps() {
  return {
  // Server operations
  upsertServer: safePrepare(`
    INSERT INTO servers (id, name, server_url, alias, note, server_password)
    VALUES (@id, @name, @server_url, @alias, @note, @server_password)
    ON CONFLICT(id) DO UPDATE SET
      name = @name,
      server_url = @server_url,
      alias = @alias,
      note = @note,
      server_password = @server_password
  `, 'upsertServer'),

  insertServerIfNotExists: safePrepare(`
    INSERT INTO servers (id, name, alias, note)
    VALUES (@id, @name, @alias, @note)
    ON CONFLICT(id) DO NOTHING
  `, 'insertServerIfNotExists'),

  insertServerIfNotExistsWithDefaults: safePrepare(`
    INSERT INTO servers (id, name)
    VALUES (@id, @name)
    ON CONFLICT(id) DO NOTHING
  `, 'insertServerIfNotExistsWithDefaults'),

  updateServerName: safePrepare(`
    UPDATE servers
    SET name = @name
    WHERE id = @id
  `, 'updateServerName'),

  updateServerServerUrl: safePrepare(`
    UPDATE servers 
    SET server_url = @server_url 
    WHERE id = @id
  `, 'updateServerServerUrl'),

  getServerById: safePrepare(`
    SELECT id, name, server_url, alias, note, created_at, 
           CASE WHEN server_password IS NOT NULL AND server_password != '' THEN 1 ELSE 0 END as has_password
    FROM servers WHERE id = ?
  `, 'getServer'),

  getServerByName: safePrepare(`
    SELECT id, name, server_url, alias, note, created_at,
           CASE WHEN server_password IS NOT NULL AND server_password != '' THEN 1 ELSE 0 END as has_password
    FROM servers WHERE name = ?
  `, 'getServerByName'),

  getAllServersByName: safePrepare(`
    SELECT id, name, server_url, alias, note, created_at,
           CASE WHEN server_password IS NOT NULL AND server_password != '' THEN 1 ELSE 0 END as has_password
    FROM servers WHERE name = ?
  `, 'getAllServersByName'),

  getAllServers: safePrepare(`
    SELECT s.id, s.name, s.server_url, s.alias, s.note, s.created_at,
           CASE WHEN s.server_password IS NOT NULL AND s.server_password != '' THEN 1 ELSE 0 END as has_password,
           s.group_id,
           g.name AS group_name
    FROM servers s
    LEFT JOIN server_groups g ON g.id = s.group_id
    ORDER BY s.name
  `, 'getAllServers'),

  getServerPassword: safePrepare(`
    SELECT server_password FROM servers WHERE id = ?
  `, 'getServerPassword'),

  setServerPassword: safePrepare(`
    UPDATE servers SET server_password = ? WHERE id = ?
  `, 'setServerPassword'),

  // Backup operations
  insertBackup: safePrepare(`
    INSERT INTO backups (
      id, server_id, backup_name, backup_id, date, status, duration_seconds,
      size, uploaded_size, examined_files, warnings, errors,
      messages_array, warnings_array, errors_array, available_backups,
      deleted_files, deleted_folders, modified_files, opened_files, added_files,
      size_of_modified_files, size_of_added_files, size_of_examined_files, size_of_opened_files,
      not_processed_files, added_folders, too_large_files, files_with_error,
      modified_folders, modified_symlinks, added_symlinks, deleted_symlinks,
      partial_backup, dryrun, main_operation, parsed_result, interrupted,
      version, begin_time, end_time, warnings_actual_length, errors_actual_length, messages_actual_length,
      bytes_downloaded, known_file_size, last_backup_date, backup_list_count,
      reported_quota_error, reported_quota_warning, backend_main_operation,
      backend_parsed_result, backend_interrupted, backend_version,
      backend_begin_time, backend_duration, backend_warnings_actual_length,
      backend_errors_actual_length
    ) VALUES (
      @id, @server_id, @backup_name, @backup_id, @date, @status, @duration_seconds,
      @size, @uploaded_size, @examined_files, @warnings, @errors,
      @messages_array, @warnings_array, @errors_array, @available_backups,
      @deleted_files, @deleted_folders, @modified_files, @opened_files, @added_files,
      @size_of_modified_files, @size_of_added_files, @size_of_examined_files, @size_of_opened_files,
      @not_processed_files, @added_folders, @too_large_files, @files_with_error,
      @modified_folders, @modified_symlinks, @added_symlinks, @deleted_symlinks,
      @partial_backup, @dryrun, @main_operation, @parsed_result, @interrupted,
      @version, @begin_time, @end_time, @warnings_actual_length, @errors_actual_length, @messages_actual_length,
      @bytes_downloaded, @known_file_size, @last_backup_date, @backup_list_count,
      @reported_quota_error, @reported_quota_warning, @backend_main_operation,
      @backend_parsed_result, @backend_interrupted, @backend_version,
      @backend_begin_time, @backend_duration, @backend_warnings_actual_length,
      @backend_errors_actual_length
    )
  `, 'insertBackup'),

  getLatestBackup: safePrepare(`
    SELECT b.*, s.name as server_name
    FROM backups b
    JOIN servers s ON b.server_id = s.id
    WHERE b.server_id = ?
    ORDER BY b.date DESC
    LIMIT 1
  `, 'getLatestBackup'),

  getLatestBackupByName: safePrepare(`
    SELECT b.*, s.name as server_name
    FROM backups b
    JOIN servers s ON b.server_id = s.id
    WHERE b.server_id = ? AND b.backup_name = ?
    ORDER BY b.date DESC
    LIMIT 1
  `, 'getLatestBackupByName'),

  getServersBackupNames: safePrepare(`
    SELECT 
      s.id AS server_id,
      s.name AS server_name,
      b.backup_name,
      s.server_url,
      s.alias,
      s.note,
      s.group_id,
      g.name AS group_name,
      CASE WHEN s.server_password IS NOT NULL AND s.server_password != '' THEN 1 ELSE 0 END as has_password
    FROM servers s
    LEFT JOIN server_groups g ON g.id = s.group_id
    JOIN backups b ON b.server_id = s.id
    GROUP BY s.id, s.name, b.backup_name, s.group_id, g.name
    ORDER BY s.name, b.backup_name
  `, 'getServersBackupNames'),

  getAllLatestBackups: safePrepare(`
    SELECT 
      b.server_id,
      b.backup_name,
      b.date,
      s.name as server_name
    FROM backups b
    JOIN servers s ON b.server_id = s.id
    WHERE (b.server_id, b.backup_name, b.date) IN (
      SELECT server_id, backup_name, MAX(date) as max_date
      FROM backups
      GROUP BY server_id, backup_name
    )
    ORDER BY s.name, b.backup_name
  `, 'getAllLatestBackups'),

  getLatestBackupResultsForSummary: safePrepare(`
    SELECT
      b.id AS last_backup_id,
      b.server_id AS server_id,
      b.backup_name AS backup_name,
      b.date AS last_backup_date,
      b.status AS last_backup_status,
      b.duration_seconds AS duration_seconds,
      COALESCE(b.uploaded_size, 0) AS uploaded_size,
      COALESCE(b.size, 0) AS source_size,
      COALESCE(b.known_file_size, 0) AS storage_size,
      COALESCE(b.examined_files, 0) AS examined_files,
      COALESCE(b.warnings, 0) AS warnings,
      COALESCE(b.errors, 0) AS errors,
      s.name AS server_name,
      s.alias AS server_alias,
      s.note AS server_note,
      s.server_url AS server_url
    FROM backups b
    JOIN servers s ON s.id = b.server_id
    WHERE (b.server_id, b.backup_name, b.date) IN (
      SELECT server_id, backup_name, MAX(date) AS max_date
      FROM backups
      GROUP BY server_id, backup_name
    )
    ORDER BY s.name, b.backup_name
  `, 'getLatestBackupResultsForSummary'),

  getServerBackups: safePrepare(`
    SELECT 
      b.id,
      b.server_id,
      b.backup_name,
      b.date,
      b.status,
      b.duration_seconds,
      b.size,
      b.examined_files,
      b.warnings,
      b.errors,
      COALESCE(b.uploaded_size, 0) as uploaded_size,
      COALESCE(b.known_file_size, 0) as known_file_size,
      b.backup_list_count,
      NULL as messages_array,
      NULL as warnings_array,
      NULL as errors_array,
      b.available_backups,
      b.warnings_actual_length,
      b.errors_actual_length,
      b.messages_actual_length,
      s.name as server_name
    FROM backups b
    JOIN servers s ON b.server_id = s.id
    WHERE b.server_id = ?
    ORDER BY b.date DESC
  `, 'getServerBackups'),

  getBackupLogsById: safePrepare(`
    SELECT 
      messages_array,
      warnings_array,
      errors_array
    FROM backups
    WHERE id = ?
  `, 'getBackupLogsById'),

   getOverallSummary: safePrepare(`
    SELECT 
      COUNT(DISTINCT s.id) as total_servers,
      COUNT(b.id) as total_backups_runs,
      COUNT(DISTINCT s.id || ':' || b.backup_name) as total_backups,
      COALESCE(SUM(b.uploaded_size), 0) as total_uploaded_size,
      (
        SELECT COALESCE(SUM(b2.known_file_size), 0)
        FROM backups b2
        INNER JOIN (
          SELECT server_id, MAX(date) as max_date
          FROM backups
          GROUP BY server_id
        ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
      ) as total_storage_used,
      (
        SELECT COALESCE(SUM(b2.size_of_examined_files), 0)
        FROM backups b2
        INNER JOIN (
          SELECT server_id, MAX(date) as max_date
          FROM backups
          GROUP BY server_id
        ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
      ) as total_backuped_size
    FROM servers s
    LEFT JOIN backups b ON b.server_id = s.id
  `, 'getOverallSummary'),
  
  getLatestBackupDate: safePrepare(`
    SELECT MAX(date) as last_backup_date
    FROM backups
  `, 'getLatestBackupDate'),

  getLatestBackupDateForGroup: safePrepare(`
    SELECT MAX(b.date) as last_backup_date
    FROM backups b
    INNER JOIN servers s ON s.id = b.server_id
    WHERE s.group_id = @groupId
  `, 'getLatestBackupDateForGroup'),

  getOverallSummaryForGroup: safePrepare(`
    SELECT
      COUNT(DISTINCT s.id) as total_servers,
      COUNT(b.id) as total_backups_runs,
      COUNT(DISTINCT s.id || ':' || b.backup_name) as total_backups,
      COALESCE(SUM(b.uploaded_size), 0) as total_uploaded_size,
      (
        SELECT COALESCE(SUM(b2.known_file_size), 0)
        FROM backups b2
        INNER JOIN (
          SELECT backups.server_id, MAX(backups.date) as max_date
          FROM backups
          INNER JOIN servers scoped ON scoped.id = backups.server_id
          WHERE scoped.group_id = @groupId
          GROUP BY backups.server_id
        ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
      ) as total_storage_used,
      (
        SELECT COALESCE(SUM(b2.size_of_examined_files), 0)
        FROM backups b2
        INNER JOIN (
          SELECT backups.server_id, MAX(backups.date) as max_date
          FROM backups
          INNER JOIN servers scoped ON scoped.id = backups.server_id
          WHERE scoped.group_id = @groupId
          GROUP BY backups.server_id
        ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
      ) as total_backuped_size
    FROM servers s
    LEFT JOIN backups b ON b.server_id = s.id
    WHERE s.group_id = @groupId
  `, 'getOverallSummaryForGroup'),

  getLastBackupTimestamps: safePrepare(`
    SELECT
      s.name as server_name,
      b.server_id,
      b.backup_name,
      b.date
    FROM backups b
    JOIN servers s ON b.server_id = s.id
    WHERE (b.server_id, b.backup_name, b.date) IN (
      SELECT server_id, backup_name, MAX(date) as max_date
      FROM backups
      GROUP BY server_id, backup_name
    )
    ORDER BY s.name, b.backup_name
  `, 'getLastBackupTimestamps'),

  checkDuplicateBackup: safePrepare(`
    SELECT COUNT(*) as count
    FROM backups
    WHERE server_id = @server_id
    AND backup_name = @backup_name
    AND date = @date
  `, 'checkDuplicateBackup'),

  // Add new operation to delete a specific server and its backups
  deleteServer: safePrepare(`
    DELETE FROM servers WHERE id = ?
  `, 'deleteServer'),

  deleteServerBackups: safePrepare(`
    DELETE FROM backups WHERE server_id = ?
  `, 'deleteServerBackups'),

  // Duplicate server detection and merge operations
  // Filter out invalid server IDs (URLs, empty strings, etc.) - only include valid UUIDs or non-URL IDs
  // Returns multiple rows per server name (one row per duplicate server)
  getDuplicateServers: safePrepare(`
    SELECT 
      name,
      id,
      created_at,
      alias,
      note,
      server_url,
      server_password
    FROM servers
    WHERE id IS NOT NULL 
      AND id != ''
      AND id NOT LIKE 'http://%'
      AND id NOT LIKE 'https://%'
      AND name IN (
        SELECT name
        FROM servers
        WHERE id IS NOT NULL 
          AND id != ''
          AND id NOT LIKE 'http://%'
          AND id NOT LIKE 'https://%'
        GROUP BY name
        HAVING COUNT(*) > 1
      )
    ORDER BY name, created_at DESC
  `, 'getDuplicateServers'),

  updateBackupServerId: safePrepare(`
    UPDATE backups 
    SET server_id = ? 
    WHERE server_id = ?
  `, 'updateBackupServerId'),

  getDuplicateBackupNamesForServer: safePrepare(`
    SELECT backup_name
    FROM backups
    WHERE server_id = ?
    GROUP BY backup_name
    HAVING COUNT(DISTINCT backup_id) > 1
  `, 'getDuplicateBackupNamesForServer'),

  getCanonicalBackupId: safePrepare(`
    SELECT backup_id
    FROM backups
    WHERE server_id = ? AND backup_name = ?
    ORDER BY date DESC, created_at DESC
    LIMIT 1
  `, 'getCanonicalBackupId'),

  updateBackupIdForName: safePrepare(`
    UPDATE backups
    SET backup_id = ?
    WHERE server_id = ? AND backup_name = ? AND backup_id != ?
  `, 'updateBackupIdForName'),

  getDistinctBackupNamesForServer: safePrepare(`
    SELECT DISTINCT backup_name
    FROM backups
    WHERE server_id = ?
  `, 'getDistinctBackupNamesForServer'),

  // New query for server cards - get backup status history for status bars
  // Uses LEFT JOIN to include servers without backups
  // Returns one row per server-backup combination, or one row per server if no backups
   getServersSummary: safePrepare(`
    SELECT
      s.id AS server_id,
      s.name AS server_name,
      s.server_url AS server_url,
      s.alias,
      s.note,
      s.group_id AS group_id,
      g.name AS group_name,
      CASE WHEN s.server_password IS NOT NULL AND s.server_password != '' THEN 1 ELSE 0 END as has_password,
      COALESCE(b.backup_name, '') AS backup_name,
      lb.last_backup_date,
      b2.id AS last_backup_id,
      b2.status AS last_backup_status,
      b2.duration_seconds AS last_backup_duration,
      COALESCE((
        SELECT COUNT(*)
        FROM backups b_count
        WHERE b_count.server_id = s.id AND (b.backup_name IS NULL OR b_count.backup_name = b.backup_name)
      ), 0) AS backup_count,
      COALESCE(b2.examined_files, 0) AS file_count,
      COALESCE(b2.size, 0) AS file_size,
      COALESCE(b2.known_file_size, 0) AS storage_size,
      COALESCE(b2.backup_list_count, 0) AS backup_versions,
      b2.available_backups AS available_backups,
      COALESCE(b2.uploaded_size, 0) AS uploaded_size,
      COALESCE(b2.warnings, 0) AS warnings,
      COALESCE(b2.errors, 0) AS errors,
      b2.backend_version AS backend_version,
      (
        SELECT GROUP_CONCAT(b_hist_status, ',')
        FROM (
          SELECT b_hist.status as b_hist_status
          FROM backups b_hist
          WHERE b_hist.server_id = s.id AND (b.backup_name IS NULL OR b_hist.backup_name = b.backup_name)
          ORDER BY b_hist.date
        )
      ) AS status_history
    FROM servers s
    LEFT JOIN server_groups g ON g.id = s.group_id
    LEFT JOIN (
      SELECT DISTINCT server_id, backup_name
      FROM backups
    ) b ON b.server_id = s.id
    LEFT JOIN (
      SELECT
        server_id,
        backup_name,
        MAX(date) AS last_backup_date
      FROM backups
      GROUP BY server_id, backup_name
    ) lb ON lb.server_id = s.id AND (b.backup_name IS NULL OR lb.backup_name = b.backup_name)
    LEFT JOIN backups b2
      ON b2.id = (
        SELECT b_latest.id
        FROM backups b_latest
        WHERE b_latest.server_id = s.id
          AND (b.backup_name IS NULL OR b_latest.backup_name = b.backup_name)
        ORDER BY b_latest.date DESC, b_latest.created_at DESC
        LIMIT 1
      )
    GROUP BY s.id, s.name, s.server_url, s.alias, s.note, s.group_id, g.name, s.server_password, COALESCE(b.backup_name, ''), lb.last_backup_date, b2.id, b2.status, b2.duration_seconds, b2.examined_files, b2.size, b2.known_file_size, b2.backup_list_count, b2.uploaded_size, b2.available_backups, b2.warnings, b2.errors, b2.backend_version
    ORDER BY s.name, COALESCE(b.backup_name, '')
  `, 'getServersSummary'),

  // New query for aggregated chart data with time range filtering
  getAggregatedChartDataWithTimeRange: safePrepare(`
    SELECT
      strftime('%Y-%m-%d', DATE(b.date)) AS date,
      b.date AS isoDate,
      SUM(COALESCE(b.uploaded_size, 0)) AS uploadedSize,
      SUM(COALESCE(b.duration_seconds, 0)) / 60.0 AS duration,
      CAST(ROUND(SUM(COALESCE(b.examined_files, 0))) AS INTEGER) AS fileCount,
      SUM(COALESCE(b.size, 0)) AS fileSize,
      SUM(COALESCE(b.known_file_size, 0)) AS storageSize,
      CAST(ROUND(SUM(COALESCE(b.backup_list_count, 0))) AS INTEGER) AS backupVersions
    FROM backups b
    WHERE b.date BETWEEN @startDate AND @endDate
    GROUP BY DATE(b.date)
    ORDER BY b.date
  `, 'getAggregatedChartDataWithTimeRange'),

  // New query for server chart data (no date filtering)
  getServerChartData: safePrepare(`
    SELECT
      strftime('%Y-%m-%d', DATE(b.date)) AS date,
      b.date AS isoDate,
      SUM(COALESCE(b.uploaded_size, 0)) AS uploadedSize,
      SUM(COALESCE(b.duration_seconds, 0)) / 60.0 AS duration,
      CAST(ROUND(SUM(COALESCE(b.examined_files, 0))) AS INTEGER) AS fileCount,
      SUM(COALESCE(b.size, 0)) AS fileSize,
      SUM(COALESCE(b.known_file_size, 0)) AS storageSize,
      CAST(ROUND(SUM(COALESCE(b.backup_list_count, 0))) AS INTEGER) AS backupVersions
    FROM backups b
    WHERE b.server_id = ?
    GROUP BY DATE(b.date)
    ORDER BY b.date
  `, 'getServerChartData'),

  // New query for server chart data with time range filtering
  getServerChartDataWithTimeRange: safePrepare(`
    SELECT
      strftime('%Y-%m-%d', DATE(b.date)) AS date,
      b.date AS isoDate,
      SUM(COALESCE(b.uploaded_size, 0)) AS uploadedSize,
      SUM(COALESCE(b.duration_seconds, 0)) / 60.0 AS duration,
      CAST(ROUND(SUM(COALESCE(b.examined_files, 0))) AS INTEGER) AS fileCount,
      SUM(COALESCE(b.size, 0)) AS fileSize,
      SUM(COALESCE(b.known_file_size, 0)) AS storageSize,
      CAST(ROUND(SUM(COALESCE(b.backup_list_count, 0))) AS INTEGER) AS backupVersions
    FROM backups b
    WHERE b.server_id = @serverId
    AND b.date BETWEEN @startDate AND @endDate
    GROUP BY DATE(b.date)
    ORDER BY b.date
  `, 'getServerChartDataWithTimeRange'),

  // New query for server/backup chart data (no date filtering)
  getServerBackupChartData: safePrepare(`
    SELECT
      strftime('%Y-%m-%d', DATE(b.date)) AS date,
      b.date AS isoDate,
      SUM(COALESCE(b.uploaded_size, 0)) AS uploadedSize,
      SUM(COALESCE(b.duration_seconds, 0)) / 60.0 AS duration,
      CAST(ROUND(SUM(COALESCE(b.examined_files, 0))) AS INTEGER) AS fileCount,
      SUM(COALESCE(b.size, 0)) AS fileSize,
      SUM(COALESCE(b.known_file_size, 0)) AS storageSize,
      CAST(ROUND(SUM(COALESCE(b.backup_list_count, 0))) AS INTEGER) AS backupVersions
    FROM backups b
    WHERE b.server_id = @serverId
    AND b.backup_name = @backupName
    GROUP BY DATE(b.date)
    ORDER BY b.date
  `, 'getServerBackupChartData'),

  // New query for server/backup chart data with time range filtering
  getServerBackupChartDataWithTimeRange: safePrepare(`
    SELECT
      strftime('%Y-%m-%d', DATE(b.date)) AS date,
      b.date AS isoDate,
      SUM(COALESCE(b.uploaded_size, 0)) AS uploadedSize,
      SUM(COALESCE(b.duration_seconds, 0)) / 60.0 AS duration,
      CAST(ROUND(SUM(COALESCE(b.examined_files, 0))) AS INTEGER) AS fileCount,
      SUM(COALESCE(b.size, 0)) AS fileSize,
      SUM(COALESCE(b.known_file_size, 0)) AS storageSize,
      CAST(ROUND(SUM(COALESCE(b.backup_list_count, 0))) AS INTEGER) AS backupVersions
    FROM backups b
    WHERE b.server_id = @serverId
      AND b.backup_name = @backupName
      AND b.date BETWEEN @startDate AND @endDate
    GROUP BY DATE(b.date)
    ORDER BY b.date
  `, 'getServerBackupChartDataWithTimeRange'),

  // User operations
  getUserById: safePrepare(`
    SELECT id, username, is_admin, must_change_password, created_at, updated_at, 
           last_login_at, last_login_ip, failed_login_attempts, locked_until,
           access_all_servers,
           access_group_id
    FROM users WHERE id = ?
  `, 'getUserById'),

  getUserByIdWithPassword: safePrepare(`
    SELECT id, username, password_hash, is_admin, must_change_password, created_at, updated_at, 
           last_login_at, last_login_ip, failed_login_attempts, locked_until,
           access_all_servers,
           access_group_id
    FROM users WHERE id = ?
  `, 'getUserByIdWithPassword'),

  getUserByUsername: safePrepare(`
    SELECT id, username, password_hash, is_admin, must_change_password, created_at, 
           updated_at, last_login_at, last_login_ip, failed_login_attempts, locked_until,
           access_all_servers,
           access_group_id
    FROM users WHERE username = ?
  `, 'getUserByUsername'),

  getAllUsers: safePrepare(`
    SELECT id, username, is_admin, must_change_password, created_at, updated_at, 
           last_login_at, last_login_ip, failed_login_attempts, locked_until,
           access_all_servers,
           access_group_id
    FROM users ORDER BY username
  `, 'getAllUsers'),

  createUser: safePrepare(`
    INSERT INTO users (
      id, username, password_hash, is_admin, must_change_password, access_all_servers
    ) VALUES (?, ?, ?, ?, ?, ?)
  `, 'createUser'),

  updateUser: safePrepare(`
    UPDATE users 
    SET username = ?, is_admin = ?, must_change_password = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, 'updateUser'),

  updateUserPassword: safePrepare(`
    UPDATE users 
    SET password_hash = ?, must_change_password = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, 'updateUserPassword'),

  updateUserLoginInfo: safePrepare(`
    UPDATE users 
    SET last_login_at = CURRENT_TIMESTAMP, last_login_ip = ?, 
        failed_login_attempts = 0, locked_until = NULL
    WHERE id = ?
  `, 'updateUserLoginInfo'),

  incrementFailedLoginAttempts: safePrepare(`
    UPDATE users 
    SET failed_login_attempts = failed_login_attempts + 1,
        locked_until = CASE 
          WHEN failed_login_attempts + 1 >= 5 
          THEN datetime('now', '+15 minutes')
          ELSE locked_until
        END
    WHERE id = ?
  `, 'incrementFailedLoginAttempts'),

  unlockUser: safePrepare(`
    UPDATE users 
    SET failed_login_attempts = 0, locked_until = NULL
    WHERE id = ?
  `, 'unlockUser'),

  deleteUser: safePrepare(`
    DELETE FROM users WHERE id = ?
  `, 'deleteUser'),

  countAdminUsers: safePrepare(`
    SELECT COUNT(*) as count FROM users WHERE is_admin = 1
  `, 'countAdminUsers'),

  updateUserServerAccessFlag: safePrepare(`
    UPDATE users
    SET access_all_servers = ?, access_group_id = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, 'updateUserServerAccessFlag'),

  deleteUserServers: safePrepare(`
    DELETE FROM user_servers WHERE user_id = ?
  `, 'deleteUserServers'),

  insertUserServer: safePrepare(`
    INSERT INTO user_servers (user_id, server_id) VALUES (?, ?)
  `, 'insertUserServer'),

  getUserServerIds: safePrepare(`
    SELECT server_id FROM user_servers WHERE user_id = ? ORDER BY server_id
  `, 'getUserServerIds'),

  getAllUserServerAssignments: safePrepare(`
    SELECT user_id, server_id FROM user_servers
  `, 'getAllUserServerAssignments'),

  copyUserServersToTarget: safePrepare(`
    INSERT OR IGNORE INTO user_servers (user_id, server_id)
    SELECT user_id, ? FROM user_servers WHERE server_id = ?
  `, 'copyUserServersToTarget'),

  deleteUserServersByServer: safePrepare(`
    DELETE FROM user_servers WHERE server_id = ?
  `, 'deleteUserServersByServer'),

  listServerGroups: safePrepare(`
    SELECT id, name, notification_recipients_json, created_at, updated_at
    FROM server_groups
    ORDER BY name COLLATE NOCASE
  `, 'listServerGroups'),

  getServerGroupById: safePrepare(`
    SELECT id, name, notification_recipients_json, created_at, updated_at
    FROM server_groups WHERE id = ?
  `, 'getServerGroupById'),

  insertServerGroup: safePrepare(`
    INSERT INTO server_groups (id, name) VALUES (?, ?)
  `, 'insertServerGroup'),

  renameServerGroup: safePrepare(`
    UPDATE server_groups
    SET name = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, 'renameServerGroup'),

  deleteServerGroup: safePrepare(`
    DELETE FROM server_groups WHERE id = ?
  `, 'deleteServerGroup'),

  getServerGroupAssignment: safePrepare(`
    SELECT id, group_id FROM servers WHERE id = ?
  `, 'getServerGroupAssignment'),

  setServerGroupId: safePrepare(`
    UPDATE servers SET group_id = ? WHERE id = ?
  `, 'setServerGroupId'),

  listServerIdsByGroup: safePrepare(`
    SELECT id FROM servers WHERE group_id = ? ORDER BY name COLLATE NOCASE
  `, 'listServerIdsByGroup'),

  listUngroupedServerIds: safePrepare(`
    SELECT id FROM servers WHERE group_id IS NULL ORDER BY name COLLATE NOCASE
  `, 'listUngroupedServerIds'),

  countServersByGroup: safePrepare(`
    SELECT group_id, COUNT(*) AS server_count
    FROM servers
    WHERE group_id IS NOT NULL
    GROUP BY group_id
  `, 'countServersByGroup'),

  countUngroupedServers: safePrepare(`
    SELECT COUNT(*) AS server_count FROM servers WHERE group_id IS NULL
  `, 'countUngroupedServers'),

  setGroupNotificationRecipients: safePrepare(`
    UPDATE server_groups
    SET notification_recipients_json = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, 'setGroupNotificationRecipients'),

  countReadKeysByGroup: safePrepare(`
    SELECT COUNT(*) AS key_count
    FROM api_keys
    WHERE group_id = ? AND scope = 'read'
  `, 'countReadKeysByGroup'),

  countEnabledReadKeysByGroup: safePrepare(`
    SELECT COUNT(*) AS key_count
    FROM api_keys
    WHERE group_id = ? AND scope = 'read' AND enabled = 1
  `, 'countEnabledReadKeysByGroup'),

  revokeApiKeysForGroup: safePrepare(`
    UPDATE api_keys
    SET enabled = 0
    WHERE group_id = ?
  `, 'revokeApiKeysForGroup'),

  listUsersByAccessGroup: safePrepare(`
    SELECT id, username FROM users
    WHERE access_group_id = ? AND is_admin = 0
    ORDER BY username COLLATE NOCASE
  `, 'listUsersByAccessGroup'),

  listGroupReports: safePrepare(`
    SELECT id, group_id, enabled, recipients_json, last_outcome, last_outcome_detail, last_outcome_at,
           created_at, updated_at
    FROM daily_summary_group_reports
    ORDER BY created_at
  `, 'listGroupReports'),

  getGroupReportById: safePrepare(`
    SELECT id, group_id, enabled, recipients_json, last_outcome, last_outcome_detail, last_outcome_at,
           created_at, updated_at
    FROM daily_summary_group_reports WHERE id = ?
  `, 'getGroupReportById'),

  getGroupReportByGroupId: safePrepare(`
    SELECT id, group_id, enabled, recipients_json, last_outcome, last_outcome_detail, last_outcome_at,
           created_at, updated_at
    FROM daily_summary_group_reports WHERE group_id = ?
  `, 'getGroupReportByGroupId'),

  insertGroupReport: safePrepare(`
    INSERT INTO daily_summary_group_reports (id, group_id, enabled, recipients_json)
    VALUES (?, ?, ?, ?)
  `, 'insertGroupReport'),

  updateGroupReport: safePrepare(`
    UPDATE daily_summary_group_reports
    SET enabled = ?, recipients_json = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, 'updateGroupReport'),

  setGroupReportOutcome: safePrepare(`
    UPDATE daily_summary_group_reports
    SET last_outcome = ?, last_outcome_detail = ?, last_outcome_at = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, 'setGroupReportOutcome'),

  // Session operations
  createSession: safePrepare(`
    INSERT INTO sessions (
      id, user_id, expires_at, ip_address, user_agent, csrf_token, csrf_expires_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `, 'createSession'),

  getSessionById: safePrepare(`
    SELECT id, user_id, created_at, last_accessed, expires_at, 
           ip_address, user_agent, csrf_token, csrf_expires_at
    FROM sessions WHERE id = ?
  `, 'getSessionById'),

  updateSessionAccess: safePrepare(`
    UPDATE sessions 
    SET last_accessed = CURRENT_TIMESTAMP
    WHERE id = ?
  `, 'updateSessionAccess'),

  updateSessionUser: safePrepare(`
    UPDATE sessions 
    SET user_id = ?, last_accessed = CURRENT_TIMESTAMP, ip_address = ?, user_agent = ?
    WHERE id = ?
  `, 'updateSessionUser'),

  updateSessionCsrfToken: safePrepare(`
    UPDATE sessions 
    SET csrf_token = ?, csrf_expires_at = ?
    WHERE id = ?
  `, 'updateSessionCsrfToken'),

  deleteSession: safePrepare(`
    DELETE FROM sessions WHERE id = ?
  `, 'deleteSession'),

  deleteUserSessions: safePrepare(`
    DELETE FROM sessions WHERE user_id = ?
  `, 'deleteUserSessions'),

  deleteExpiredSessions: safePrepare(`
    DELETE FROM sessions WHERE expires_at < datetime('now')
  `, 'deleteExpiredSessions'),

  deleteAllSessions: safePrepare(`
    DELETE FROM sessions
  `, 'deleteAllSessions'),

  // Audit log operations
  insertAuditLog: safePrepare(`
    INSERT INTO audit_log (
      user_id, username, action, category, target_type, target_id, 
      details, ip_address, user_agent, status, error_message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, 'insertAuditLog'),

  getAuditLogs: safePrepare(`
    SELECT id, timestamp, user_id as userId, username, action, category, target_type as targetType, 
           target_id as targetId, details, ip_address as ipAddress, user_agent as userAgent, status, error_message as errorMessage
    FROM audit_log
    ORDER BY timestamp DESC
    LIMIT ? OFFSET ?
  `, 'getAuditLogs'),

  getAuditLogsFiltered: safePrepare(`
    SELECT id, timestamp, user_id as userId, username, action, category, target_type as targetType, 
           target_id as targetId, details, ip_address as ipAddress, user_agent as userAgent, status, error_message as errorMessage
    FROM audit_log
    WHERE 1=1
      AND (@startDate IS NULL OR timestamp >= @startDate)
      AND (@endDate IS NULL OR timestamp < datetime(@endDate, '+1 day'))
      AND (@userId IS NULL OR user_id = @userId)
      AND (@username IS NULL OR username = @username)
      AND (@action IS NULL OR action = @action)
      AND (@category IS NULL OR category = @category)
      AND (@status IS NULL OR status = @status)
    ORDER BY timestamp DESC
    LIMIT @limit OFFSET @offset
  `, 'getAuditLogsFiltered'),

  countAuditLogs: safePrepare(`
    SELECT COUNT(*) as count FROM audit_log
  `, 'countAuditLogs'),

  countAuditLogsFiltered: safePrepare(`
    SELECT COUNT(*) as count FROM audit_log
    WHERE 1=1
      AND (@startDate IS NULL OR timestamp >= @startDate)
      AND (@endDate IS NULL OR timestamp < datetime(@endDate, '+1 day'))
      AND (@userId IS NULL OR user_id = @userId)
      AND (@username IS NULL OR username = @username)
      AND (@action IS NULL OR action = @action)
      AND (@category IS NULL OR category = @category)
      AND (@status IS NULL OR status = @status)
  `, 'countAuditLogsFiltered'),

  deleteOldAuditLogs: safePrepare(`
    DELETE FROM audit_log 
    WHERE timestamp < datetime('now', '-' || ? || ' days')
  `, 'deleteOldAuditLogs'),

  getAuditLogStats: safePrepare(`
    SELECT 
      COUNT(*) as totalEvents,
      SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successCount,
      SUM(CASE WHEN status = 'failure' THEN 1 ELSE 0 END) as failureCount,
      SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) as errorCount
    FROM audit_log
    WHERE timestamp >= datetime('now', '-' || ? || ' days')
  `, 'getAuditLogStats'),

  getUniqueAuditActions: safePrepare(`
    SELECT DISTINCT action
    FROM audit_log
    WHERE action IS NOT NULL AND action != ''
    ORDER BY action
  `, 'getUniqueAuditActions'),

  getUniqueAuditCategories: safePrepare(`
    SELECT DISTINCT category
    FROM audit_log
    WHERE category IS NOT NULL AND category != ''
    ORDER BY category
  `, 'getUniqueAuditCategories'),

  getUniqueAuditStatuses: safePrepare(`
    SELECT DISTINCT status
    FROM audit_log
    WHERE status IS NOT NULL AND status != ''
    ORDER BY status
  `, 'getUniqueAuditStatuses'),

  getAllApiKeys: safePrepare(`
    SELECT k.id, k.name, k.key_hash, k.key_prefix, k.key_suffix, k.scope, k.description, k.enabled,
           k.created_at, k.created_by, k.expires_at, k.last_used_at, k.usage_count, k.group_id,
           g.name AS group_name
    FROM api_keys k
    LEFT JOIN server_groups g ON g.id = k.group_id
    ORDER BY k.created_at DESC
  `, 'getAllApiKeys'),

  getApiKeyById: safePrepare(`
    SELECT k.id, k.name, k.key_hash, k.key_prefix, k.key_suffix, k.scope, k.description, k.enabled,
           k.created_at, k.created_by, k.expires_at, k.last_used_at, k.usage_count, k.group_id,
           g.name AS group_name
    FROM api_keys k
    LEFT JOIN server_groups g ON g.id = k.group_id
    WHERE k.id = ?
  `, 'getApiKeyById'),

  getApiKeyByHash: safePrepare(`
    SELECT k.id, k.name, k.key_hash, k.key_prefix, k.key_suffix, k.scope, k.description, k.enabled,
           k.created_at, k.created_by, k.expires_at, k.last_used_at, k.usage_count, k.group_id,
           g.name AS group_name
    FROM api_keys k
    LEFT JOIN server_groups g ON g.id = k.group_id
    WHERE k.key_hash = ?
  `, 'getApiKeyByHash'),

  insertApiKey: safePrepare(`
    INSERT INTO api_keys (
      id, name, key_hash, key_prefix, key_suffix, scope, description, enabled, created_by, expires_at, group_id
    ) VALUES (
      @id, @name, @key_hash, @key_prefix, @key_suffix, @scope, @description, @enabled, @created_by, @expires_at, @group_id
    )
  `, 'insertApiKey'),

  updateApiKey: safePrepare(`
    UPDATE api_keys
    SET name = COALESCE(@name, name),
        description = COALESCE(@description, description),
        enabled = COALESCE(@enabled, enabled)
    WHERE id = @id
  `, 'updateApiKey'),

  deleteApiKey: safePrepare(`
    DELETE FROM api_keys WHERE id = ?
  `, 'deleteApiKey'),

  touchApiKey: safePrepare(`
    UPDATE api_keys
    SET last_used_at = CURRENT_TIMESTAMP,
        usage_count = usage_count + 1
    WHERE id = ?
  `, 'touchApiKey'),

  getRecentUploadIps: safePrepare(`
    SELECT ip_address as ip, COUNT(*) as count, MAX(timestamp) as lastSeen
    FROM audit_log
    WHERE action = 'backup_upload' AND ip_address IS NOT NULL AND ip_address != ''
    GROUP BY ip_address
    ORDER BY lastSeen DESC
    LIMIT 10
  `, 'getRecentUploadIps'),

  getRecentAdminLoginIps: safePrepare(`
    SELECT ip_address as ip, COUNT(*) as count, MAX(timestamp) as lastSeen
    FROM audit_log
    WHERE action = 'login' AND category = 'auth' AND status = 'success'
      AND ip_address IS NOT NULL AND ip_address != ''
    GROUP BY ip_address
    ORDER BY lastSeen DESC
    LIMIT 10
  `, 'getRecentAdminLoginIps'),

  countEnabledApiKeysByScope: safePrepare(`
    SELECT scope, COUNT(*) as count
    FROM api_keys
    WHERE enabled = 1 AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)
    GROUP BY scope
  `, 'countEnabledApiKeysByScope'),

  };
}

// Helper function to parse duration string to seconds
export function parseDurationToSeconds(duration: string): number {
  const [hours, minutes, seconds] = duration.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}

// Helper function to format duration from seconds
export function formatDurationFromSeconds(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Check and update CRON_PORT configuration after database initialization is complete
ensureDatabaseInitialized().then(() => {
  import('./db-utils').then(({ checkAndUpdateCronPort }) => {
    checkAndUpdateCronPort();
  }).catch((error) => {
    errorWithTimestamp('Failed to check and update CRON_PORT configuration:', error instanceof Error ? error.message : String(error));
  });
}).catch(error => {
  errorWithTimestamp('Failed to complete database initialization before checking CRON_PORT:', error);
});

// Create a proxy that ensures database initialization is complete before operations
// Note: Database operations are SYNCHRONOUS (better-sqlite3), so we must ensure
// initialization completes before any operations are attempted
const dbOpsProxy = new Proxy({} as ReturnType<typeof createDbOps>, {
  get(target, prop) {
    // Only handle string properties, ignore symbols
    if (typeof prop !== 'string') {
      return undefined;
    }

    // If database is not ready, throw a clear error
    // We cannot wait asynchronously because better-sqlite3 operations are synchronous
          const currentDbOps = globalWithDupliDbOps.__duplistatusDbOps ?? dbOps;
          if (!currentDbOps) {
      throw new Error(
        `[Database] Operation '${prop}' attempted before database initialization completed. ` +
        `This is likely a timing issue during startup. Database operations are synchronous and ` +
        `cannot wait for async initialization. Ensure 'await ensureDatabaseInitialized()' ` +
        `completes before accessing database operations.`
      );
          }
          
          // Get the actual method from dbOps
          const method = (currentDbOps as Record<string, unknown>)[prop];
          if (typeof method !== 'object' || method === null) {
            throw new Error(`Database operation '${prop}' not found or is not an object.`);
          }
          
    // Return the method directly (it's a prepared statement object with .all, .get, .run)
    return method;
  }
});

// Create a proxy for the *db connection* itself.
// This avoids "database connection is not open" errors caused by stale module instances
// after restore/reinitialize in dev/HMR: the proxy always uses global.__dbInstance.
const dbProxy = new Proxy({} as Database.Database, {
  get(_target, prop) {
    if (typeof prop !== 'string') {
      return undefined;
    }

    const currentDb = (global.__dbInstance && global.__dbInstance.open) ? global.__dbInstance : db;
    if (!currentDb || !currentDb.open) {
      throw new Error('The database connection is not open');
    }

    const value = (currentDb as unknown as Record<string, unknown>)[prop];
    if (typeof value === 'function') {
      return (value as (...args: unknown[]) => unknown).bind(currentDb);
    }
    return value;
  }
});

// Export cleanup function for explicit calls
export function performDatabaseCleanup(reason?: string): void {
  const cleanupFn = (global as typeof globalThis & { __dbCleanupFunction?: (reason?: string) => void }).__dbCleanupFunction;
  if (cleanupFn) {
    cleanupFn(reason);
  }
}

// Export database path for backup/restore operations
export function getDatabasePath(): string {
  return dbPath;
}

/**
 * Create a backup of the database using better-sqlite3's backup method
 * This ensures a consistent backup even while the database is in use
 */
export async function backupDatabaseToFile(backupPath: string): Promise<void> {
  if (!db || !db.open) {
    throw new Error('Database is not initialized or closed');
  }
  
  // Use better-sqlite3's backup method for consistent backup
  // The backup() method returns a Promise when given a path string
  await db.backup(backupPath);
}

/**
 * Generate SQL dump of the database
 */
export function dumpDatabaseToSQL(): string {
  if (!db || !db.open) {
    throw new Error('Database is not initialized or closed');
  }

  const sqlStatements: string[] = [];
  
  // Begin transaction
  sqlStatements.push('BEGIN TRANSACTION;');
  
  // Get all tables
  const tables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name NOT LIKE 'sqlite_%'
    ORDER BY name
  `).all() as Array<{ name: string }>;
  
  for (const table of tables) {
    const tableName = table.name;
    
    // Get table schema
    const schema = db.prepare(`SELECT sql FROM sqlite_master WHERE type='table' AND name=?`).get(tableName) as { sql: string } | undefined;
    if (schema && schema.sql) {
      sqlStatements.push(schema.sql + ';');
    }
    
    // Get table data
    const rows = db.prepare(`SELECT * FROM ${tableName}`).all() as Array<Record<string, unknown>>;
    
    if (rows.length > 0) {
      // Get column names
      const firstRow = rows[0];
      const columns = Object.keys(firstRow);
      
      for (const row of rows) {
        const values = columns.map(col => {
          const value = row[col];
          if (value === null) {
            return 'NULL';
          } else if (typeof value === 'string') {
            // Escape single quotes
            return `'${value.replace(/'/g, "''")}'`;
          } else if (typeof value === 'number') {
            return String(value);
          } else if (typeof value === 'boolean') {
            return value ? '1' : '0';
          } else {
            // For JSON or other types, stringify and escape
            return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
          }
        });
        
        sqlStatements.push(`INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${values.join(', ')});`);
      }
    }
  }
  
  // Commit transaction
  sqlStatements.push('COMMIT;');
  
  return sqlStatements.join('\n');
}

/**
 * Validate database file integrity
 */
export function validateDatabaseFile(filePath: string): boolean {
  try {
    const testDb = new Database(filePath, { readonly: true });
    const result = testDb.prepare('PRAGMA integrity_check').get() as { 'integrity_check': string };
    testDb.close();
    
    return result['integrity_check'] === 'ok';
  } catch (error) {
    console.error('Database integrity check failed:', error instanceof Error ? error.message : String(error));
    return false;
  }
}

/**
 * Create a safety backup before restore operations
 * Automatically maintains only the last 5 safety backups
 */
export function createSafetyBackup(): string {
  const dbDir = path.dirname(dbPath);
  const dbName = path.basename(dbPath, path.extname(dbPath));
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(dbDir, `${dbName}-safety-backup-${timestamp}.db`);
  
  if (fs.existsSync(dbPath)) {
    fs.copyFileSync(dbPath, backupPath);
  }
  
  // Clean up old safety backups, keeping only the last 5
  try {
    const files = fs.readdirSync(dbDir)
      .filter(file => {
        const fullPath = path.join(dbDir, file);
        return file.startsWith(`${dbName}-safety-backup-`) && 
               file.endsWith('.db') &&
               fs.statSync(fullPath).isFile();
      })
      .map(file => ({
        name: file,
        path: path.join(dbDir, file),
        mtime: fs.statSync(path.join(dbDir, file)).mtime.getTime()
      }))
      .sort((a, b) => b.mtime - a.mtime); // Sort by modification time, newest first
    
    // Keep only the last 5 safety backups
    const MAX_SAFETY_BACKUPS = 5;
    if (files.length > MAX_SAFETY_BACKUPS) {
      const filesToDelete = files.slice(MAX_SAFETY_BACKUPS);
      for (const file of filesToDelete) {
        try {
          fs.unlinkSync(file.path);
          console.log(`[Database] Deleted old safety backup: ${file.name}`);
        } catch (deleteError) {
          console.warn(`[Database] Failed to delete old safety backup ${file.name}:`, deleteError instanceof Error ? deleteError.message : String(deleteError));
        }
      }
    }
  } catch (cleanupError) {
    // Don't fail the backup creation if cleanup fails
    console.warn('[Database] Failed to cleanup old safety backups:', cleanupError instanceof Error ? cleanupError.message : String(cleanupError));
  }
  
  return backupPath;
}

/**
 * Run WAL checkpoint (TRUNCATE) to flush all WAL content into the main database file
 * and truncate/remove the WAL file. Call before close + file replace on restore so
 * the on-disk .db is consistent and no stale -wal/-shm remain.
 */
export function runWalCheckpointTruncate(): void {
  const instance = (global.__dbInstance && global.__dbInstance.open) ? global.__dbInstance : db;
  if (!instance || !instance.open) {
    return;
  }
  try {
    instance.pragma('wal_checkpoint(TRUNCATE)');
  } catch (error) {
    warnWithTimestamp('[Database] WAL checkpoint before restore failed:', error instanceof Error ? error.message : String(error));
  }
}

/**
 * Close database connection (for restore operations)
 */
export function closeDatabaseConnection(): void {
  if (global.__dbInstance && global.__dbInstance.open) {
    global.__dbInstance.close();
    global.__dbInstance = undefined;
  }
}

/**
 * Reset database state after restore
 * This forces reinitialization of dbOps, migrator, and other components
 */
function resetDatabaseState(): void {
  // Reset database status to force reinitialization
  databaseStatus = DatabaseStatus.NOT_STARTED;
  global.__databaseStatus = databaseStatus;
  initializationError = null;
  initializationPromise = null;
  global.__initializationPromise = null;
  
  // Clear dbOps so it gets recreated with new connection
  dbOps = null;
  globalWithDupliDbOps.__duplistatusDbOps = null;
  
  // Recreate migrator with the new database connection
  // Use global.__dbInstance which should have been updated by reinitializeDatabaseConnection
  if (global.__dbInstance && global.__dbInstance.open) {
    migrator = new DatabaseMigrator(global.__dbInstance, dbPath);
  } else {
    // Fallback to module-level db (should also be updated)
    if (db && db.open) {
      migrator = new DatabaseMigrator(db, dbPath);
    }
  }
}

/**
 * Public function to reset database state after restore
 * Exported for use in restore operations
 */
export function resetDatabaseStateAfterRestore(): void {
  resetDatabaseState();
}

/**
 * Reinitialize database connection after restore
 * Updates both global and module-level db variables and resets state
 */
export function reinitializeDatabaseConnection(): void {
  // Close existing connection if any
  if (global.__dbInstance && global.__dbInstance.open) {
    global.__dbInstance.close();
  }
  
  // Create new connection
  let newDb: Database.Database;
  try {
    newDb = new Database(dbPath, {
      timeout: 10000,
      readonly: false,
      fileMustExist: false
    });
    
    // Configure SQLite settings
    try {
      newDb.pragma('journal_mode = WAL');
    } catch (error) {
      warnWithTimestamp('Could not set WAL mode:', error);
    }
    
    newDb.pragma('synchronous = NORMAL');
    newDb.pragma('cache_size = -10000');
    newDb.pragma('temp_store = memory');
    newDb.pragma('mmap_size = 0');
    newDb.pragma('wal_autocheckpoint = 1000');
    newDb.pragma('busy_timeout = 30000');
    
    // Update global instance
    global.__dbInstance = newDb;
    
    // Update module-level db variable
    updateDbInstance(newDb);
    
    // Reset database state to force reinitialization
    resetDatabaseState();
  } catch (error) {
    errorWithTimestamp('Failed to reinitialize database:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * Restore database from SQL dump
 */
/**
 * Parse SQL content into individual statements, respecting string boundaries
 * This properly handles semicolons inside string literals
 */
function parseSQLStatements(sqlContent: string): string[] {
  const statements: string[] = [];
  let currentStatement = '';
  let inString = false;
  let i = 0;
  
  while (i < sqlContent.length) {
    const char = sqlContent[i];
    const nextChar = i + 1 < sqlContent.length ? sqlContent[i + 1] : null;
    
    if (char === "'" && !inString) {
      // Start of string literal
      inString = true;
      currentStatement += char;
    } else if (char === "'" && inString) {
      // Check if it's an escaped quote ('') or end of string
      if (nextChar === "'") {
        // Escaped quote ('')
        currentStatement += "''";
        i++; // Skip the next quote
      } else {
        // End of string literal
        inString = false;
        currentStatement += char;
      }
    } else if (char === ';' && !inString) {
      // Statement terminator (only outside strings)
      currentStatement = currentStatement.trim();
      if (currentStatement.length > 0) {
        statements.push(currentStatement);
      }
      currentStatement = '';
    } else {
      currentStatement += char;
    }
    
    i++;
  }
  
  // Add final statement if there's any remaining content
  currentStatement = currentStatement.trim();
  if (currentStatement.length > 0) {
    statements.push(currentStatement);
  }
  
  return statements;
}

export function restoreDatabaseFromSQL(sqlContent: string): void {
  // Get current database instance (from global if local is closed)
  const currentDb = (global.__dbInstance && global.__dbInstance.open) ? global.__dbInstance : db;
  
  if (!currentDb || !currentDb.open) {
    throw new Error('Database is not initialized or closed');
  }
  
  // Parse SQL statements properly (respecting string boundaries)
  const allStatements = parseSQLStatements(sqlContent);
  
  // Filter out empty statements, comments, and transaction control statements
  const statements = allStatements
    .map(s => s.trim())
    .filter(s => {
      // Filter out empty statements and comments
      if (s.length === 0 || s.startsWith('--')) {
        return false;
      }
      
      // Filter out transaction control statements (case-insensitive)
      const upperStatement = s.toUpperCase().trim();
      if (
        upperStatement === 'BEGIN TRANSACTION' ||
        upperStatement === 'BEGIN' ||
        upperStatement === 'COMMIT' ||
        upperStatement === 'COMMIT TRANSACTION' ||
        upperStatement === 'ROLLBACK' ||
        upperStatement === 'ROLLBACK TRANSACTION'
      ) {
        return false;
      }
      
      return true;
    });
  
  // Separate CREATE TABLE statements from other statements (INSERT, CREATE INDEX, etc.)
  // This ensures tables are created before data is inserted
  const createTableStatements: string[] = [];
  const otherStatements: string[] = [];
  
  for (const statement of statements) {
    const upperStatement = statement.toUpperCase().trim();
    if (upperStatement.startsWith('CREATE TABLE')) {
      createTableStatements.push(statement);
    } else {
      otherStatements.push(statement);
    }
  }
  
  // Disable foreign key checks BEFORE starting the transaction
  // In SQLite, PRAGMA foreign_keys must be set before the transaction begins
  currentDb.pragma('foreign_keys = OFF');
  
  // Execute in a transaction
  const transaction = currentDb.transaction(() => {
    // First, drop all existing user tables (excluding sqlite system tables)
    // This ensures we can restore from SQL that contains CREATE TABLE statements
    const tables = currentDb.prepare(`
      SELECT name FROM sqlite_master
      WHERE type='table' AND name NOT LIKE 'sqlite_%'
      ORDER BY name
    `).all() as Array<{ name: string }>;
    
    try {
      // Drop all user tables
      for (const table of tables) {
        currentDb.exec(`DROP TABLE IF EXISTS ${table.name};`);
      }
      
      // Execute CREATE TABLE statements first
      for (const statement of createTableStatements) {
        if (statement.trim()) {
          try {
            currentDb.exec(statement);
          } catch (error) {
            throw new Error(`Failed to execute CREATE TABLE statement: ${statement.substring(0, 100)}... Error: ${error instanceof Error ? error.message : String(error)}`);
          }
        }
      }
      
      // Then execute all other statements (INSERT, CREATE INDEX, etc.)
      for (const statement of otherStatements) {
        if (statement.trim()) {
          try {
            currentDb.exec(statement);
          } catch (error) {
            throw new Error(`Failed to execute SQL statement: ${statement.substring(0, 100)}... Error: ${error instanceof Error ? error.message : String(error)}`);
          }
        }
      }
    } catch (error) {
      // Re-throw to let transaction handle rollback
      throw error;
    }
  });
  
  try {
    transaction();
  } finally {
    // Always re-enable foreign keys at the end, even if there's an error
    currentDb.pragma('foreign_keys = ON');
  }
}

// Export the database instance and operations
export { 
  dbProxy as db, 
  dbOpsProxy as dbOps, 
  ensureDatabaseInitialized, 
  getDatabaseStatus, 
  checkDatabaseHealth, 
  performDatabaseMaintenance,
  vacuumDatabase,
}; 