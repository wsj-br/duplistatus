/**
 * Take screenshots for documentation.
 * Options: --locale en[,de,...] (optional); --screenshots/-s name[,name,...] (optional); -h/--help for usage.
 */
import { chromium, type BrowserContext, type Page } from 'playwright';
import { mkdir } from 'fs/promises';
import { existsSync, createWriteStream, readFileSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import util from 'util';

// Logging setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const LOG_DIR = join(__dirname, '..', 'dev');
let logStream: ReturnType<typeof createWriteStream> | null = null;

function initLogFile(): string {
  const d = new Date();
  const Y = d.getFullYear();
  const M = String(d.getMonth() + 1).padStart(2, '0');
  const D = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  
  // Create dev directory if it doesn't exist
  if (!existsSync(LOG_DIR)) {
    mkdir(LOG_DIR, { recursive: true });
  }
  
  const logPath = join(LOG_DIR, `take-screenshots-${Y}${M}${D}-${h}${m}${s}.log`);
  logStream = createWriteStream(logPath, { flags: 'a' });
  return logPath;
}

function getTimestamp(): string {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

const origConsoleLog = console.log.bind(console);
const origConsoleError = console.error.bind(console);

/** Navigation wait strategy for Next.js dev — see Next.js guidance (next.js#52265): avoid
 *  networkidle (HMR + /api/ping never settle). Use 'domcontentloaded' as the fastest reliable
 *  milestone, then wait for app-specific DOM signals via navigateApp(). Playwright also supports
 *  'commit', but 'domcontentloaded' is kept to preserve existing timing behavior. */
const PAGE_GOTO_WAIT = 'domcontentloaded' as const;
const PAGE_GOTO_TIMEOUT_MS = 60000;

/**
 * page.goto that tolerates net::ERR_ABORTED caused by competing client-side navigations.
 * The app can fire its own window.location redirect (e.g. the /login page redirects to "/" once it
 * detects an authenticated session) at the same moment we issue an explicit goto. Playwright aborts
 * the superseded navigation and throws ERR_ABORTED — unlike Puppeteer, which resolved silently. We
 * wait for the competing redirect to settle and retry; the caller's readyTarget check then confirms
 * the correct page actually rendered. (This race is timing-dependent and surfaces on fast prod builds.)
 */
async function gotoWithRetry(
  page: Page,
  url: string,
  options: { waitUntil: typeof PAGE_GOTO_WAIT; timeout: number },
  retries: number = 3
): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    try {
      await page.goto(url, options);
      return;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('net::ERR_ABORTED') && attempt <= retries) {
        await delay(250 * attempt);
        continue;
      }
      throw err;
    }
  }
}

/**
 * Navigate and wait for an app element — do not rely on load/domcontentloaded/networkidle alone.
 * Next.js client routing and dev-server HMR keep background connections open indefinitely.
 */
async function navigateApp(
  page: Page,
  path: string,
  options?: { readyTarget?: string; timeoutMs?: number }
): Promise<void> {
  const timeoutMs = options?.timeoutMs ?? PAGE_GOTO_TIMEOUT_MS;
  logDetail(`Navigating to ${path}`);
  await gotoWithRetry(page, makeUrl(path), { waitUntil: PAGE_GOTO_WAIT, timeout: timeoutMs });
  if (options?.readyTarget) {
    const found = await waitForScreenshotTarget(page, options.readyTarget, timeoutMs);
    if (!found) {
      throw new Error(`Page ${path} did not render data-screenshot-target="${options.readyTarget}" within ${timeoutMs}ms`);
    }
  }
  if (currentCaptureLocale) {
    await waitForUiLocale(page, currentCaptureLocale, timeoutMs);
  }
}

async function waitForAuthenticated(page: Page, timeoutMs: number = PAGE_GOTO_TIMEOUT_MS): Promise<boolean> {
  try {
    await page.waitForFunction(
      async () => {
        try {
          const res = await fetch('/api/auth/me', { credentials: 'include' });
          const data = (await res.json()) as { authenticated?: boolean };
          return data.authenticated === true;
        } catch {
          return false;
        }
      },
      undefined,
      { timeout: timeoutMs, polling: 500 }
    );
    return true;
  } catch {
    return false;
  }
}

function formatLogLine(msg: string, ...args: unknown[]): string {
  const formatted = args.length > 0 ? util.format(msg, ...args) : msg;
  if (scriptStartTime == null) {
    return `${getTimestamp()} - ${formatted}`;
  }
  return `[${formatElapsedMs(Date.now() - scriptStartTime)}] ${formatted}`;
}

/** While true, routine capture logs stay in the log file and the console shows one progress line per shot. */
let detailLogging = false;

function writeLogFile(line: string): void {
  if (logStream && logStream.writable) {
    logStream.write(line.replace(/\x1b\[[0-9;]*m/g, '') + '\n');
  }
}

function log(msg: string, ...args: unknown[]): void {
  const line = formatLogLine(msg, ...args);
  if (!detailLogging) {
    origConsoleLog(line);
  }
  writeLogFile(line);
}

function logDetail(msg: string, ...args: unknown[]): void {
  writeLogFile(formatLogLine(msg, ...args));
}

function logProgress(message: string): void {
  const line = formatLogLine(message);
  origConsoleLog(line);
  writeLogFile(line);
}

function logError(message: string): void {
  const line = formatLogLine(`${colors.red}${message}${colors.reset}`);
  origConsoleError(line);
  writeLogFile(formatLogLine(message));
}

const BASE_URL = process.env.SCREENSHOT_BASE_URL ?? 'http://localhost:8666';
const ADMIN_USERNAME = 'admin';
const USER_USERNAME = 'user';
const VIEWPORT_WIDTH = 1920;
const VIEWPORT_HEIGHT = 1080;

/** Timeout (ms) for waiting for data-screenshot-target elements to appear. */
const SCREENSHOT_TARGET_TIMEOUT = 15000;

/** Shape of entries in src/locales/ui-languages.json. */
interface UiLanguage {
  code: string;
  label: string;
  englishName: string;
  direction: string;
  isSourceLocale?: boolean;
}

/** UI locales, read from src/locales/ui-languages.json so the list stays in sync with the app. */
const UI_LANGUAGES_PATH = join(__dirname, '..', 'src', 'locales', 'ui-languages.json');
const UI_LANGUAGES = JSON.parse(readFileSync(UI_LANGUAGES_PATH, 'utf-8')) as UiLanguage[];
const LOCALES: readonly string[] = UI_LANGUAGES.map((lang) => lang.code);

type Locale = string;

// Timing: recordDuration is called by the capture runner for each planned shot.
let scriptStartTime: number | null = null;
let lastOperationTimestamp: number = 0;
let currentCaptureLocale: Locale | null = null;
const screenshotDurations = new Map<string, Map<Locale, number>>();

function recordDuration(filename: string, ms: number): void {
  if (currentCaptureLocale != null) {
    let inner = screenshotDurations.get(filename);
    if (!inner) {
      inner = new Map<Locale, number>();
      screenshotDurations.set(filename, inner);
    }
    inner.set(currentCaptureLocale, ms);
  }
  lastOperationTimestamp = Date.now();
}

function formatElapsedMs(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/** Format milliseconds as HH:MM:SS.S for summary and table. */
function formatDurationHms(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${tenths}`;
}

/** Parse --locale from argv. Returns list of locales to capture; if not passed, returns all. */
function normalizeLocaleSelection(requested: string[]): Locale[] {
  if (requested.length === 0) {
    logError('--locale requires one or more locales (comma-separated). Example: --locale en-GB,de');
    process.exit(1);
  }
  const validSet = new Set<string>(LOCALES);
  const invalid = requested.filter((locale) => !validSet.has(locale));
  if (invalid.length > 0) {
    logError(`Invalid locale(s): ${invalid.join(', ')}. Valid: ${LOCALES.join(', ')}`);
    process.exit(1);
  }
  return [...new Set(requested)] as Locale[];
}

function parseLocaleArg(): Locale[] {
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === '--locale') {
      const value = process.argv[i + 1];
      if (!value || value.startsWith('--')) {
        logError('--locale requires one or more locales (comma-separated). Example: --locale en-GB,de');
        process.exit(1);
      }
      return normalizeLocaleSelection(value.split(',').map((locale) => locale.trim()).filter(Boolean));
    }
    if (arg.startsWith('--locale=')) {
      const value = arg.slice('--locale='.length).trim();
      if (!value) {
        logError('--locale= requires one or more locales (comma-separated). Example: --locale=en-GB,de');
        process.exit(1);
      }
      return normalizeLocaleSelection(value.split(',').map((locale) => locale.trim()).filter(Boolean));
    }
  }
  return [...LOCALES];
}

/** Parse --screenshots from argv. Returns filenames to capture; if not passed, returns null (all). */
function parseScreenshotsArg(): string[] | null {
  let raw: string | null = null;
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === '--screenshots' || arg === '-s') {
      const value = process.argv[i + 1];
      if (!value || value.startsWith('--') || value.startsWith('-')) {
        logError('--screenshots requires one or more screenshot names (comma-separated). Example: --screenshots screen-main-dashboard-card-mode,screen-metrics');
        process.exit(1);
      }
      raw = value;
      break;
    }
    if (arg.startsWith('--screenshots=')) {
      raw = arg.slice('--screenshots='.length).trim();
      if (!raw) {
        logError('--screenshots= requires one or more screenshot names (comma-separated). Example: --screenshots=screen-main-dashboard-card-mode,screen-metrics');
        process.exit(1);
      }
      break;
    }
  }
  if (raw === null) return null;

  const requested = raw.split(',').map((name) => name.trim()).filter(Boolean);
  if (requested.length === 0) {
    logError('--screenshots requires one or more screenshot names.');
    process.exit(1);
  }

  const valid = registeredScreenshotNames();
  const invalid = requested.filter((name) => {
    const filename = name.endsWith('.png') ? name : `${name}.png`;
    return !valid.has(filename);
  });
  if (invalid.length > 0) {
    logError(`Invalid screenshot name(s): ${invalid.join(', ')}`);
    log(`Valid screenshot names: ${Array.from(valid).join(', ')}`);
    process.exit(1);
  }
  return [...new Set(requested.map((name) => (name.endsWith('.png') ? name : `${name}.png`)))];
}

function getScreenshotDir(locale: Locale): string {
  if (locale === 'en-GB') {
    return 'documentation/static/assets';
  }
  return `documentation/i18n/${locale}/docusaurus-plugin-content-docs/current/assets`;
}

function makeUrl(pathWithLeadingSlash: string): string {
  const path = pathWithLeadingSlash.startsWith('/') ? pathWithLeadingSlash : `/${pathWithLeadingSlash}`;
  return `${BASE_URL}${path}`;
}

const LOCALE_COOKIE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

/** Resolve the authenticated user id (same pattern as switchToTableView / setDarkTheme). */
async function getPageUserId(page: Page): Promise<string | null> {
  return page.evaluate(async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = (await response.json()) as {
        authenticated?: boolean;
        user?: { id?: string };
      };
      if (data.authenticated && data.user?.id) {
        return data.user.id;
      }
    } catch {
      // fall through to localStorage scan
    }
    const keys = Object.keys(localStorage);
    for (const key of keys) {
      if (key.includes('user') && key.includes('id')) {
        const value = localStorage.getItem(key);
        if (value && value.length > 10) {
          return value;
        }
      }
    }
    return null;
  });
}

async function patchScreenshotPreferences(
  page: Page,
  patch: Record<string, string>,
): Promise<void> {
  const csrfToken = await getCSRFToken(page);
  const result = await page.evaluate(
    async ({ token, body }: { token: string; body: Record<string, string> }) => {
      const response = await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      return { ok: response.ok, status: response.status };
    },
    { token: csrfToken, body: patch },
  );
  if (!result.ok) {
    throw new Error(`Failed to save screenshot preferences (${result.status})`);
  }
}

/**
 * Set the capture locale the same way the app stores it: NEXT_LOCALE cookie (SSR)
 * plus this user's database preference. Call this before the next navigation so
 * SSR and the client agree.
 */
async function setLocale(page: Page, locale: Locale, userId: string): Promise<void> {
  await page.context().addCookies([
    {
      name: 'NEXT_LOCALE',
      value: locale,
      url: BASE_URL,
    },
  ]);

  await page.evaluate(
    ({ loc, maxAge }: { loc: string; maxAge: number }) => {
      document.cookie = `NEXT_LOCALE=${encodeURIComponent(loc)}; path=/; max-age=${maxAge}; SameSite=Lax`;
    },
    { loc: locale, maxAge: LOCALE_COOKIE_MAX_AGE_SECONDS }
  );
  await patchScreenshotPreferences(page, { uiLocale: locale });
  logDetail(`Set UI locale to ${locale} (user ${userId})`);
}

/**
 * Wait until client i18n has applied the target locale.
 * Do not use SSR `html lang` — the cookie can set that before translations load.
 * A missing marker is a failure: the page has not proved the locale bundle is active.
 */
async function waitForUiLocale(page: Page, locale: Locale, timeoutMs: number = 15000): Promise<void> {
  try {
    await page.waitForFunction(
      (expected: string) => document.documentElement.getAttribute('data-i18n-ready') === expected,
      locale,
      { timeout: timeoutMs }
    );
    logDetail(`UI locale ready: ${locale}`);
  } catch {
    const actual = await page.evaluate(() => document.documentElement.getAttribute('data-i18n-ready'));
    logError(`Timed out waiting for UI locale ${locale} (data-i18n-ready=${actual ?? 'missing'})`);
    throw new Error(`UI locale did not become ${locale} within ${timeoutMs}ms (data-i18n-ready=${actual ?? 'missing'})`);
  }
}

// ANSI color codes for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
};

function showEnvFormat(): void {
  log(`${colors.yellow}Environment variables:${colors.reset}`);
  log(`ADMIN_PASSWORD="your-admin-password"`);
  log(`USER_PASSWORD="your-user-password"`);
  log(`${colors.reset}`);
}

function showHelp(): void {
  const script = process.argv[1]?.split(/[/\\]/).pop() ?? 'take-screenshots.ts';
  console.log(`Usage: pnpm ${script} [options]
       
Take screenshots of the application for documentation.

Options:
  --locale <locales>   Comma-separated locales to capture (default: all). 
                       Valid: ${LOCALES.join(', ')}

                       note: locales are case-sensitive.

  -s, --screenshots <names>
                       Comma-separated list of specific screenshot names to capture
                       (default: all). Example: -s screen-main-dashboard-card-mode,screen-metrics
                       Only the selected shots run. Dataset reduction runs when a
                       reduced-data shot is selected.

  --dry-run            Print the capture plan and exit without changing data.

  -h, --help           Show this help and exit.

Environment (required unless --help):
  ADMIN_PASSWORD       Password for admin account.
  USER_PASSWORD        Password for regular user account.

Requirements:
  Development server running at ${BASE_URL}
  Playwright browsers (installed automatically after checks via pnpm exec playwright install)

Examples:
  pnpm ${script}                          # All locales, all screenshots
  pnpm ${script} --locale en-GB           # English only
  pnpm ${script} --locale en-GB,de,pt-BR
  pnpm ${script} -s screen-main-dashboard-card-mode
  pnpm ${script} --screenshots screen-main-dashboard-card-mode,screen-metrics
  pnpm ${script} --locale de -s screen-main-dashboard-card-mode
`);
}

// --help / -h before password check so help works without env
if (process.argv.some(a => a === '--help' || a === '-h')) {
  showHelp();
  process.exit(0);
}

// Read passwords from environment variables
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const USER_PASSWORD = process.env.USER_PASSWORD;

// Validate that passwords are set
if (!ADMIN_PASSWORD) {
  logError('ADMIN_PASSWORD environment variable is not set. Please set it before running the script.');
  showEnvFormat();
  process.exit(1);
}

if (!USER_PASSWORD) {
  logError('USER_PASSWORD environment variable is not set. Please set it before running the script.');
  showEnvFormat();
  process.exit(1);
}

interface Server {
  id: string;
  name: string;
}

async function ensureDirectoryExists(dir: string) {
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function dismissOverlays(page: Page): Promise<void> {
  await page.keyboard.press('Escape').catch(() => undefined);
  await page.mouse.move(0, 0);
}

async function setUserPreference(page: Page, userId: string, key: string, value: string): Promise<void> {
  const preferenceField = key === 'dashboard-view-mode'
    ? 'dashboardViewMode'
    : key === 'overview-side-panel'
      ? 'overviewSidePanel'
      : key;
  await patchScreenshotPreferences(page, { [preferenceField]: value });
  logDetail(`Set ${preferenceField} to ${value} (user ${userId})`);
}

/**
 * Wait for an element with data-screenshot-target to appear.
 * @param page - Puppeteer page
 * @param targetId - Value of data-screenshot-target attribute (e.g. "dashboard-main")
 * @param timeoutMs - Max wait time in ms (default: SCREENSHOT_TARGET_TIMEOUT)
 * @returns true if element appeared, false if timeout
 */
async function waitForScreenshotTarget(
  page: Page,
  targetId: string,
  timeoutMs: number = SCREENSHOT_TARGET_TIMEOUT
): Promise<boolean> {
  try {
    await page.waitForSelector(`[data-screenshot-target="${targetId}"]`, {
      timeout: timeoutMs,
      state: 'visible'
    });
    return true;
  } catch {
    log(`${colors.yellow}  ⚠ data-screenshot-target="${targetId}" not found within ${timeoutMs}ms${colors.reset}`);
    return false;
  }
}

/**
 * Wait until Recharts SVGs inside a container are rendered (not loading).
 * Prefer this over delay() on chart pages — proceeds as soon as charts are ready.
 */
async function waitForChartsInContainer(
  page: Page,
  containerSelector: string,
  options?: { minCharts?: number; timeoutMs?: number }
): Promise<boolean> {
  const minCharts = options?.minCharts ?? 1;
  const timeoutMs = options?.timeoutMs ?? 15000;
  try {
    await page.waitForFunction(
      ([containerSel, minCount]: [string, number]) => {
        const container = document.querySelector(containerSel);
        if (!container) return false;
        if (container.querySelector('.animate-pulse')) return false;
        const svgs = container.querySelectorAll('.recharts-wrapper svg, svg.recharts-surface');
        let ready = 0;
        for (const svg of svgs) {
          const rect = svg.getBoundingClientRect();
          if (rect.width > 10 && rect.height > 10) ready++;
        }
        return ready >= minCount;
      },
      [containerSelector, minCharts] as [string, number],
      { timeout: timeoutMs }
    );
    return true;
  } catch {
    log(`${colors.yellow}  ⚠ Charts not rendered in ${containerSelector} within ${timeoutMs}ms${colors.reset}`);
    return false;
  }
}

async function waitForMetricsChartsReady(page: Page, timeoutMs: number = 15000): Promise<boolean> {
  await waitForScreenshotTarget(page, 'metrics-chart', timeoutMs);
  return waitForChartsInContainer(page, '[data-screenshot-target="metrics-chart"]', {
    minCharts: 1,
    timeoutMs,
  });
}

async function waitForOverviewSideChartsReady(page: Page, timeoutMs: number = 15000): Promise<boolean> {
  return waitForChartsInContainer(page, '[data-screenshot-target="overview-side-panel"]', {
    minCharts: 1,
    timeoutMs,
  });
}

async function waitForOverviewPanelState(
  page: Page,
  expectedState: 'status' | 'chart',
  timeoutMs: number = 10000
): Promise<boolean> {
  try {
    await page.waitForFunction(
      (state: string) => {
        const toggle = document.querySelector('[data-screenshot-target="overview-side-panel-toggle"]');
        return toggle?.getAttribute('data-overview-panel-state') === state;
      },
      expectedState,
      { timeout: timeoutMs }
    );
    return true;
  } catch {
    log(`${colors.yellow}  ⚠ Overview side panel did not switch to "${expectedState}" within ${timeoutMs}ms${colors.reset}`);
    return false;
  }
}

// Helper function to wait for server detail page content to load
async function waitForServerDetailContent(page: Page, maxWaitMs: number = 15000): Promise<boolean> {
  const startTime = Date.now();
  let lastCardCount = 0;
  
  while (Date.now() - startTime < maxWaitMs) {
    // Check if content has loaded by looking for cards or the data-screenshot-target
    const contentInfo = await page.evaluate(() => {
      // Check for any Card elements
      const cards = document.querySelectorAll('[class*="Card"]');
      const cardCount = cards.length;
      
      // Check for data-screenshot-target elements
      const targets = document.querySelectorAll('[data-screenshot-target]');
      
      // Check for server detail summary
      const summary = document.querySelector('[data-screenshot-target="server-detail-summary"]');
      
      // Check for backup history table
      const backupHistory = document.querySelector('[data-screenshot-target="backup-history-table"]');
      
      // Check if there's actual content (not just empty cards)
      const hasTable = document.querySelector('table') !== null;
      
      return {
        cardCount,
        hasTargets: targets.length > 0,
        hasSummary: !!summary,
        hasBackupHistory: !!backupHistory,
        hasTable
      };
    });
    
    // If we have cards and they're stable (not changing), content is loaded
    if (contentInfo.cardCount > 0 && contentInfo.cardCount === lastCardCount) {
      // Wait a bit more for any animations or final rendering
      await delay(1000);
      return true;
    }
    
    // If we have the backup history table or summary, content is loaded
    if (contentInfo.hasBackupHistory || contentInfo.hasSummary || contentInfo.hasTable) {
      await delay(1000);
      return true;
    }
    
    lastCardCount = contentInfo.cardCount;
    await delay(300);
  }
  
  // Final check - even if timeout, see if we have any content
  const finalCheck = await page.evaluate(() => {
    const cards = document.querySelectorAll('[class*="Card"]');
    return cards.length > 0;
  });
  
  return finalCheck;
}

async function checkHealth(): Promise<boolean> {
  log('Checking if application is running...');
  try {
    const response = await fetch(`${BASE_URL}/api/health`);
    if (!response.ok) {
      logError(`Health check failed: ${response.status} ${response.statusText}`);
      return false;
    }
    const data = await response.json();
    log(`Application is running. Status: ${data.status}`);
    return data.status === 'healthy' || data.status === 'degraded';
  } catch (error) {
    logError('Health check failed: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

function installPlaywrightBrowsers(): void {
  const command = 'pnpm exec playwright install';
  log('Installing Playwright browsers...');
  log(`Executing: ${command}`);
  try {
    execSync(command, {
      stdio: 'inherit',
      cwd: process.cwd(),
      env: { ...process.env },
    });
    log('Playwright browsers installed successfully');
    log('-------------------------------------------------------');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logError(`Failed to install Playwright browsers: ${errorMessage}`);
    throw error;
  }
}

async function generateTestData() {
  log('Generating test data...');
  try {
    const command = 'pnpm generate-test-data --servers=12 --quiet';
    log(`Executing: ${command}`);
    log(`Working directory: ${process.cwd()}`);
    
    execSync(command, { 
      stdio: 'inherit',
      cwd: process.cwd(),
      env: { ...process.env }
    });
    
    // Verify that data was actually generated
    try {
      const dbModule = await import('../src/lib/db');
      await dbModule.ensureDatabaseInitialized();
      const db = dbModule.db;
      
      const serverCount = db.prepare('SELECT COUNT(*) as count FROM servers').get() as { count: number };
      const backupCount = db.prepare('SELECT COUNT(*) as count FROM backups').get() as { count: number };
      
      log(`Verification: ${serverCount.count} server(s) and ${backupCount.count} backup(s) found in database`);
      
      if (serverCount.count === 0 || backupCount.count === 0) {
        logError(`Warning: Test data generation completed but database appears empty (servers: ${serverCount.count}, backups: ${backupCount.count})`);
      } else {
        const groups = db.prepare(`
          SELECT g.name AS name, COUNT(s.id) AS servers
          FROM server_groups g
          LEFT JOIN servers s ON s.group_id = g.id
          GROUP BY g.id
          ORDER BY g.name COLLATE NOCASE
        `).all() as Array<{ name: string; servers: number }>;
        const ungrouped = db.prepare('SELECT COUNT(*) AS count FROM servers WHERE group_id IS NULL').get() as { count: number };
        if (groups.length === 0) {
          logError('Test data did not create any server groups');
        } else {
          log(`Server groups: ${groups.map((group) => `${group.name} ${group.servers}`).join(', ')}; ungrouped ${ungrouped.count}`);
        }
        log('Test data generated successfully');
      }
    } catch (verifyError) {
      logError(`Warning: Could not verify test data generation: ${verifyError instanceof Error ? verifyError.message : String(verifyError)}`);
      log('Test data generation command completed (verification failed)');
    }
    
    log('-------------------------------------------------------');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorDetails = error instanceof Error && 'code' in error ? ` (code: ${error.code})` : '';
    logError(`Failed to generate test data: ${errorMessage}${errorDetails}`);
    
    // Log additional details if available
    if (error instanceof Error && 'stderr' in error) {
      logError(`stderr: ${String((error as any).stderr)}`);
    }
    if (error instanceof Error && 'stdout' in error) {
      log(`stdout: ${String((error as any).stdout)}`);
    }
    
    throw error;
  }
}

async function setDarkTheme(page: Page, userId: string) {
  log(`Setting dark theme for user ${userId}...`);
  await page.evaluate((uid) => {
    // FOUC cache still read by the root layout inline script
    localStorage.setItem(`theme:user-${uid}`, 'dark');
    localStorage.setItem('theme', 'dark');
    document.documentElement.classList.add('dark');
  }, userId);
  await patchScreenshotPreferences(page, { theme: 'dark' });
}

interface SessionUser {
  id: string;
  username: string;
  isAdmin: boolean;
}

async function login(page: Page, username: string, password: string): Promise<SessionUser> {
  logDetail(`Logging in as ${username}...`);
  // API login on the app origin — avoids UI form + waitForNavigation, which is unreliable with
  // Next.js (async fetch then window.location.href). See Next.js #52265.
  // The next capture group navigates to its own page; don't also open the dashboard here.
  await gotoWithRetry(page, makeUrl('/login'), { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });

  const loginResult = await page.evaluate(async ({ user, pass }: { user: string; pass: string }) => {
    const csrfRes = await fetch('/api/csrf', { credentials: 'include' });
    if (!csrfRes.ok) {
      return { ok: false as const, errorCode: 'CSRF_FAILED' };
    }
    const csrfBody = (await csrfRes.json()) as { token?: string; csrfToken?: string };
    const csrfToken = csrfBody.token ?? csrfBody.csrfToken ?? '';
    if (!csrfToken) {
      return { ok: false as const, errorCode: 'CSRF_MISSING' };
    }

    const loginRes = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
      credentials: 'include',
      body: JSON.stringify({ username: user, password: pass }),
    });
    const loginBody = (await loginRes.json()) as {
      errorCode?: string;
      error?: string;
      user?: { id?: string; username?: string; isAdmin?: boolean };
    };
    const signedIn = loginBody.user;
    if (!loginRes.ok || !signedIn?.id || signedIn.username !== user || typeof signedIn.isAdmin !== 'boolean') {
      return { ok: false as const, errorCode: loginBody.errorCode ?? loginBody.error ?? 'LOGIN_FAILED' };
    }
    return {
      ok: true as const,
      user: { id: signedIn.id, username: signedIn.username, isAdmin: signedIn.isAdmin },
    };
  }, { user: username, pass: password });

  if (!loginResult.ok) {
    throw new Error(`Failed to login as ${username}: ${loginResult.errorCode}`);
  }

  const sessionUser = loginResult.user;
  const confirmed = await page.evaluate(async () => {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = (await res.json()) as {
      authenticated?: boolean;
      user?: { id?: string; username?: string; isAdmin?: boolean };
    };
    return data;
  });
  if (
    confirmed.authenticated !== true
    || confirmed.user?.id !== sessionUser.id
    || confirmed.user.username !== username
    || confirmed.user.isAdmin !== sessionUser.isAdmin
  ) {
    throw new Error(`Failed to login as ${username}: session identity did not match`);
  }

  await setDarkTheme(page, sessionUser.id);
  logDetail(`Successfully logged in as ${username}`);
  return sessionUser;
}

async function getCSRFToken(page: Page): Promise<string> {
  const response = await page.evaluate(async () => {
    const res = await fetch('/api/csrf');
    return res.json();
  });
  return response.token || response.csrfToken || '';
}

async function logout(page: Page): Promise<void> {
  logDetail('Logging out...');
  const csrfToken = await getCSRFToken(page);
  const loggedOut = await page.evaluate(async (token: string) => {
    const res = await fetch('/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': token
      },
      credentials: 'include'
    });
    return res.ok;
  }, csrfToken);
  if (!loggedOut) {
    throw new Error('Logout failed');
  }
  const stillAuthenticated = await page.evaluate(async () => {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    const data = (await res.json()) as { authenticated?: boolean };
    return data.authenticated === true;
  });
  if (stillAuthenticated) {
    throw new Error('Logout failed: session is still authenticated');
  }
  logDetail('Logged out');
}

async function getServers(page: Page): Promise<Server[]> {
  log('Fetching servers list...');
  const response = await page.evaluate(async () => {
    const res = await fetch('/api/servers');
    return res.json();
  });
  return response as Server[];
}

async function deleteServerDirect(serverId: string): Promise<{ success: boolean; backupCount: number; error?: string }> {
  log(`  Deleting server ${serverId}...`);
  
  try {
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    const dbUtilsModule = await import('../src/lib/db-utils');
    
    // Verify server exists before deletion
    const serverInfo = dbUtilsModule.getServerInfoById(serverId);
    if (!serverInfo) {
      log(`  Server ${serverId} not found in database, skipping deletion`);
      return { success: false, backupCount: 0, error: 'Server not found' };
    }
    
    // Use dbUtils.deleteServer which handles the transaction and cleanup
    // This will throw an error if server is not found, but we already checked above
    const result = dbUtilsModule.dbUtils.deleteServer(serverId);
    
    if (result.serverChanges === 0) {
      return { success: false, backupCount: result.backupChanges, error: 'No server was deleted' };
    }
    
    log(`  Successfully deleted server ${serverId} and ${result.backupChanges} backup(s)`);
    return { success: true, backupCount: result.backupChanges };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    // If error is "Server not found", treat it as success (already deleted)
    if (errorMsg.includes('not found')) {
      log(`  Server ${serverId} not found (may already be deleted)`);
      return { success: false, backupCount: 0, error: 'Server not found' };
    }
    logError(`Failed to delete server ${serverId}: ${errorMsg}`);
    return { success: false, backupCount: 0, error: errorMsg };
  }
}

async function updateServerUrl(serverId: string, serverUrl: string) {
  log(`Updating server ${serverId} URL to: ${serverUrl}`);
  
  try {
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    
    const dbUtilsModule = await import('../src/lib/db-utils');
    
    // Get existing server info to preserve alias and note
    const existingServer = dbUtilsModule.getServerInfoById(serverId);
    if (!existingServer) {
      // Server doesn't exist - this can happen if it was deleted
      // Return early instead of throwing to allow the script to continue
      log(`  Warning: Server ${serverId} not found in database, skipping URL update`);
      return;
    }
    
    // Update only the URL, preserving existing alias and note
    const result = dbUtilsModule.dbUtils.updateServer(serverId, { 
      server_url: serverUrl,
      alias: existingServer.alias,
      note: existingServer.note
    });
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to update server URL');
    }
    
    log(`Successfully updated server ${serverId} URL`);
  } catch (error) {
    throw new Error(`Failed to update server ${serverId} URL: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function updateServerPassword(serverId: string, password: string) {
  log(`Updating server ${serverId} password...`);
  
  try {
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    
    const secretsModule = await import('../src/lib/secrets');
    
    const success = secretsModule.setServerPassword(serverId, password);
    
    if (!success) {
      throw new Error('Failed to update server password');
    }
    
    log(`Successfully updated server ${serverId} password`);
  } catch (error) {
    throw new Error(`Failed to update server ${serverId} password: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function takeScreenshot(
  page: Page,
  filename: string,
  screenshotDir: string,
  options?: {
  waitTime?: number;
  isSettingsPage?: boolean;
  isSettingsSidebar?: boolean;
  cropBottom?: number;
  clip?: { x: number; y: number; width: number; height: number };
  /** Wait for this data-screenshot-target before capturing (robust wait with timeout). */
  screenshotTarget?: string;
  }
): Promise<boolean> {
  const waitTime = options?.waitTime ?? 0;
  const isSettingsPage = options?.isSettingsPage ?? false;
  const isSettingsSidebar = options?.isSettingsSidebar ?? false;
  const cropBottom = options?.cropBottom ?? 0;
  const clip = options?.clip;
  const screenshotTarget = options?.screenshotTarget;

  logDetail(`Taking screenshot: ${filename}`);
  if (currentCaptureLocale) {
    await waitForUiLocale(page, currentCaptureLocale);
  }
  if (screenshotTarget) {
    const found = await waitForScreenshotTarget(page, screenshotTarget);
    if (!found) {
      logError(`Refusing to save ${filename}: data-screenshot-target="${screenshotTarget}" was not ready`);
      return false;
    }
  }
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
  if (waitTime > 0) {
    await delay(waitTime);
  }

  // Resolve to absolute path so the file is always written under project root (avoids cwd issues)
  const filepath = resolve(process.cwd(), screenshotDir, filename);

  try {
  if (clip) {
    // Use clip for precise cropping
    await page.screenshot({ 
      path: filepath, 
      type: 'png',
      animations: 'disabled',
      clip
    });
  } else if (isSettingsSidebar) {
    // For settings sidebar, capture only the sidebar and crop at the end of content
    const bounds = await page.evaluate(() => {
      // Find the sidebar with data attribute
      const sidebar = document.querySelector('[data-screenshot-target="settings-left-panel"]') as HTMLElement;
      if (sidebar) {
        const rect = sidebar.getBoundingClientRect();
        
        // Find the content area (the div with navigation items, excluding the header)
        const contentArea = sidebar.querySelector('div.space-y-4, div[class*="space-y"]');
        if (contentArea) {
          const contentRect = contentArea.getBoundingClientRect();
          
          // Find the last visible navigation button or group
          const buttons = Array.from(sidebar.querySelectorAll('button')) as HTMLElement[];
          const groups = Array.from(sidebar.querySelectorAll('div > div')) as HTMLElement[];
          
          let lastBottom = contentRect.top;
          
          // Check buttons
          for (const btn of buttons) {
            const btnRect = btn.getBoundingClientRect();
            if (btnRect.bottom > lastBottom && btnRect.top >= rect.top) {
              lastBottom = btnRect.bottom;
            }
          }
          
          // Check groups (like the notice for non-admin users)
          for (const group of groups) {
            const groupRect = group.getBoundingClientRect();
            // Only consider groups that are actually visible and have content
            if (groupRect.height > 0 && groupRect.bottom > lastBottom && groupRect.top >= rect.top) {
              lastBottom = groupRect.bottom;
            }
          }
          
          // Add a small padding at the bottom (16px)
          const padding = 16;
          const contentHeight = Math.min(lastBottom + padding - rect.top, rect.height);
          
          return {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: Math.round(contentHeight)
          };
        }
        
        // Fallback: use full sidebar height
        return {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height
        };
      }
      return null;
    });
    
    if (bounds) {
      await page.screenshot({ 
        path: filepath, 
        type: 'png',
      animations: 'disabled',
        clip: {
          x: Math.round(bounds.x),
          y: Math.round(bounds.y),
          width: Math.round(bounds.width),
          height: bounds.height
        }
      });
    } else {
      // Fallback to full page
      await page.screenshot({ 
        path: filepath, 
        fullPage: true,
        type: 'png',
        animations: 'disabled'
      });
    }
  } else if (isSettingsPage) {
    // For settings pages, capture only the right content area with a margin
    const bounds = await page.evaluate(() => {
      // First, try to find the element with the data attribute
      const contentCard = document.querySelector('[data-screenshot-target="settings-content-card"]');
      if (contentCard) {
        const rect = contentCard.getBoundingClientRect();
        return {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height
        };
      }
      // Fallback: Find the settings content area (right side, excluding left panel, header, footer)
      const contentArea = document.querySelector('[role="main"] main, main > div, .settings-content');
      if (contentArea) {
        const rect = contentArea.getBoundingClientRect();
        return {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height
        };
      }
      // Fallback: try to find the card/content container
      const card = document.querySelector('[class*="Card"], [class*="card"]');
      if (card) {
        const rect = card.getBoundingClientRect();
        return {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height
        };
      }
      return null;
    });
    
    if (bounds) {
      const margin = 10;
      const viewportSize = page.viewportSize();
      const pageWidth = viewportSize?.width || VIEWPORT_WIDTH;
      const pageHeight = viewportSize?.height || VIEWPORT_HEIGHT;
      
      // Calculate clip with margin, ensuring we don't go outside page bounds
      const clipX = Math.max(0, Math.round(bounds.x - margin));
      const clipY = Math.max(0, Math.round(bounds.y - margin));
      const clipWidth = Math.min(
        Math.round(bounds.width + (margin * 2)),
        pageWidth - clipX
      );
      const clipHeight = Math.min(
        Math.round(bounds.height + (margin * 2)),
        pageHeight - clipY
      );
      
      await page.screenshot({ 
        path: filepath, 
        type: 'png',
      animations: 'disabled',
        clip: {
          x: clipX,
          y: clipY,
          width: clipWidth,
          height: clipHeight
        }
      });
    } else {
      // Fallback to full page
      await page.screenshot({ 
        path: filepath, 
        fullPage: true,
        type: 'png',
        animations: 'disabled'
      });
    }
  } else {
    // For non-settings pages, capture full page but crop bottom
    const fullPageBounds = await page.evaluate(() => {
      return {
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight
      };
    });
    
    if (cropBottom > 0 && fullPageBounds.height > cropBottom) {
      await page.screenshot({ 
        path: filepath, 
        type: 'png',
      animations: 'disabled',
        clip: {
          x: 0,
          y: 0,
          width: fullPageBounds.width,
          height: fullPageBounds.height - cropBottom
        }
      });
    } else {
      await page.screenshot({ 
        path: filepath, 
        fullPage: true,
        type: 'png',
        animations: 'disabled'
      });
    }
  }

  logDetail(`Screenshot saved: ${filepath}`);
  return true;
  } catch (err) {
    recordDuration(filename, Date.now() - lastOperationTimestamp);
    throw err;
  }
}

async function waitForDashboardLoad(page: Page) {
  const found = await waitForScreenshotTarget(page, 'dashboard-main', 10000);
  if (!found) {
    log(`${colors.yellow}Dashboard data-screenshot-target not found, continuing anyway...${colors.reset}`);
    return;
  }
  // Wait for the active view shell to layout — not a fixed delay (chart pages use waitForChartsInContainer).
  try {
    await page.waitForFunction(() => {
      const overview = document.querySelector('[data-screenshot-target="dashboard-overview"]');
      const table = document.querySelector('[data-screenshot-target="dashboard-table-view"]');
      for (const el of [overview, table]) {
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) return true;
        }
      }
      return false;
    }, undefined, { timeout: 10000 });
  } catch {
    log(`${colors.yellow}Dashboard view shell not ready within timeout, continuing anyway...${colors.reset}`);
  }
}

async function switchToTableView(page: Page) {
  log('-------------------------------------------------------');
  log('Switching to table view...');
  try {
    const currentViewMode = await page.evaluate(async () => {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' });
        const data = await response.json() as {
          preferences?: { dashboardViewMode?: string } | null;
        };
        return data.preferences?.dashboardViewMode ?? null;
      } catch {
        return null;
      }
    });
    
    log(`Current view mode: ${currentViewMode || 'null (default: overview)'}`);
    
    // If not already in table view, save the preference and reload
    if (currentViewMode !== 'table') {
      log('Setting view mode to table via user preferences...');
      await patchScreenshotPreferences(page, { dashboardViewMode: 'table' });
      
      // Reload the page to apply the new view mode
      log('Reloading page to apply table view...');
      await page.reload({ waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
      await waitForDashboardLoad(page);
      
      const newViewMode = await page.evaluate(async () => {
        try {
          const response = await fetch('/api/auth/me', { credentials: 'include' });
          const data = await response.json() as {
            preferences?: { dashboardViewMode?: string } | null;
          };
          return data.preferences?.dashboardViewMode ?? null;
        } catch {
          return null;
        }
      });
      
      log(`View mode after reload: ${newViewMode}`);
      
      if (newViewMode !== 'table') {
        logError(`Failed to switch to table view. Current mode: ${newViewMode}`);
      } else {
        log('Successfully switched to table view');
      }
    } else {
      log('Already in table view, no action needed');
    }
  } catch (error) {
    logError('Error switching to table view: ' + (error instanceof Error ? error.message : String(error)));
  }
}


async function configureNtfyTopic(newTopic: string): Promise<void> {
  log(`Configuring NTFY topic to: ${newTopic}`);
  try {
    const dbUtilsModule = await import('../src/lib/db-utils');
    const defaultConfigModule = await import('../src/lib/default-config');
    
    const ntfyConfig = {
      ...defaultConfigModule.defaultNtfyConfig,
      topic: newTopic
    };
    
    dbUtilsModule.setNtfyConfig(ntfyConfig);
    log(`NTFY topic configured to "${newTopic}"`);
  } catch (error) {
    logError('Error configuring NTFY topic: ' + (error instanceof Error ? error.message : String(error)));
    throw error;
  }
}

async function configureSMTPConfig(): Promise<void> {
  log('Configuring SMTP config...');
  try {
    const dbUtilsModule = await import('../src/lib/db-utils');
    const smtpConfig = {
      host: 'localhost',
      port: 25,
      connectionType: 'plain' as const,
      username: '',
      password: '',
      mailto: 'user@somedomain.com',
      fromAddress: 'duplistatus@somedomain.com',
      requireAuth: false
    };
    
    dbUtilsModule.setSMTPConfig(smtpConfig);
    log('SMTP config configured successfully');
  } catch (error) {
    logError('Error configuring SMTP config: ' + (error instanceof Error ? error.message : String(error)));
    throw error;
  }
}

async function resetUsers(): Promise<void> {
  log('Resetting users table...');
  try {
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    const db = dbModule.db;
    const bcryptModule = await import('bcrypt');
    const bcrypt = bcryptModule.default || bcryptModule;
    const { randomUUID } = await import('crypto');
    
    // Delete all users
    const deleteResult = db.prepare('DELETE FROM users').run();
    log(`Deleted ${deleteResult.changes} users`);
    
    // Create admin user
    const adminId = randomUUID();
    const adminPasswordHash = bcrypt.hashSync(ADMIN_PASSWORD!, 12);
    db.prepare(`
      INSERT INTO users (id, username, password_hash, is_admin, must_change_password)
      VALUES (?, ?, ?, ?, ?)
    `).run(adminId, ADMIN_USERNAME, adminPasswordHash, 1, 0);
    log(`Created admin user: ${ADMIN_USERNAME}`);
    
    // Create regular user
    const userId = randomUUID();
    const userPasswordHash = bcrypt.hashSync(USER_PASSWORD!, 12);
    db.prepare(`
      INSERT INTO users (id, username, password_hash, is_admin, must_change_password)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, USER_USERNAME, userPasswordHash, 0, 0);
    log(`Created user: ${USER_USERNAME}`);
    
    // Delete all sessions to force re-login
    db.prepare('DELETE FROM sessions').run();
    log('Cleared all sessions');
  } catch (error) {
    logError('Error resetting users: ' + (error instanceof Error ? error.message : String(error)));
    throw error;
  }
}

async function clearAuditLog(): Promise<void> {
  log('Clearing audit log...');
  try {
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    const db = dbModule.db;
    
    const result = db.prepare('DELETE FROM audit_log').run();
    log(`Deleted ${result.changes} audit log entries`);
  } catch (error) {
    logError('Error clearing audit log: ' + (error instanceof Error ? error.message : String(error)));
    throw error;
  }
}

async function deleteServerDeletionAuditLogs(): Promise<number> {
  log('Deleting server_deletion audit log entries...');
  try {
    // Use direct database access in Node.js context
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    const db = dbModule.db;
    
    const result = db.prepare('DELETE FROM audit_log WHERE action = ?').run('server_deleted');
    log(`Deleted ${result.changes} server_deletion audit log entries`);
    return result.changes;
  } catch (error) {
    logError('Error deleting server_deletion audit logs: ' + (error instanceof Error ? error.message : String(error)));
    return 0;
  }
}

async function findServersWithBackups(): Promise<string[]> {
  try {
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    const db = dbModule.db;
    
    // Find all servers that have at least one backup
    const serversWithBackups = db.prepare(`
      SELECT DISTINCT server_id
      FROM backups
      ORDER BY server_id
    `).all() as { server_id: string }[];
    
    return serversWithBackups.map(row => row.server_id);
  } catch (error) {
    logError(`Error finding servers with backups: ${error instanceof Error ? error.message : String(error)}`);
    return [];
  }
}

// Function to find servers that have overdue backups
async function classifyServerDuplicatiVersion(
  serverId: string
): Promise<'current' | 'outdated' | 'unavailable'> {
  const dbModule = await import('../src/lib/db');
  const dbUtilsModule = await import('../src/lib/db-utils');
  const { compareServerVersionToCache } = await import('../src/lib/duplicati-version');
  await dbModule.ensureDatabaseInitialized();
  const latestBackup = dbModule.dbOps.getLatestBackup.get(serverId) as
    | { backend_version?: string | null }
    | undefined;
  return compareServerVersionToCache(
    latestBackup?.backend_version ?? null,
    dbUtilsModule.getDuplicatiVersionCache()
  ).comparison;
}

async function findOutdatedDuplicatiServerIds(serverIds: string[]): Promise<Set<string>> {
  const outdatedServerIds = new Set<string>();
  for (const serverId of serverIds) {
    const comparison = await classifyServerDuplicatiVersion(serverId);
    if (comparison === 'outdated') {
      outdatedServerIds.add(serverId);
    }
  }
  return outdatedServerIds;
}

/**
 * After the dataset is reduced to a few servers, keep at least two groups
 * and one ungrouped server so the dashboard and settings screenshots show groups.
 */
async function ensureKeptServersSpanGroups(): Promise<void> {
  const dbModule = await import('../src/lib/db');
  await dbModule.ensureDatabaseInitialized();
  const db = dbModule.db;
  const rows = db.prepare(`
    SELECT id, name, group_id
    FROM servers
    ORDER BY name COLLATE NOCASE
  `).all() as Array<{ id: string; name: string; group_id: string | null }>;
  if (rows.length === 0) {
    return;
  }

  const groupIds = new Set(rows.map((row) => row.group_id).filter((id): id is string => id !== null));
  const hasUngrouped = rows.some((row) => row.group_id === null);
  if (groupIds.size >= 2 || (groupIds.size === 1 && hasUngrouped)) {
    log(`Kept servers span ${groupIds.size} group(s)${hasUngrouped ? ' plus ungrouped' : ''}`);
    return;
  }

  const ensureGroup = (id: string, name: string): string => {
    const existing = db.prepare('SELECT id FROM server_groups WHERE name = ? COLLATE NOCASE').get(name) as { id: string } | undefined;
    if (existing) {
      return existing.id;
    }
    dbModule.dbOps.insertServerGroup.run(id, name);
    return id;
  };

  const productionId = ensureGroup('test-group-production', 'Production');
  const infrastructureId = ensureGroup('test-group-infrastructure', 'Infrastructure');
  const [first, second, third] = rows;

  db.transaction(() => {
    if (first) {
      dbModule.dbOps.setServerGroupId.run(productionId, first.id);
    }
    if (second) {
      dbModule.dbOps.setServerGroupId.run(infrastructureId, second.id);
    }
    if (third) {
      dbModule.dbOps.setServerGroupId.run(null, third.id);
    }
  })();

  const reassigned = [
    first ? `${first.name} → Production` : null,
    second ? `${second.name} → Infrastructure` : null,
    third ? `${third.name} → ungrouped` : null,
  ].filter((part): part is string => part !== null);
  log(`Reassigned kept servers so screenshots show groups: ${reassigned.join(', ')}`);
}

function selectServersToKeepForScreenshots<T extends { id: string }>(
  availableServers: T[],
  protectedServerId: string | null,
  outdatedServerIds: Set<string>,
  keepCount: number
): { serversToKeep: T[]; serversToDelete: T[] } {
  const sortedServers = [...availableServers].sort((a, b) => {
    if (a.id === protectedServerId) return -1;
    if (b.id === protectedServerId) return 1;
    return 0;
  });

  const serversToKeep = sortedServers.slice(0, keepCount);
  const keepHasOutdated = serversToKeep.some((server) => outdatedServerIds.has(server.id));
  if (!keepHasOutdated && outdatedServerIds.size > 0) {
    const oldServer = sortedServers.find((server) => outdatedServerIds.has(server.id));
    if (oldServer && !serversToKeep.some((server) => server.id === oldServer.id)) {
      let replaceIndex = serversToKeep.length - 1;
      while (replaceIndex >= 0 && serversToKeep[replaceIndex].id === protectedServerId) {
        replaceIndex -= 1;
      }
      if (replaceIndex >= 0) {
        serversToKeep[replaceIndex] = oldServer;
      } else if (serversToKeep.length < keepCount) {
        serversToKeep.push(oldServer);
      }
    }
  }

  const keepIds = new Set(serversToKeep.map((server) => server.id));
  return {
    serversToKeep,
    serversToDelete: availableServers.filter((server) => !keepIds.has(server.id)),
  };
}

async function findServersWithOverdueBackups(): Promise<string[]> {
  try {
    const dbUtilsModule = await import('../src/lib/db-utils');
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    
    // Get all servers
    const allServers = dbModule.dbOps.getAllServers.all() as Array<{ id: string; name: string }>;
    const serversWithOverdue: string[] = [];
    
    // Check each server for overdue backups
    for (const server of allServers) {
      try {
        const overdueBackups = await dbUtilsModule.getOverdueBackupsForServer(server.id);
        if (overdueBackups && overdueBackups.length > 0) {
          serversWithOverdue.push(server.id);
        }
      } catch (error) {
        // Skip servers that fail to check (might not have backup settings configured)
        continue;
      }
    }
    
    return serversWithOverdue;
  } catch (error) {
    logError(`Error finding servers with overdue backups: ${error instanceof Error ? error.message : String(error)}`);
    return [];
  }
}

async function deleteRecentBackupsToCreateOverdue(serverId: string, count: number = 1): Promise<boolean> {
  log(`Deleting ${count} recent backup(s) from server ${serverId} to create overdue backup...`);
  try {
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    const db = dbModule.db;
    
    // Get all unique backup configurations (backup_name) for this server
    const backupConfigs = db.prepare(`
      SELECT DISTINCT backup_name
      FROM backups
      WHERE server_id = ?
      ORDER BY backup_name
    `).all(serverId) as { backup_name: string }[];
    
    if (backupConfigs.length === 0) {
      logError(`No backup configurations found for server ${serverId}`);
      return false;
    }
    
    // Use the first backup configuration
    const backupName = backupConfigs[0].backup_name;
    log(`  Using backup type: ${backupName}`);
    
    // Get the most recent backups for this server/backup_name combination
    const recentBackups = db.prepare(`
      SELECT id, date
      FROM backups
      WHERE server_id = ? AND backup_name = ?
      ORDER BY date DESC
      LIMIT ?
    `).all(serverId, backupName, count) as { id: string; date: string }[];
    
    if (recentBackups.length === 0) {
      logError(`No backups found for server ${serverId} with backup name ${backupName}`);
      return false;
    }
    
    log(`  Found ${recentBackups.length} backup(s) to delete`);
    
    // Delete the backups
    const deleteTransaction = db.transaction(() => {
      let deletedCount = 0;
      for (const backup of recentBackups) {
        const result = db.prepare('DELETE FROM backups WHERE id = ?').run(backup.id);
        if (result.changes > 0) {
          deletedCount++;
        }
      }
      return deletedCount;
    });
    
    const deletedCount = deleteTransaction();
    
    if (deletedCount > 0) {
      log(`  Successfully deleted ${deletedCount} backup(s) from server ${serverId}, backup type ${backupName}`);
      return true;
    } else {
      logError(`Failed to delete backups (no rows affected)`);
      return false;
    }
  } catch (error) {
    logError(`Error deleting recent backups: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

async function keepOnlyOneBackup(serverId: string): Promise<boolean> {
  log(`Keeping only one backup for server ${serverId} (keeping from backup_name with most entries)...`);
  try {
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    const db = dbModule.db;
    
    // First, find which backup_name has the most entries
    const backupNameCounts = db.prepare(`
      SELECT backup_name, COUNT(*) as count
      FROM backups
      WHERE server_id = ?
      GROUP BY backup_name
      ORDER BY count DESC
    `).all(serverId) as { backup_name: string; count: number }[];
    
    if (backupNameCounts.length === 0) {
      log(`  No backups found for server ${serverId}`);
      return false;
    }
    
    // Get the backup_name with the most entries
    const backupNameWithMostEntries = backupNameCounts[0].backup_name;
    const entryCount = backupNameCounts[0].count;
    
    log(`  Found ${backupNameCounts.length} backup_name(s), ${backupNameWithMostEntries} has the most entries (${entryCount})`);
    
    // Get all backups for this server
    const allBackups = db.prepare(`
      SELECT id, date, backup_name
      FROM backups
      WHERE server_id = ?
      ORDER BY backup_name = ? DESC, date DESC
    `).all(serverId, backupNameWithMostEntries) as { id: string; date: string; backup_name: string }[];
    
    if (allBackups.length === 0) {
      log(`  No backups found for server ${serverId}`);
      return false;
    }
    
    if (allBackups.length === 1) {
      log(`  Server ${serverId} already has only one backup`);
      return true;
    }
    
    // Keep the most recent backup from the backup_name with most entries
    const backupToKeep = allBackups[0];
    const backupsToDelete = allBackups.slice(1);
    
    log(`  Found ${allBackups.length} backup(s), keeping most recent from ${backupNameWithMostEntries} (date: ${backupToKeep.date}), deleting ${backupsToDelete.length} other(s)`);
    
    // Delete all backups except the one we're keeping
    const deleteTransaction = db.transaction(() => {
      let deletedCount = 0;
      for (const backup of backupsToDelete) {
        const result = db.prepare('DELETE FROM backups WHERE id = ?').run(backup.id);
        if (result.changes > 0) {
          deletedCount++;
        }
      }
      return deletedCount;
    });
    
    const deletedCount = deleteTransaction();
    
    if (deletedCount > 0) {
      log(`  Successfully deleted ${deletedCount} backup(s) from server ${serverId}, kept 1 backup from ${backupNameWithMostEntries} (${entryCount} entries originally)`);
      return true;
    } else {
      logError(`Failed to delete backups (no rows affected)`);
      return false;
    }
  } catch (error) {
    logError(`Error keeping only one backup: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

async function captureCollectButtonPopup(
  page: Page,
  _locale: Locale,
  screenshotDir: string,
  part: 'popup' | 'context'
): Promise<boolean> {
  const filename = part === 'popup'
    ? 'screen-collect-button-popup.png'
    : 'screen-collect-button-right-click-popup.png';
  const target = part === 'popup'
    ? 'collect-button-popup'
    : 'collect-button-right-click-popup';
  try {
    const collectButton = await page.$('[data-screenshot-target="collect-button"]');
    if (!collectButton) {
      logError('Could not find collect button');
      return false;
    }
    if (part === 'popup') {
      await collectButton.click();
    } else {
      await collectButton.click({ button: 'right' });
    }
    const appeared = await waitForScreenshotTarget(page, target, 5000);
    if (!appeared) {
      logError(`${filename} did not appear`);
      await page.keyboard.press('Escape');
      return false;
    }
    const bounds = await page.evaluate((targetId: string) => {
      const popup = document.querySelector(`[data-screenshot-target="${targetId}"]`);
      if (!popup) return null;
      const rect = popup.getBoundingClientRect();
      return {
        x: Math.max(0, rect.x - 10),
        y: Math.max(0, rect.y - 10),
        width: rect.width + 20,
        height: rect.height + 20,
      };
    }, target);
    if (!bounds) {
      logError(`Could not find bounds for ${filename}`);
      await page.keyboard.press('Escape');
      return false;
    }
    const success = await takeScreenshot(page, filename, screenshotDir, {
      clip: bounds,
      screenshotTarget: target,
    });
    await page.keyboard.press('Escape');
    return success;
  } catch (error) {
    logError('Error capturing collect button popup: ' + (error instanceof Error ? error.message : String(error)));
    await page.keyboard.press('Escape').catch(() => undefined);
    return false;
  }
}

const DELIVERY_FAILURE_CLEARS_KEY = 'notification_channel_alert_clears';

const SCREENSHOT_EMAIL_FAILURE =
  'SMTP authentication failed. Please verify your username and password are correct.\n\nOriginal error: Invalid login: 535-5.7.8 Username and Password not accepted. For more information, go to\n535 5.7.8  https://support.google.com/mail/?p=BadCredentials ffacd0b85a97d-48868779472sm10141312f8f.23 - gsmtp';

/** Original `notification_channel_alert_clears` value. `undefined` means it has not been saved yet. */
let savedDeliveryFailureClears: string | null | undefined;

interface ScreenshotBackupRef {
  serverId: string;
  serverName: string;
  backupName: string;
}

async function readDeliveryFailureClears(): Promise<string | null> {
  const dbModule = await import('../src/lib/db');
  await dbModule.ensureDatabaseInitialized();
  const row = dbModule.db.prepare('SELECT value FROM configurations WHERE key = ?').get(DELIVERY_FAILURE_CLEARS_KEY) as
    | { value: string }
    | undefined;
  return row ? row.value : null;
}

async function writeDeliveryFailureClears(value: string | null): Promise<void> {
  const dbModule = await import('../src/lib/db');
  await dbModule.ensureDatabaseInitialized();
  if (value === null) {
    dbModule.db.prepare('DELETE FROM configurations WHERE key = ?').run(DELIVERY_FAILURE_CLEARS_KEY);
    return;
  }
  dbModule.db.prepare('INSERT OR REPLACE INTO configurations (key, value) VALUES (?, ?)').run(DELIVERY_FAILURE_CLEARS_KEY, value);
}

async function saveDeliveryFailureClears(): Promise<void> {
  if (savedDeliveryFailureClears !== undefined) {
    return;
  }
  savedDeliveryFailureClears = await readDeliveryFailureClears();
}

async function restoreDeliveryFailureClears(): Promise<void> {
  if (savedDeliveryFailureClears === undefined) {
    return;
  }
  await writeDeliveryFailureClears(savedDeliveryFailureClears);
  savedDeliveryFailureClears = undefined;
}

/**
 * Hide delivery failures already in the audit log for the screenshot admin.
 * A row inserted after this call still appears, because its id is higher than the clear marker.
 */
async function hideOpenDeliveryFailures(): Promise<void> {
  await saveDeliveryFailureClears();
  const dbModule = await import('../src/lib/db');
  await dbModule.ensureDatabaseInitialized();
  const db = dbModule.db;
  const admin = db.prepare('SELECT id FROM users WHERE username = ?').get(ADMIN_USERNAME) as { id: string } | undefined;
  if (!admin) {
    logError('Could not hide delivery failures: admin user not found');
    return;
  }
  const maxRow = db.prepare('SELECT COALESCE(MAX(id), 0) AS maxId FROM audit_log').get() as { maxId: number };
  const raw = await readDeliveryFailureClears();
  let parsed: Record<string, unknown> = {};
  if (raw) {
    try {
      const value: unknown = JSON.parse(raw);
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        parsed = value as Record<string, unknown>;
      }
    } catch {
      parsed = {};
    }
  }
  const existing = parsed[admin.id];
  const userClears: Record<string, number> =
    existing && typeof existing === 'object' && !Array.isArray(existing) ? { ...(existing as Record<string, number>) } : {};
  userClears.email = maxRow.maxId;
  userClears.ntfy = maxRow.maxId;
  parsed[admin.id] = userClears;
  await writeDeliveryFailureClears(JSON.stringify(parsed));
}

async function insertScreenshotEmailFailure(): Promise<number | null> {
  const dbModule = await import('../src/lib/db');
  await dbModule.ensureDatabaseInitialized();
  const db = dbModule.db;
  const backup = db.prepare(`
    SELECT b.server_id AS serverId, s.name AS serverName, b.backup_name AS backupName
    FROM backups b
    INNER JOIN servers s ON s.id = b.server_id
    WHERE b.backup_name IS NOT NULL AND TRIM(b.backup_name) != ''
    ORDER BY RANDOM()
    LIMIT 1
  `).get() as ScreenshotBackupRef | undefined;
  if (!backup) {
    logError('No backup found to seed a delivery failure');
    return null;
  }
  const details = {
    type: 'overdue',
    channel: 'Email',
    serverId: backup.serverId,
    serverName: backup.serverName,
    backupName: backup.backupName,
    error: SCREENSHOT_EMAIL_FAILURE,
    host: 'smtp.gmail.com',
    port: 465,
    connectionType: 'ssl',
    secure: true,
    requireTLS: false,
    ignoreTLS: false,
    requireAuth: true,
    screenshotSeed: true,
  };
  const result = db.prepare(`
    INSERT INTO audit_log (
      user_id, username, action, category, target_type, target_id,
      details, ip_address, user_agent, status, error_message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    null,
    'system',
    'email_failed',
    'system',
    null,
    null,
    JSON.stringify(details),
    null,
    null,
    'error',
    SCREENSHOT_EMAIL_FAILURE
  );
  log(`Seeded email delivery failure for ${backup.serverName} / ${backup.backupName} (audit id ${Number(result.lastInsertRowid)})`);
  return Number(result.lastInsertRowid);
}

async function deleteScreenshotEmailFailure(id: number): Promise<void> {
  const dbModule = await import('../src/lib/db');
  await dbModule.ensureDatabaseInitialized();
  dbModule.db.prepare('DELETE FROM audit_log WHERE id = ? AND action = ?').run(id, 'email_failed');
  log(`Deleted seeded email delivery failure ${id}`);
}

async function captureDeliveryFailuresPopup(page: Page, screenshotDir: string): Promise<boolean> {
  let seedId: number | null = null;
  try {
    await hideOpenDeliveryFailures();
    seedId = await insertScreenshotEmailFailure();
    if (seedId === null) {
      return false;
    }

    log('🌐 Navigating to blank page (/blank) for delivery failures...');
    await gotoWithRetry(page, makeUrl('/blank'), { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
    await page.waitForSelector('[data-screenshot-target="delivery-failures-button"]', { timeout: 15000, state: 'visible' });
    await page.click('[data-screenshot-target="delivery-failures-button"]');
    await delay(800);

    try {
      await page.waitForSelector('[data-screenshot-target="delivery-failures-popup"]', { timeout: 3000 });
    } catch {
      await page.waitForSelector('[role="dialog"], [data-radix-popper-content-wrapper], [data-radix-popover-content]', { timeout: 2000 });
    }

    const popupBounds = await page.evaluate(() => {
      const popover = document.querySelector('[data-screenshot-target="delivery-failures-popup"]');
      const target = popover ?? document.querySelector('[data-radix-popover-content], [role="dialog"], [data-radix-popper-content-wrapper]');
      if (!target) {
        return null;
      }
      const rect = target.getBoundingClientRect();
      return {
        x: Math.max(0, rect.x - 10),
        y: Math.max(0, rect.y - 10),
        width: rect.width + 20,
        height: rect.height + 20,
      };
    });

    if (!popupBounds) {
      logError('Could not find delivery failures popup bounds');
      return false;
    }

    const captured = await takeScreenshot(page, 'screen-delivery-failures.png', screenshotDir, {
      clip: popupBounds,
    });
    if (captured) {
      log('Captured delivery failures popup');
    }
    await page.keyboard.press('Escape');
    await delay(300);
    return captured;
  } catch (error) {
    logError('Error capturing delivery failures popup: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  } finally {
    if (seedId !== null) {
      await deleteScreenshotEmailFailure(seedId);
    }
    await hideOpenDeliveryFailures();
    try {
      await page.reload({ waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
    } catch (error) {
      logError('Error reloading after delivery failures capture: ' + (error instanceof Error ? error.message : String(error)));
    }
  }
}

const OVERDUE_HOVER_MAX_ATTEMPTS = 3;
const OVERDUE_HOVER_RETRY_DELAY_MS = 1500;
const OVERDUE_HOVER_WAIT_SELECTOR_MS = 5000;

async function captureOverdueBackupHoverCard(page: Page, screenshotDir: string): Promise<boolean> {
  let lastError = '';

  for (let attempt = 1; attempt <= OVERDUE_HOVER_MAX_ATTEMPTS; attempt++) {
    try {
      if (attempt > 1) {
        logDetail(`Overdue hover card attempt ${attempt}/${OVERDUE_HOVER_MAX_ATTEMPTS}...`);
        await delay(OVERDUE_HOVER_RETRY_DELAY_MS);
      }

      // Overdue items are only shown when the overview side panel is in "status" mode
      // (OverviewStatusPanel). If it's in "chart" mode, the panel state is persisted in
      // localStorage per user, so DE (or any locale after EN) may load with "chart" and
      // overdue-backup-item won't exist in the DOM. Switch to status if needed.
      await waitForScreenshotTarget(page, 'overview-side-panel-toggle', 5000);
      const panelState = await page.evaluate(() => {
        const toggle = document.querySelector('[data-screenshot-target="overview-side-panel-toggle"]');
        return toggle?.getAttribute('data-overview-panel-state') ?? null;
      });
      if (panelState === 'chart') {
        await page.click('[data-screenshot-target="overview-side-panel-toggle"]');
        await waitForOverviewPanelState(page, 'status');
      }

      // Wait for overdue item to be present (handles late render/expansion)
      const found = await waitForScreenshotTarget(page, 'overdue-backup-item', OVERDUE_HOVER_WAIT_SELECTOR_MS);
      const hoverElement = found ? await page.$('[data-screenshot-target="overdue-backup-item"]') : null;

      if (!hoverElement) {
        lastError = 'Could not find overdue backup item to hover';
        if (attempt < OVERDUE_HOVER_MAX_ATTEMPTS) {
          logError(lastError + ` (attempt ${attempt}/${OVERDUE_HOVER_MAX_ATTEMPTS})`);
        }
        continue;
      }

      await hoverElement.hover();
      await delay(1200); // Wait for tooltip to appear (delayDuration is 1000ms)

      const tooltipBounds = await page.evaluate(() => {
        const tooltip = document.querySelector('[data-screenshot-target="overdue-backup-tooltip"]');
        if (tooltip) {
          const rect = tooltip.getBoundingClientRect();
          return {
            x: Math.max(0, rect.x - 10),
            y: Math.max(0, rect.y - 10),
            width: rect.width + 20,
            height: rect.height + 20
          };
        }
        const fallbackTooltip = document.querySelector('[role="tooltip"], [data-radix-tooltip-content]');
        if (fallbackTooltip) {
          const rect = fallbackTooltip.getBoundingClientRect();
          return {
            x: Math.max(0, rect.x - 10),
            y: Math.max(0, rect.y - 10),
            width: rect.width + 20,
            height: rect.height + 20
          };
        }
        return null;
      });

      if (!tooltipBounds) {
        lastError = 'Could not find overdue backup tooltip bounds';
        if (attempt < OVERDUE_HOVER_MAX_ATTEMPTS) {
          logError(lastError + ` (attempt ${attempt}/${OVERDUE_HOVER_MAX_ATTEMPTS})`);
        }
        continue;
      }

      const success = await takeScreenshot(page, 'screen-overdue-backup-hover-card.png', screenshotDir, {
        clip: tooltipBounds
      });
      if (success) {
        logDetail('Captured overdue backup hover card');
        await dismissOverlays(page);
        return true;
      }
      lastError = 'Screenshot failed';
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      if (attempt < OVERDUE_HOVER_MAX_ATTEMPTS) {
        logError('Error capturing overdue backup hover card: ' + lastError + ` (attempt ${attempt}/${OVERDUE_HOVER_MAX_ATTEMPTS})`);
      }
    }
  }

  logError(lastError || 'Could not find overdue backup item to hover');
  return false;
}

async function captureBackupTooltip(page: Page, _locale: Locale, screenshotDir: string, reusePage = false): Promise<boolean> {
  try {
    if (!reusePage) {
      await navigateApp(page, '/', { readyTarget: 'dashboard-overview' });
      await waitForDashboardLoad(page);
    }
    await dismissOverlays(page);

    // Find all backup items
    const backupItems = await page.$$('[data-screenshot-trigger="backup-item"]');
    log(`Found ${backupItems.length} backup item(s)`);
    
    if (backupItems.length === 0) {
      logError('No backup items found on the page');
      return false;
    }
    
    let backupItemHandle: Awaited<ReturnType<Page['$']>> = null;
    
    // Find the first backup item that is NOT overdue
    // Simplified check: just look for the AlertTriangle icon (overdue indicator)
    for (const item of backupItems) {
      const isOverdue = await item.evaluate((el) => {
        // Check if it has overdue warning icon (AlertTriangle)
        const hasOverdueIcon = el.querySelector('svg[class*="AlertTriangle"]') !== null;
        return hasOverdueIcon;
      });
      
      if (!isOverdue) {
        backupItemHandle = item;
        log('Found non-overdue backup item');
        break;
      }
    }
    
    // If all items are overdue, use the first one anyway (we'll still get a tooltip)
    if (!backupItemHandle && backupItems.length > 0) {
      backupItemHandle = backupItems[0];
      log('All backup items are overdue, using first item anyway');
    }
    
    if (backupItemHandle) {
      // Get the element's position to trigger mouse events properly
      const elementInfo = await backupItemHandle.evaluate((el: HTMLElement) => {
        const rect = el.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        };
      });
      
      // Move mouse to the element and hover
      await page.mouse.move(elementInfo.x, elementInfo.y);
      await delay(500);
      
      // Trigger mouseenter event to ensure tooltip appears
      await backupItemHandle.evaluate((el: HTMLElement) => {
        const event = new MouseEvent('mouseenter', {
          bubbles: true,
          cancelable: true,
          view: window
        });
        el.dispatchEvent(event);
      });
      
      // Wait for tooltip to appear (delayDuration is 1000ms, so wait at least 1500ms)
      await delay(1500);
      
      // Wait for tooltip to appear - check for both non-overdue and overdue tooltips
      try {
        await page.waitForSelector('[data-screenshot-target="backup-tooltip"], [data-screenshot-target="overdue-backup-tooltip"]', { timeout: 3000 });
      } catch (e) {
        // Try alternative selectors
        try {
          await page.waitForSelector('[data-radix-tooltip-content]', { timeout: 2000 });
        } catch (e2) {
          logError('Tooltip did not appear after hovering');
          // Debug: check what's on the page
          const debugInfo = await page.evaluate(() => {
            const items = document.querySelectorAll('[data-screenshot-trigger="backup-item"]');
            const tooltips = document.querySelectorAll('[data-screenshot-target="backup-tooltip"], [data-screenshot-target="overdue-backup-tooltip"]');
            return {
              backupItems: items.length,
              tooltips: tooltips.length,
              tooltipVisible: Array.from(tooltips).some((t: Element) => {
                const style = window.getComputedStyle(t);
                return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
              })
            };
          });
          log(`Debug info: ${JSON.stringify(debugInfo)}`);
          return false;
        }
      }
      await delay(500);
      
      // Capture the tooltip using data-screenshot-target (prefer non-overdue, but accept overdue too)
      const tooltipBounds = await page.evaluate(() => {
        // First try non-overdue tooltip
        let tooltip = document.querySelector('[data-screenshot-target="backup-tooltip"]');
        // If not found, try overdue tooltip
        if (!tooltip) {
          tooltip = document.querySelector('[data-screenshot-target="overdue-backup-tooltip"]');
        }
        // Fallback to any Radix tooltip
        if (!tooltip) {
          tooltip = document.querySelector('[data-radix-tooltip-content]');
        }
        
        if (tooltip) {
          const rect = tooltip.getBoundingClientRect();
          // Check if tooltip is actually visible
          const style = window.getComputedStyle(tooltip);
          if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
            return null;
          }
          return {
            x: Math.max(0, rect.x - 10),
            y: Math.max(0, rect.y - 10),
            width: rect.width + 20,
            height: rect.height + 20
          };
        }
        return null;
      });
      
      if (tooltipBounds) {
        const success = await takeScreenshot(page, 'screen-backup-tooltip.png', screenshotDir, {
          clip: tooltipBounds
        });
        log('Captured backup tooltip');
        
        // Move mouse away to close tooltip
        await page.mouse.move(0, 0);
        
        return success;
      } else {
        logError('Could not find backup tooltip bounds');
        return false;
      }
    } else {
      logError('Could not find backup item to hover');
      return false;
    }
  } catch (error) {
    logError('Error capturing backup tooltip: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

async function captureDuplicatiConfiguration(page: Page, locale: Locale, screenshotDir: string, skipNavigation?: boolean): Promise<boolean> {
  try {
    if (!skipNavigation) {
      logDetail('Navigating to blank page (/blank)...');
      await gotoWithRetry(page, makeUrl('/blank'), { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
    }
    await page.waitForSelector('[data-screenshot-target="duplicati-configuration-trigger"]', { timeout: 15000, state: 'visible' });

    // Find and click the Duplicati button using locale-stable data attribute
    const button = await page.$('[data-screenshot-target="duplicati-configuration-trigger"]');
    
    if (button) {
      await button.click();

      // Wait for dropdown to appear
      try {
        await page.waitForSelector('[data-screenshot-target="duplicati-configuration"]', { timeout: 5000, state: 'visible' });
        await page.waitForFunction(() => {
          const dropdown = document.querySelector('[data-screenshot-target="duplicati-configuration"]');
          if (!dropdown) return false;
          if (dropdown.querySelector('.animate-spin')) return false;
          const count = dropdown.querySelectorAll('button').length;
          const previous = dropdown.getAttribute('data-screenshot-count');
          dropdown.setAttribute('data-screenshot-count', String(count));
          return previous === String(count);
        }, undefined, { timeout: 15000 });
      } catch (e) {
        logError('Duplicati dropdown did not appear');
        await page.keyboard.press('Escape');
        return false;
      }
      
      // Capture the dropdown using data-screenshot-target
      const dropdownBounds = await page.evaluate(() => {
        const dropdown = document.querySelector('[data-screenshot-target="duplicati-configuration"]');
        if (dropdown) {
          const rect = dropdown.getBoundingClientRect();
          return {
            x: Math.max(0, rect.x - 10),
            y: Math.max(0, rect.y - 10),
            width: rect.width + 20,
            height: rect.height + 20
          };
        }
        return null;
      });
      
      if (dropdownBounds) {
        const success = await takeScreenshot(page, 'screen-duplicati-configuration.png', screenshotDir, {
          clip: dropdownBounds
        });
        log('Captured Duplicati configuration dropdown');
        
        // Close dropdown
        await page.keyboard.press('Escape');
        await delay(500);
        return success;
      } else {
        logError('Could not find Duplicati dropdown bounds');
        // Close dropdown anyway
        await page.keyboard.press('Escape');
        await delay(500);
        return false;
      }
    } else {
      logError('Could not find Duplicati button');
      return false;
    }
  } catch (error) {
    logError('Error capturing Duplicati configuration: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

async function captureUserMenu(page: Page, locale: Locale, screenshotDir: string, userType: 'admin' | 'user', skipNavigation?: boolean): Promise<boolean> {
  try {
    if (!skipNavigation) {
      logDetail('Navigating to blank page (/blank)...');
      await gotoWithRetry(page, makeUrl('/blank'), { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
    } else {
      await dismissOverlays(page);
    }

    // The trigger is rendered only after the header resolves the signed-in user.
    const buttonSelector = '[data-screenshot-target="user-menu-trigger"]';
    try {
      await page.waitForSelector(buttonSelector, { timeout: 15000, state: 'visible' });
    } catch {
      logError('Could not find user menu button (wait for selector timed out)');
      return false;
    }
    
    const button = await page.$(buttonSelector);
    if (!button) {
      logError('Could not select user menu button element');
      return false;
    }
    
    await button.click();

    // Wait for the dropdown menu to appear using data-screenshot-target
    try {
      await page.waitForSelector('[data-screenshot-target="user-menu"]', { timeout: 5000, state: 'visible' });
    } catch (e) {
      logError('User menu dropdown did not appear');
      // Debug: Check if element exists but not visible
      const exists = await page.$('[data-screenshot-target="user-menu"]');
      if (exists) {
        logError('Menu element exists but is not visible');
      } else {
        logError('Menu element does not exist in DOM');
      }
      return false;
    }
    
    // Capture both the button and dropdown menu with external margins
    const combinedBounds = await page.evaluate(() => {
      // Find the button (stable selector; only present when user is loaded)
      const buttonElement = document.querySelector('[data-screenshot-target="user-menu-trigger"]');
      
      // Find the dropdown menu
      const menuContent = document.querySelector('[data-screenshot-target="user-menu"]');
      
      if (buttonElement && menuContent) {
        const buttonRect = buttonElement.getBoundingClientRect();
        const menuRect = menuContent.getBoundingClientRect();
        
        // Calculate combined bounds with margin
        const margin = 5;
        const x = Math.min(buttonRect.x, menuRect.x);
        const y = Math.min(buttonRect.y, menuRect.y);
        const maxX = Math.max(buttonRect.x + buttonRect.width, menuRect.x + menuRect.width);
        const maxY = Math.max(buttonRect.y + buttonRect.height, menuRect.y + menuRect.height);
        
        return {
          x: Math.max(0, x - margin),
          y: Math.max(0, y - margin),
          width: (maxX - x) + 2*margin,
          height: (maxY - y) + 2*margin
        };
      }
      return null;
    });
    
    if (combinedBounds) {
      const filename = `screen-user-menu-${userType}.png`;
      const success = await takeScreenshot(page, filename, screenshotDir, {
        clip: combinedBounds
      });
      log(`Captured user menu dropdown: ${filename}`);
      
      await page.keyboard.press('Escape');
      return success;
    } else {
      logError('Could not find user menu button or dropdown bounds');
      await page.keyboard.press('Escape');
      return false;
    }
  } catch (error) {
    logError('Error capturing user menu: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

async function captureDashboardSummary(page: Page, _locale: Locale, screenshotDir: string, filename: string, reusePage = false): Promise<boolean> {
  try {
    if (!reusePage) {
      await navigateApp(page, '/', { readyTarget: 'dashboard-main' });
      await waitForDashboardLoad(page);
    }
    await dismissOverlays(page);

    // Wait for the summary card to appear
    try {
      await page.waitForSelector('[data-screenshot-target="dashboard-summary"]', { timeout: 5000 });
    } catch (e) {
      logError('Dashboard summary card did not appear on the page');
      return false;
    }
    // Capture the summary card
    const summaryBounds = await page.evaluate(() => {
      const summaryDiv = document.querySelector('[data-screenshot-target="dashboard-summary"]');
      if (summaryDiv) {
        const rect = summaryDiv.getBoundingClientRect();
        return {
          x: Math.max(0, rect.x - 10),
          y: Math.max(0, rect.y - 10),
          width: rect.width + 20,
          height: rect.height + 20
        };
      }
      return null;
    });
    
    if (summaryBounds) {
      const success = await takeScreenshot(page, filename, screenshotDir, {
        clip: summaryBounds
      });
      log(`Captured dashboard summary card: ${filename}`);
      return success;
    } else {
      logError('Could not find dashboard summary card bounds');
      return false;
    }
  } catch (error) {
    logError('Error capturing dashboard summary card: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

interface OverviewClip {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function overviewPanelClip(page: Page): Promise<OverviewClip | null> {
  return page.evaluate(() => {
    const panelDiv = document.querySelector('[data-screenshot-target="overview-side-panel"]');
    if (!panelDiv) return null;
    const rect = panelDiv.getBoundingClientRect();
    return {
      x: Math.max(0, rect.x - 10),
      y: Math.max(0, rect.y - 10),
      width: rect.width + 20,
      height: 220,
    };
  });
}

async function ensureOverviewPanel(page: Page, state: 'status' | 'chart'): Promise<boolean> {
  const panel = await waitForScreenshotTarget(page, 'overview-side-panel', 10000);
  if (!panel) {
    logError('Overview side panel did not appear');
    return false;
  }
  const current = await page.getAttribute(
    '[data-screenshot-target="overview-side-panel-toggle"]',
    'data-overview-panel-state'
  );
  if (current !== state) {
    await page.click('[data-screenshot-target="overview-side-panel-toggle"]');
    const switched = await waitForOverviewPanelState(page, state);
    if (!switched) return false;
  }
  if (state === 'chart') {
    return waitForOverviewSideChartsReady(page);
  }
  return true;
}

async function captureOverviewSidePanel(
  page: Page,
  _locale: Locale,
  screenshotDir: string,
  mode: 'status' | 'charts'
): Promise<boolean> {
  try {
    const state = mode === 'status' ? 'status' : 'chart';
    const ready = await ensureOverviewPanel(page, state);
    if (!ready) return false;
    const bounds = await overviewPanelClip(page);
    if (!bounds) {
      logError(`Could not find overview side panel bounds (${mode})`);
      return false;
    }
    const filename = mode === 'status'
      ? 'screen-overview-side-status.png'
      : 'screen-overview-side-charts.png';
    return takeScreenshot(page, filename, screenshotDir, { clip: bounds });
  } catch (error) {
    logError('Error capturing overview side panel: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

async function captureBackupHistoryTable(page: Page, locale: Locale, screenshotDir: string, serverId: string, skipNavigation?: boolean): Promise<boolean> {
  try {
    if (!skipNavigation) {
      // Navigate to server details page
      await gotoWithRetry(page, makeUrl(`/detail/${serverId}`), { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
    }
    
    // Wait for content to load (client component fetches data after page load)
    const contentLoaded = await waitForServerDetailContent(page, 15000);
    if (!contentLoaded) {
      logError('Server detail content did not load in time');
    }
    
    // Wait for the backup history table to appear
    try {
      await page.waitForSelector('[data-screenshot-target="backup-history-table"]', { timeout: 10000 });
    } catch (e) {
      // Try waiting for any Card element as fallback
      try {
        await page.waitForSelector('[class*="Card"]', { timeout: 3000 });
        // Check if backup history card exists using data-screenshot-target
        const cardExists = await page.evaluate(() => {
          return !!document.querySelector('[data-screenshot-target="backup-history-table"]');
        });
        if (!cardExists) {
          throw new Error('Backup History card not found');
        }
      } catch (e2) {
        logError('Backup history table did not appear on the page');
        // Debug: check what's on the page
        const debugInfo = await page.evaluate(() => {
          const cards = document.querySelectorAll('[class*="Card"]');
          const allTargets = Array.from(document.querySelectorAll('[data-screenshot-target]')).map(el => el.getAttribute('data-screenshot-target'));
          const hasTable = document.querySelector('table') !== null;
          const url = window.location.href;
          return {
            totalCards: cards.length,
            hasBackupHistoryTarget: !!document.querySelector('[data-screenshot-target="backup-history-table"]'),
            allScreenshotTargets: allTargets,
            hasTable,
            pageTitle: document.title,
            url
          };
        });
        logDetail(`Debug info: ${JSON.stringify(debugInfo, null, 2)}`);
        
        // Try to get server data from API to see if server has backups
        try {
          const serverData = await page.evaluate(async (serverId) => {
            const res = await fetch(`/api/detail/${serverId}`);
            if (!res.ok) return { error: `API returned ${res.status}` };
            return await res.json();
          }, serverId);
          log(`Server API data: ${JSON.stringify({ 
            hasServer: !!serverData.server, 
            backupCount: serverData.server?.backups?.length || 0,
            serverName: serverData.server?.name 
          }, null, 2)}`);
        } catch (apiError) {
          log(`Failed to fetch server data: ${apiError instanceof Error ? apiError.message : String(apiError)}`);
        }
        
        return false;
      }
    }
    await delay(500);
    
    // Find the backup history table section using data-screenshot-target
    const tableBounds = await page.evaluate(() => {
      // Use the data attribute for reliable selection
      let card = document.querySelector('[data-screenshot-target="backup-history-table"]');
      
      // Fallback: find any Card containing a table
      if (!card) {
        const cards = Array.from(document.querySelectorAll('[class*="Card"]'));
        for (const c of cards) {
          const table = c.querySelector('table');
          if (table) {
            card = c as HTMLElement;
            break;
          }
        }
      }
      
      if (card) {
        const rect = card.getBoundingClientRect();
        return {
          x: Math.max(0, rect.x - 10),
          y: Math.max(0, rect.y - 10),
          width: rect.width + 20,
          height: rect.height + 20
        };
      }
      return null;
    });
    
    if (tableBounds) {
      const success = await takeScreenshot(page, 'screen-backup-history.png', screenshotDir, {
        clip: tableBounds
      });
      log('Captured backup history table');
      return success;
    } else {
      logError('Could not find backup history table bounds');
      return false;
    }
  } catch (error) {
    logError('Error capturing backup history table: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

/** Find metrics chart bounds on the current page (dashboard table view or server detail). */
async function findMetricsChartBounds(page: Page): Promise<{ x: number; y: number; width: number; height: number } | null> {
  return page.evaluate(() => {
    // Prefer data-screenshot-target for robustness
    const target = document.querySelector('[data-screenshot-target="metrics-chart"]');
    if (target) {
      const rect = target.getBoundingClientRect();
      return {
        x: Math.max(0, rect.x - 10),
        y: Math.max(0, rect.y - 10),
        width: rect.width + 20,
        height: rect.height + 20
      };
    }
    // Fallback: search by card + chart content
    const chartSelectors = '[class*="chart"], [class*="recharts"], canvas, svg[class*="chart"], svg[class*="recharts"]';
    const cards = Array.from(document.querySelectorAll('[class*="Card"], [class*="card"]'));
    for (const card of cards) {
      const hasChart = card.querySelector(chartSelectors);
      if (hasChart) {
        const rect = card.getBoundingClientRect();
        return {
          x: Math.max(0, rect.x - 10),
          y: Math.max(0, rect.y - 10),
          width: rect.width + 20,
          height: rect.height + 20
        };
      }
    }
    const chart = document.querySelector(chartSelectors);
    if (chart) {
      const rect = chart.getBoundingClientRect();
      return {
        x: Math.max(0, rect.x - 10),
        y: Math.max(0, rect.y - 10),
        width: rect.width + 20,
        height: rect.height + 20
      };
    }
    return null;
  });
}

/** Capture the metrics chart on the current page (no navigation). Used on dashboard table view. */
async function captureMetricsChartOnCurrentPage(page: Page, screenshotDir: string): Promise<boolean> {
  try {
    await waitForMetricsChartsReady(page);
    const chartBounds = await findMetricsChartBounds(page);
    if (chartBounds) {
      const success = await takeScreenshot(page, 'screen-metrics.png', screenshotDir, {
        clip: chartBounds,
        waitTime: 0,
      });
      logDetail('Captured metrics chart');
      return success;
    }
    logError('Could not find metrics chart bounds');
    return false;
  } catch (error) {
    logError('Error capturing metrics chart: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

async function captureMetricsChart(page: Page, locale: Locale, screenshotDir: string, serverId: string, skipNavigation?: boolean): Promise<boolean> {
  try {
    if (!skipNavigation) {
      await gotoWithRetry(page, makeUrl(`/detail/${serverId}`), { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
      const contentLoaded = await waitForServerDetailContent(page, 15000);
      if (!contentLoaded) {
        logError('Server detail content did not load in time');
      }
    }
    await waitForMetricsChartsReady(page);
    const chartBounds = await findMetricsChartBounds(page);
    if (chartBounds) {
      const success = await takeScreenshot(page, 'screen-metrics.png', screenshotDir, {
        clip: chartBounds,
        waitTime: 0,
      });
      logDetail('Captured metrics chart');
      return success;
    }
    logError('Could not find metrics chart bounds');
    return false;
  } catch (error) {
    logError('Error capturing metrics chart: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

async function captureAvailableBackupsModal(page: Page, locale: Locale, screenshotDir: string, serverId: string, skipNavigation?: boolean): Promise<boolean> {
  try {
    if (!skipNavigation) {
      // Navigate to server details page (should already be there, but ensure we're on the right page)
      await gotoWithRetry(page, makeUrl(`/detail/${serverId}`), { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
    }
    
    // Wait for content to load (client component fetches data after page load)
    const contentLoaded = await waitForServerDetailContent(page, 15000);
    if (!contentLoaded) {
      logError('Server detail content did not load in time');
    }
    
    // Find and click the first AvailableBackupsIcon button (data-screenshot-target)
    const triggerFound = await waitForScreenshotTarget(page, 'available-backups-trigger', 5000);
    if (!triggerFound) {
      logError('Could not find available-backups-trigger button');
      return false;
    }
    await page.click('[data-screenshot-target="available-backups-trigger"]');
    
    await delay(1500); // Wait for modal to appear
    
    // Wait for modal to appear via data-screenshot-target
    const modalFound = await waitForScreenshotTarget(page, 'available-backups-modal', 5000);
    if (!modalFound) {
      logError('Available backups modal did not appear');
      return false;
    }
    await delay(500);
    
    // Capture the dialog/modal using data-screenshot-target
    const dialogBounds = await page.evaluate(() => {
      const modal = document.querySelector('[data-screenshot-target="available-backups-modal"]');
      if (modal) {
        const rect = modal.getBoundingClientRect();
        return {
          x: Math.max(0, rect.x - 10),
          y: Math.max(0, rect.y - 10),
          width: rect.width + 20,
          height: rect.height + 20
        };
      }
      return null;
    });
    
    if (dialogBounds) {
      const success = await takeScreenshot(page, 'screen-available-backups-modal.png', screenshotDir, {
        clip: dialogBounds
      });
      logDetail('Captured AvailableBackupsIcon modal');
      
      // Close dialog
      await page.keyboard.press('Escape');
      return success;
    } else {
      logError('Could not find AvailableBackupsIcon modal bounds');
      // Close dialog anyway
      await page.keyboard.press('Escape');
      return false;
    }
  } catch (error) {
    logError('Error capturing AvailableBackupsIcon modal: ' + (error instanceof Error ? error.message : String(error)));
    // Try to close dialog if it's open
    try {
      await page.keyboard.press('Escape');
    } catch (e) {
      // Ignore
    }
    return false;
  }
}

async function captureSetupServerModal(ctx: CaptureContext): Promise<boolean> {
  try {
    await openSettingsSection(ctx.page, 'server', { waitForTable: true });
    const triggerFound = await waitForScreenshotTarget(ctx.page, 'setup-server-trigger', 5000);
    if (!triggerFound) {
      logError('Could not find setup-server-trigger button');
      return false;
    }
    await ctx.page.click('[data-screenshot-target="setup-server-trigger"]');

    const modalFound = await waitForScreenshotTarget(ctx.page, 'setup-server-modal', 5000);
    if (!modalFound) {
      logError('Set up new server modal did not appear');
      return false;
    }
    await ctx.page.waitForSelector('#setup-hostname', { state: 'visible', timeout: 5000 });
    await delay(400);

    const dialogBounds = await ctx.page.evaluate(() => {
      const modal = document.querySelector('[data-screenshot-target="setup-server-modal"]');
      if (!modal) return null;
      const rect = modal.getBoundingClientRect();
      return {
        x: Math.max(0, rect.x - 10),
        y: Math.max(0, rect.y - 10),
        width: rect.width + 20,
        height: rect.height + 20,
      };
    });

    if (!dialogBounds) {
      logError('Could not find Set up new server modal bounds');
      await ctx.page.keyboard.press('Escape');
      return false;
    }

    const viewport = ctx.page.viewportSize();
    const pageWidth = viewport?.width ?? VIEWPORT_WIDTH;
    const pageHeight = viewport?.height ?? VIEWPORT_HEIGHT;
    const success = await takeScreenshot(ctx.page, 'screen-setup-server-modal.png', ctx.screenshotDir, {
      clip: {
        x: dialogBounds.x,
        y: dialogBounds.y,
        width: Math.min(dialogBounds.width, pageWidth - dialogBounds.x),
        height: Math.min(dialogBounds.height, pageHeight - dialogBounds.y),
      },
      screenshotTarget: 'setup-server-modal',
    });
    await ctx.page.keyboard.press('Escape');
    return success;
  } catch (error) {
    logError('Error capturing Set up new server modal: ' + (error instanceof Error ? error.message : String(error)));
    try {
      await ctx.page.keyboard.press('Escape');
    } catch {
      // Ignore
    }
    return false;
  }
}

async function captureServerOverdueMessage(page: Page, locale: Locale, screenshotDir: string): Promise<boolean> {
  try {
    // Get all servers from database (more reliable than API)
    const dbModule = await import('../src/lib/db');
    await dbModule.ensureDatabaseInitialized();
    const allDbServers = dbModule.dbOps.getAllServers.all() as Array<{ id: string; name: string; server_url: string; alias: string; note: string }>;
    const servers: Server[] = allDbServers.map(s => ({
      id: s.id,
      name: s.name,
      alias: s.alias || '',
      note: s.note || '',
      server_url: s.server_url || '',
      backups: []
    }));
    
    // Find a server with overdue backups
    let serverWithOverdue: Server | null = null;
    for (const server of servers) {
      const serverDetails = await page.evaluate(async (serverId) => {
        const res = await fetch(`/api/detail/${serverId}`);
        return res.json();
      }, server.id);
      
      if (serverDetails.overdueBackups && serverDetails.overdueBackups.length > 0) {
        serverWithOverdue = server;
        break;
      }
    }
    
    if (!serverWithOverdue) {
      logError('Could not find a server with overdue backups');
      return false;
    }
    
    log(`Found server with overdue backups: ${serverWithOverdue.name} (${serverWithOverdue.id})`);
    
    // Navigate to the server detail page of the server that has overdue backups (so the overdue message is shown)
    const overdueDetailUrl = makeUrl(`/detail/${serverWithOverdue.id}`);
    logDetail(`Navigating to server-with-overdue detail page: ${overdueDetailUrl}`);
    await gotoWithRetry(page, overdueDetailUrl, { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
    
    // Verify we are on the correct server's detail page (URL should contain this server id)
    const currentUrl = page.url();
    if (!currentUrl.includes(serverWithOverdue.id)) {
      logError(`After navigation we are not on server-with-overdue page: current URL ${currentUrl}, expected to contain ${serverWithOverdue.id}`);
      return false;
    }
    
    // Wait for content to load (client component fetches data after page load)
    const contentLoaded = await waitForServerDetailContent(page, 15000);
    if (!contentLoaded) {
      logError('Server detail content did not load in time');
    }
    
    // Wait for the overdue message. The client refetches after hydration, so the selector
    // timeout covers that instead of a fixed sleep.
    try {
      await page.waitForSelector('[data-screenshot-target="server-overdue-message"]', { timeout: 15000 });
    } catch (e) {
      logError('Overdue message did not appear on the page');
      return false;
    }

    // Capture the overdue message div
    const messageBounds = await page.evaluate(() => {
      const messageDiv = document.querySelector('[data-screenshot-target="server-overdue-message"]');
      if (messageDiv) {
        const rect = messageDiv.getBoundingClientRect();
        return {
          x: Math.max(0, rect.x - 10),
          y: Math.max(0, rect.y - 10),
          width: rect.width + 20,
          height: rect.height + 20
        };
      }
      return null;
    });
    
    if (messageBounds) {
      const success = await takeScreenshot(page, 'screen-server-overdue-message.png', screenshotDir, {
        clip: messageBounds
      });
      log('Captured server overdue message');
      return success;
    } else {
      logError('Could not find server overdue message bounds');
      return false;
    }
  } catch (error) {
    logError('Error capturing server overdue message: ' + (error instanceof Error ? error.message : String(error)));
    return false;
  }
}

/** Settings pages whose screenshot is the server list. Captured before the dataset is reduced to three servers. */
type CapturePhaseId = 'A' | 'B';
type CaptureRole = 'admin' | 'user';

interface CaptureContext {
  page: Page;
  locale: Locale;
  screenshotDir: string;
  userId: string;
  detailServerId: string | null;
  detailBackupId: string | null;
}

interface CaptureShot {
  filename: string;
  run: (ctx: CaptureContext) => Promise<boolean>;
}

interface CaptureGroup {
  id: string;
  role: CaptureRole;
  prepare?: (ctx: CaptureContext, selected: ReadonlySet<string>) => Promise<void>;
  shots: readonly CaptureShot[];
}

interface CapturePhaseSpec {
  id: CapturePhaseId;
  groups: readonly CaptureGroup[];
}

interface PlannedShot {
  phase: CapturePhaseId;
  locale: Locale;
  localeIndex: number;
  localeCount: number;
  filename: string;
  groupId: string;
  role: CaptureRole;
  prepare?: CaptureGroup['prepare'];
  run: CaptureShot['run'];
}

const ETA_MIN_SAMPLES = 3;

async function ensureBlank(page: Page): Promise<void> {
  let onBlank = false;
  try {
    onBlank = new URL(page.url()).pathname === '/blank';
  } catch {
    onBlank = false;
  }
  if (!onBlank) {
    await gotoWithRetry(page, makeUrl('/blank'), { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
  }
  await dismissOverlays(page);
  await page.waitForSelector('[data-screenshot-target="collect-button"]', { timeout: 15000, state: 'visible' });
  await page.waitForSelector('[data-screenshot-target="user-menu-trigger"]', { timeout: 15000, state: 'visible' });
  if (currentCaptureLocale) {
    await waitForUiLocale(page, currentCaptureLocale);
  }
}

async function openSettingsSection(page: Page, tab: string, options?: { waitForTable?: boolean }): Promise<void> {
  const sectionReady = async (): Promise<void> => {
    await page.waitForSelector(`[data-settings-section="${tab}"]`, { timeout: 15000, state: 'visible' });
    const card = await waitForScreenshotTarget(page, 'settings-content-card', 15000);
    if (!card) {
      throw new Error(`Settings section ${tab} did not render its content`);
    }
    if (options?.waitForTable) {
      const minimumRows = tab === 'users' ? 2 : 1;
      await page.waitForFunction((expected: { section: string; rows: number }) => {
        return document.querySelectorAll(`[data-settings-section="${expected.section}"] table tbody tr`).length >= expected.rows;
      }, { section: tab, rows: minimumRows }, { timeout: 15000 });
    }
    if (tab === 'server-groups') {
      await page.waitForFunction(() => {
        const card = document.querySelector('[data-settings-section="server-groups"] [data-screenshot-target="settings-content-card"]');
        if (!(card instanceof HTMLElement)) return false;
        const groups = card.querySelectorAll('button[aria-expanded]').length;
        const servers = card.querySelectorAll('button[draggable="true"]').length;
        return groups >= 2 && servers >= 3 && card.getBoundingClientRect().height >= 500;
      }, undefined, { timeout: 15000 });
    }
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      document.querySelector('main')?.scrollTo(0, 0);
    });
    if (currentCaptureLocale) {
      await waitForUiLocale(page, currentCaptureLocale);
    }
  };

  await dismissOverlays(page);
  let pathname = '';
  try {
    pathname = new URL(page.url()).pathname;
  } catch {
    pathname = '';
  }
  if (pathname !== '/settings') {
    await navigateApp(page, `/settings?tab=${tab}`);
  } else {
    const active = await page.getAttribute('[data-settings-section]', 'data-settings-section');
    if (active !== tab) {
      const tabButton = page.locator(`[data-settings-tab="${tab}"]`);
      if (await tabButton.count() === 0) {
        await navigateApp(page, `/settings?tab=${tab}`);
      } else {
        // The settings sidebar is position:fixed. A pointer click misses it after the
        // main column scrolls, so activate the tab through the DOM event instead.
        await tabButton.evaluate((el: HTMLElement) => el.click());
      }
    }
  }
  try {
    await sectionReady();
  } catch (error) {
    logDetail(`Settings section ${tab} was not ready (${error instanceof Error ? error.message : String(error)}); opening it by URL`);
    await dismissOverlays(page);
    await navigateApp(page, `/settings?tab=${tab}`);
    await sectionReady();
  }
}

async function captureSettingsCard(ctx: CaptureContext, tab: string, filename: string, waitForTable = false): Promise<boolean> {
  await openSettingsSection(ctx.page, tab, { waitForTable });
  return takeScreenshot(ctx.page, filename, ctx.screenshotDir, {
    isSettingsPage: true,
    screenshotTarget: 'settings-content-card',
  });
}

function settingsShot(tab: string, filename: string, waitForTable = false, before?: (page: Page) => Promise<void>): CaptureShot {
  return {
    filename,
    run: async (ctx) => {
      if (before) await before(ctx.page);
      return captureSettingsCard(ctx, tab, filename, waitForTable);
    },
  };
}

async function captureSettingsSidebar(ctx: CaptureContext, filename: string): Promise<boolean> {
  await openSettingsSection(ctx.page, 'notifications');
  return takeScreenshot(ctx.page, filename, ctx.screenshotDir, {
    isSettingsSidebar: true,
    screenshotTarget: 'settings-left-panel',
  });
}

async function captureNotificationsBulk(ctx: CaptureContext): Promise<boolean> {
  await openSettingsSection(ctx.page, 'notifications', { waitForTable: true });
  const rows = await ctx.page.$$('table tbody tr');
  let selectedServers = 0;
  for (const row of rows) {
    if (selectedServers >= 2) break;
    const firstCell = await row.$('td:first-child');
    if (!firstCell) continue;
    const className = await firstCell.evaluate((el: HTMLElement) => el.className);
    const isServerRow = className.split(/\s+/).some((cls) => cls === 'pl-4' || cls.includes('pl-4'));
    if (!isServerRow) continue;
    const checkbox = await firstCell.$('[role="checkbox"]');
    if (!checkbox) continue;
    await checkbox.click();
    selectedServers += 1;
  }
  if (selectedServers < 2) {
    logError(`Could not select 2 servers (selected ${selectedServers})`);
    return false;
  }
  const bar = await waitForScreenshotTarget(ctx.page, 'settings-notifications-bulk-bar', 5000);
  if (!bar) {
    logError('Could not find the notifications bulk bar');
    return false;
  }
  const bounds = await ctx.page.evaluate(() => {
    const bulkBar = document.querySelector('[data-screenshot-target="settings-notifications-bulk-bar"]');
    if (!bulkBar) return null;
    const rect = bulkBar.getBoundingClientRect();
    return {
      x: Math.max(0, rect.x - 4),
      y: Math.max(0, rect.y - 4),
      width: rect.width + 8,
      height: rect.height + 8,
    };
  });
  if (!bounds) {
    logError('Could not find bulk action bar bounds');
    return false;
  }
  return takeScreenshot(ctx.page, 'screen-settings-notifications-bulk.png', ctx.screenshotDir, {
    clip: bounds,
    screenshotTarget: 'settings-notifications-bulk-bar',
  });
}

async function captureNotificationsExpanded(ctx: CaptureContext): Promise<boolean> {
  await openSettingsSection(ctx.page, 'notifications', { waitForTable: true });
  const expandedServer = await ctx.page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('table tbody tr'));
    for (const row of rows) {
      const firstCell = row.querySelector('td:first-child');
      if (!firstCell) continue;
      const isServerRow = firstCell.classList.contains('pl-4') || firstCell.className.includes('pl-4');
      if (!isServerRow) continue;
      const expandBtn = row.querySelector('button svg.lucide-chevron-right, button svg.lucide-chevron-down')?.closest('button');
      if (expandBtn instanceof HTMLButtonElement) {
        expandBtn.click();
        return true;
      }
    }
    return false;
  });
  if (!expandedServer) {
    logError('Could not expand a server row');
    return false;
  }
  await ctx.page.waitForSelector('td.pl-12, td[class*="pl-12"]', { timeout: 5000 });
  await ctx.page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('table tbody tr'));
    for (const row of rows) {
      const firstCell = row.querySelector('td:first-child');
      if (!firstCell) continue;
      const isBackupRow = firstCell.classList.contains('pl-12') || firstCell.className.includes('pl-12');
      if (!isBackupRow) continue;
      const expandBtn = row.querySelector('button svg.lucide-chevron-right, button svg.lucide-chevron-down')?.closest('button');
      if (expandBtn instanceof HTMLButtonElement) {
        expandBtn.click();
        break;
      }
    }
  });
  await ctx.page.waitForSelector('table', { timeout: 5000, state: 'visible' });
  const tableBounds = await ctx.page.locator('table').first().boundingBox();
  if (!tableBounds) {
    logError('Could not find the notifications table bounds');
    return false;
  }
  return takeScreenshot(ctx.page, 'screen-settings-notifications-server.png', ctx.screenshotDir, {
    clip: {
      x: tableBounds.x,
      y: tableBounds.y,
      width: tableBounds.width,
      height: Math.min(tableBounds.height, VIEWPORT_HEIGHT - tableBounds.y - 20),
    },
  });
}

async function prepareOverviewDashboard(ctx: CaptureContext, selected: ReadonlySet<string>): Promise<void> {
  await setUserPreference(ctx.page, ctx.userId, 'dashboard-view-mode', 'overview');
  const needsStatusPanel = [
    'screen-overdue-backup-hover-card.png',
    'screen-overview-side-status.png',
    'screen-overview-side-charts.png',
  ].some((filename) => selected.has(filename));
  if (needsStatusPanel) {
    await setUserPreference(ctx.page, ctx.userId, 'overview-side-panel', 'status');
  }
  await navigateApp(ctx.page, '/', { readyTarget: 'dashboard-overview' });
  await waitForDashboardLoad(ctx.page);
  if (needsStatusPanel) {
    const ready = await ensureOverviewPanel(ctx.page, 'status');
    if (!ready) {
      throw new Error('Overview dashboard did not render the status panel');
    }
  }
  await dismissOverlays(ctx.page);
}

async function prepareTableDashboard(ctx: CaptureContext): Promise<void> {
  await setUserPreference(ctx.page, ctx.userId, 'dashboard-view-mode', 'table');
  await navigateApp(ctx.page, '/', { readyTarget: 'dashboard-main' });
  await waitForDashboardLoad(ctx.page);
  let found = await waitForScreenshotTarget(ctx.page, 'dashboard-table-view', 15000);
  if (!found) {
    const toggle = await waitForScreenshotTarget(ctx.page, 'dashboard-view-mode-toggle', 5000);
    if (toggle) {
      await ctx.page.click('[data-screenshot-target="dashboard-view-mode-toggle"]');
      found = await waitForScreenshotTarget(ctx.page, 'dashboard-table-view', 15000);
    }
  }
  if (!found) {
    throw new Error('Dashboard table view did not render');
  }
}

async function readFirstBackupId(page: Page, serverId: string): Promise<string | null> {
  return page.evaluate(async (id: string) => {
    const res = await fetch(`/api/detail/${id}`, { credentials: 'include' });
    if (!res.ok) return null;
    const body = (await res.json()) as { server?: { backups?: Array<{ id?: string }> } };
    const backupId = body.server?.backups?.[0]?.id;
    return typeof backupId === 'string' ? backupId : null;
  }, serverId);
}

async function prepareServerDetail(ctx: CaptureContext, selected: ReadonlySet<string>): Promise<void> {
  const needsList = [
    'screen-server-backup-list.png',
    'screen-backup-history.png',
    'screen-available-backups-modal.png',
  ].some((filename) => selected.has(filename));
  const needsBackup = selected.has('screen-backup-detail.png');
  if (!needsList && !needsBackup) return;

  const servers = await findServersWithBackups();
  if (servers.length === 0) {
    throw new Error('No server with backups available for detail screenshots');
  }
  ctx.detailServerId = servers[0];
  if (needsBackup) {
    ctx.detailBackupId = await readFirstBackupId(ctx.page, ctx.detailServerId);
    if (!ctx.detailBackupId) {
      throw new Error('No backup id available for the backup detail screenshot');
    }
  }
  if (!needsList || !ctx.detailServerId) return;

  await gotoWithRetry(ctx.page, makeUrl(`/detail/${ctx.detailServerId}`), { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS });
  const loaded = await waitForServerDetailContent(ctx.page, 15000);
  if (!loaded) {
    throw new Error('Server detail content did not load');
  }
  if (currentCaptureLocale) {
    await waitForUiLocale(ctx.page, currentCaptureLocale);
  }
}

async function captureBackupDetailShot(ctx: CaptureContext): Promise<boolean> {
  if (!ctx.detailServerId || !ctx.detailBackupId) {
    logError('No backup id available for backup detail');
    return false;
  }
  await gotoWithRetry(
    ctx.page,
    makeUrl(`/detail/${ctx.detailServerId}/backup/${ctx.detailBackupId}`),
    { waitUntil: PAGE_GOTO_WAIT, timeout: PAGE_GOTO_TIMEOUT_MS }
  );
  return takeScreenshot(ctx.page, 'screen-backup-detail.png', ctx.screenshotDir, {
    cropBottom: 80,
    screenshotTarget: 'backup-detail',
  });
}

async function reduceDatasetForPhaseB(): Promise<void> {
  detailLogging = true;
  try {
    const mainDbModule = await import('../src/lib/db');
    await mainDbModule.ensureDatabaseInitialized();
    let availableServers = (mainDbModule.dbOps.getAllServers.all() as Array<{ id: string; name: string }>).map((server) => ({
      id: server.id,
      name: server.name,
    }));
    logDetail(`Found ${availableServers.length} servers in database`);

    const serversWithBackups = await findServersWithBackups();
    const serversWithOverdue = await findServersWithOverdueBackups();
    let protectedServerId: string | null = null;
    for (const server of availableServers) {
      if (serversWithOverdue.includes(server.id)) {
        protectedServerId = server.id;
        logDetail(`Protecting server ${server.name} (${server.id}) because it has overdue backups`);
        break;
      }
    }
    if (!protectedServerId) {
      for (const server of availableServers) {
        if (serversWithBackups.includes(server.id)) {
          protectedServerId = server.id;
          logDetail(`Protecting server ${server.name} (${server.id}) because it has backups`);
          break;
        }
      }
    }

    if (availableServers.length > 3) {
      const outdatedServerIds = await findOutdatedDuplicatiServerIds(availableServers.map((server) => server.id));
      const { serversToDelete } = selectServersToKeepForScreenshots(
        availableServers,
        protectedServerId,
        outdatedServerIds,
        3
      );
      for (const server of serversToDelete) {
        if (server.id === protectedServerId) continue;
        const deleteResult = await deleteServerDirect(server.id);
        if (deleteResult.success) {
          availableServers = availableServers.filter((candidate) => candidate.id !== server.id);
          continue;
        }
        const dbUtilsModule = await import('../src/lib/db-utils');
        const stillExists = dbUtilsModule.getServerInfoById(server.id);
        if (!stillExists) {
          availableServers = availableServers.filter((candidate) => candidate.id !== server.id);
        } else {
          logError(`Failed to delete server ${server.id}: ${deleteResult.error || 'Unknown error'}`);
        }
      }
      const remaining = mainDbModule.db.prepare('SELECT COUNT(*) as count FROM servers').get() as { count: number };
      logDetail(`Deletion complete. ${remaining.count} server(s) remaining in database.`);
    }

    await ensureKeptServersSpanGroups();

    const serversWithBackupsAfterDelete = await findServersWithBackups();
    const serverToReduce = availableServers.find((server) => server.id !== protectedServerId && serversWithBackupsAfterDelete.includes(server.id));
    if (serverToReduce) {
      logDetail(`Reducing backups for server ${serverToReduce.name} (${serverToReduce.id}) to one backup`);
      await keepOnlyOneBackup(serverToReduce.id);
    }

    if (availableServers.length >= 2) {
      const serversToConfigure = availableServers.filter((server) => server.id !== protectedServerId).slice(0, 2);
      const actualServersToConfigure = serversToConfigure.length >= 2 ? serversToConfigure : availableServers.slice(0, 2);
      const firstServer = actualServersToConfigure[0];
      if (firstServer) {
        try {
          await updateServerUrl(firstServer.id, `http://${firstServer.name}.local:8200`);
          await updateServerPassword(firstServer.id, 'no-password');
        } catch (error) {
          logError(`Error configuring server ${firstServer.name}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
      const secondServer = actualServersToConfigure[1];
      if (secondServer) {
        const x = Math.floor(Math.random() * (250 - 40 + 1)) + 40;
        const y = Math.floor(Math.random() * (250 - 40 + 1)) + 40;
        try {
          await updateServerUrl(secondServer.id, `http://192.168.${x}.${y}:8200`);
          await updateServerPassword(secondServer.id, 'no-password');
        } catch (error) {
          logError(`Error configuring server ${secondServer.name}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }

    const currentServersWithOverdue = await findServersWithOverdueBackups();
    const remainingOverdue = availableServers.filter((server) => currentServersWithOverdue.includes(server.id));
    if (remainingOverdue.length === 0) {
      const currentServersWithBackups = await findServersWithBackups();
      const serverToMakeOverdue = availableServers.find((server) => server.id === protectedServerId && currentServersWithBackups.includes(server.id))
        ?? availableServers.find((server) => currentServersWithBackups.includes(server.id))
        ?? null;
      if (serverToMakeOverdue) {
        const backupsToDelete = Math.min(2, Math.floor(Math.random() * 2) + 1);
        await deleteRecentBackupsToCreateOverdue(serverToMakeOverdue.id, backupsToDelete);
      } else {
        logError('Could not find any server with backups to make overdue');
      }
    } else {
      logDetail(`Kept overdue backups on ${remainingOverdue[0].name}`);
    }
  } finally {
    detailLogging = false;
  }
}

const CAPTURE_PHASES: readonly CapturePhaseSpec[] = [
  {
    id: 'A',
    groups: [
      {
        id: 'overview-dashboard',
        role: 'admin',
        prepare: prepareOverviewDashboard,
        shots: [
          {
            filename: 'screen-main-dashboard-card-mode.png',
            run: (ctx) => takeScreenshot(ctx.page, 'screen-main-dashboard-card-mode.png', ctx.screenshotDir, {
              cropBottom: 80,
              screenshotTarget: 'dashboard-overview',
            }),
          },
          {
            filename: 'screen-overdue-backup-hover-card.png',
            run: (ctx) => captureOverdueBackupHoverCard(ctx.page, ctx.screenshotDir),
          },
          {
            filename: 'screen-backup-tooltip.png',
            run: (ctx) => captureBackupTooltip(ctx.page, ctx.locale, ctx.screenshotDir, true),
          },
          {
            filename: 'screen-dashboard-summary.png',
            run: (ctx) => captureDashboardSummary(ctx.page, ctx.locale, ctx.screenshotDir, 'screen-dashboard-summary.png', true),
          },
          {
            filename: 'screen-overview-side-status.png',
            run: (ctx) => captureOverviewSidePanel(ctx.page, ctx.locale, ctx.screenshotDir, 'status'),
          },
          {
            filename: 'screen-overview-side-charts.png',
            run: (ctx) => captureOverviewSidePanel(ctx.page, ctx.locale, ctx.screenshotDir, 'charts'),
          },
        ],
      },
      {
        id: 'toolbar',
        role: 'admin',
        shots: [
          {
            filename: 'screen-collect-button-popup.png',
            run: async (ctx) => {
              await ensureBlank(ctx.page);
              return captureCollectButtonPopup(ctx.page, ctx.locale, ctx.screenshotDir, 'popup');
            },
          },
          {
            filename: 'screen-collect-button-right-click-popup.png',
            run: async (ctx) => {
              await ensureBlank(ctx.page);
              return captureCollectButtonPopup(ctx.page, ctx.locale, ctx.screenshotDir, 'context');
            },
          },
          {
            filename: 'screen-delivery-failures.png',
            run: (ctx) => captureDeliveryFailuresPopup(ctx.page, ctx.screenshotDir),
          },
          {
            filename: 'screen-duplicati-configuration.png',
            run: async (ctx) => {
              await ensureBlank(ctx.page);
              return captureDuplicatiConfiguration(ctx.page, ctx.locale, ctx.screenshotDir, true);
            },
          },
          {
            filename: 'screen-user-menu-admin.png',
            run: async (ctx) => {
              await ensureBlank(ctx.page);
              return captureUserMenu(ctx.page, ctx.locale, ctx.screenshotDir, 'admin', true);
            },
          },
        ],
      },
      {
        id: 'full-settings',
        role: 'admin',
        shots: [
          settingsShot('notifications', 'screen-settings-notifications.png', true),
          settingsShot('monitoring', 'screen-settings-monitoring.png', true),
          settingsShot('server', 'screen-settings-server.png', true),
          {
            filename: 'screen-setup-server-modal.png',
            run: captureSetupServerModal,
          },
          settingsShot('server-groups', 'screen-settings-server-groups.png'),
        ],
      },
    ],
  },
  {
    id: 'B',
    groups: [
      {
        id: 'table-dashboard',
        role: 'admin',
        prepare: async (ctx) => {
          await prepareTableDashboard(ctx);
        },
        shots: [
          {
            filename: 'screen-main-dashboard-table-mode.png',
            run: (ctx) => takeScreenshot(ctx.page, 'screen-main-dashboard-table-mode.png', ctx.screenshotDir, {
              cropBottom: 80,
              screenshotTarget: 'dashboard-table-view',
            }),
          },
          {
            filename: 'screen-metrics.png',
            run: (ctx) => captureMetricsChartOnCurrentPage(ctx.page, ctx.screenshotDir),
          },
          {
            filename: 'screen-dashboard-summary-table.png',
            run: (ctx) => captureDashboardSummary(ctx.page, ctx.locale, ctx.screenshotDir, 'screen-dashboard-summary-table.png', true),
          },
        ],
      },
      {
        id: 'server-detail',
        role: 'admin',
        prepare: prepareServerDetail,
        shots: [
          {
            filename: 'screen-server-backup-list.png',
            run: (ctx) => takeScreenshot(ctx.page, 'screen-server-backup-list.png', ctx.screenshotDir, {
              cropBottom: 80,
              screenshotTarget: 'server-detail-content',
            }),
          },
          {
            filename: 'screen-backup-history.png',
            run: (ctx) => {
              if (!ctx.detailServerId) {
                logError('No server available for backup history');
                return Promise.resolve(false);
              }
              return captureBackupHistoryTable(ctx.page, ctx.locale, ctx.screenshotDir, ctx.detailServerId, true);
            },
          },
          {
            filename: 'screen-available-backups-modal.png',
            run: (ctx) => {
              if (!ctx.detailServerId) {
                logError('No server available for the available-backups modal');
                return Promise.resolve(false);
              }
              return captureAvailableBackupsModal(ctx.page, ctx.locale, ctx.screenshotDir, ctx.detailServerId, true);
            },
          },
          {
            filename: 'screen-backup-detail.png',
            run: captureBackupDetailShot,
          },
          {
            filename: 'screen-server-overdue-message.png',
            run: (ctx) => captureServerOverdueMessage(ctx.page, ctx.locale, ctx.screenshotDir),
          },
        ],
      },
      {
        id: 'admin-settings',
        role: 'admin',
        shots: [
          {
            filename: 'screen-settings-left-panel-admin.png',
            run: (ctx) => captureSettingsSidebar(ctx, 'screen-settings-left-panel-admin.png'),
          },
          {
            filename: 'screen-settings-notifications-bulk.png',
            run: captureNotificationsBulk,
          },
          {
            filename: 'screen-settings-notifications-server.png',
            run: captureNotificationsExpanded,
          },
          settingsShot('daily-summary', 'screen-settings-daily-summary.png'),
          settingsShot('ntfy', 'screen-settings-ntfy.png'),
          settingsShot('email', 'screen-settings-email.png'),
          settingsShot('templates', 'screen-settings-templates.png'),
          settingsShot('users', 'screen-settings-users.png', true),
          settingsShot('audit', 'screen-settings-audit.png', true, async () => {
            await deleteServerDeletionAuditLogs();
          }),
          settingsShot('audit-retention', 'screen-settings-audit-retention.png'),
          settingsShot('display', 'screen-settings-display.png'),
          settingsShot('duplicati-versions', 'screen-settings-duplicati-versions.png'),
          settingsShot('database-maintenance', 'screen-settings-database-maintenance.png'),
          settingsShot('api-keys', 'screen-settings-api-keys.png'),
          settingsShot('ip-allowlist', 'screen-settings-ip-allowlist.png'),
          settingsShot('application-logs', 'screen-settings-application-logs.png'),
        ],
      },
      {
        id: 'non-admin',
        role: 'user',
        shots: [
          {
            filename: 'screen-user-menu-user.png',
            run: async (ctx) => {
              await ensureBlank(ctx.page);
              return captureUserMenu(ctx.page, ctx.locale, ctx.screenshotDir, 'user', true);
            },
          },
          {
            filename: 'screen-settings-left-panel-non-admin.png',
            run: (ctx) => captureSettingsSidebar(ctx, 'screen-settings-left-panel-non-admin.png'),
          },
        ],
      },
    ],
  },
];

function orderedScreenshotFilenames(): string[] {
  return CAPTURE_PHASES.flatMap((phase) => phase.groups.flatMap((group) => group.shots.map((shot) => shot.filename)));
}

function registeredScreenshotNames(): Set<string> {
  const filenames = orderedScreenshotFilenames();
  const unique = new Set(filenames);
  if (unique.size !== filenames.length) {
    const duplicates = filenames.filter((filename, index) => filenames.indexOf(filename) !== index);
    throw new Error(`Duplicate screenshot filenames: ${[...new Set(duplicates)].join(', ')}`);
  }
  return unique;
}

function expandCapturePlan(locales: readonly Locale[], selected: ReadonlySet<string> | null): PlannedShot[] {
  const plan: PlannedShot[] = [];
  for (const phase of CAPTURE_PHASES) {
    for (let index = 0; index < locales.length; index++) {
      const locale = locales[index];
      for (const group of phase.groups) {
        for (const shot of group.shots) {
          if (selected !== null && !selected.has(shot.filename)) continue;
          plan.push({
            phase: phase.id,
            locale,
            localeIndex: index + 1,
            localeCount: locales.length,
            filename: shot.filename,
            groupId: group.id,
            role: group.role,
            prepare: group.prepare,
            run: shot.run,
          });
        }
      }
    }
  }
  return plan;
}

function formatRemaining(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return `~${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes < 60) return rest > 0 ? `~${minutes}m ${rest}s` : `~${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return `~${hours}h ${minutes % 60}m`;
}

function etaText(plan: readonly PlannedShot[], phase: CapturePhaseId, phaseStartedAt: number, phaseCompleted: number): string {
  if (phaseCompleted < ETA_MIN_SAMPLES) return 'Estimating…';
  const phaseTotal = plan.filter((shot) => shot.phase === phase).length;
  const remaining = Math.max(0, phaseTotal - phaseCompleted);
  const perShot = (Date.now() - phaseStartedAt) / phaseCompleted;
  const hasLaterPhase = phase === 'A' && plan.some((shot) => shot.phase === 'B');
  const label = hasLaterPhase ? 'Phase ETA' : 'ETA';
  return `${label} ${formatRemaining(remaining * perShot)}`;
}

let activeRole: CaptureRole | null = null;
let activeUser: SessionUser | null = null;
let appliedLocale: Locale | null = null;

async function ensureCaptureSession(page: Page, role: CaptureRole, locale: Locale): Promise<SessionUser> {
  if (activeRole !== role || activeUser === null) {
    if (activeRole !== null) {
      await logout(page);
      activeUser = null;
      appliedLocale = null;
    }
    const username = role === 'admin' ? ADMIN_USERNAME : USER_USERNAME;
    const password = role === 'admin' ? ADMIN_PASSWORD : USER_PASSWORD;
    if (!password) {
      throw new Error(`Missing password for ${username}`);
    }
    const user = await login(page, username, password);
    if (user.username !== username) {
      throw new Error(`Logged in as ${user.username}, expected ${username}`);
    }
    if (role === 'admin' && !user.isAdmin) {
      throw new Error('Admin login did not receive an admin session');
    }
    if (role === 'user' && user.isAdmin) {
      throw new Error('Regular user login received an admin session');
    }
    activeRole = role;
    activeUser = user;
  }
  if (appliedLocale !== locale) {
    await setLocale(page, locale, activeUser.id);
    appliedLocale = locale;
    currentCaptureLocale = locale;
  }
  return activeUser;
}

async function runCapturePlan(
  page: Page,
  plan: PlannedShot[],
  successful: string[],
  failed: string[]
): Promise<number> {
  detailLogging = true;
  let phaseClock: { phase: CapturePhaseId; startedAt: number; completed: number } | null = null;
  let preparation2Ms = 0;
  let reduced = !plan.some((shot) => shot.phase === 'B');
  let cursor = 0;
  try {
    while (cursor < plan.length) {
      const first = plan[cursor];
      let end = cursor + 1;
      while (
        end < plan.length
        && plan[end].phase === first.phase
        && plan[end].locale === first.locale
        && plan[end].groupId === first.groupId
      ) {
        end += 1;
      }
      if (first.phase === 'B' && !reduced) {
        detailLogging = false;
        log('Preparing the reduced dataset for the remaining screenshots...');
        const reduceStarted = Date.now();
        await reduceDatasetForPhaseB();
        preparation2Ms = Date.now() - reduceStarted;
        log(`Reduced dataset ready in ${formatDurationHms(preparation2Ms)}`);
        reduced = true;
        phaseClock = null;
        detailLogging = true;
      }
      if (phaseClock === null || phaseClock.phase !== first.phase) {
        phaseClock = { phase: first.phase, startedAt: Date.now(), completed: 0 };
        logProgress(`Phase ${first.phase}`);
      }

      const group = plan.slice(cursor, end);
      const finishShot = (shot: PlannedShot, saved: boolean, started: number): void => {
        recordDuration(shot.filename, Date.now() - started);
        if (phaseClock) phaseClock.completed += 1;
        const key = `${shot.locale}:${shot.filename}`;
        if (saved) successful.push(key);
        else failed.push(key);
        const resolved = successful.length + failed.length;
        const pct = ((resolved / plan.length) * 100).toFixed(1);
        const eta = phaseClock
          ? etaText(plan, shot.phase, phaseClock.startedAt, phaseClock.completed)
          : 'Estimating…';
        logProgress(`${resolved}/${plan.length} (${pct}%) | ${eta} | ${shot.phase} ${shot.localeIndex}/${shot.localeCount} ${shot.locale} | ${saved ? 'Saved' : 'Failed'} ${shot.filename}`);
      };
      let user: SessionUser | null = null;
      try {
        user = await ensureCaptureSession(page, first.role, first.locale);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        logError(`Could not open the ${first.role} session for ${first.locale}: ${message}`);
        activeRole = null;
        activeUser = null;
        appliedLocale = null;
        for (const shot of group) finishShot(shot, false, Date.now());
        cursor = end;
        continue;
      }
      const ctx: CaptureContext = {
        page,
        locale: first.locale,
        screenshotDir: getScreenshotDir(first.locale),
        userId: user.id,
        detailServerId: null,
        detailBackupId: null,
      };
      let prepareError: string | null = null;
      if (first.prepare) {
        try {
          await first.prepare(ctx, new Set(group.map((shot) => shot.filename)));
        } catch (error) {
          prepareError = error instanceof Error ? error.message : String(error);
          logError(`Could not prepare ${first.groupId} for ${first.locale}: ${prepareError}`);
        }
      }

      for (const shot of group) {
        const started = Date.now();
        let saved = false;
        if (!prepareError) {
          try {
            saved = await shot.run(ctx);
          } catch (error) {
            saved = false;
            logError(`${shot.filename} failed: ${error instanceof Error ? error.message : String(error)}`);
          }
        }
        finishShot(shot, saved, started);
      }
      cursor = end;
    }
  } finally {
    detailLogging = false;
  }
  return preparation2Ms;
}

async function main() {
  const logPath = initLogFile();
  log('Log file: %s', logPath);
  scriptStartTime = Date.now();
  try {
    registeredScreenshotNames();
    const localesToRun = parseLocaleArg();
    const screenshotsToRun = parseScreenshotsArg();
    const selected = screenshotsToRun === null ? null : new Set(screenshotsToRun);
    const plan = expandCapturePlan(localesToRun, selected);
    const shotsPerLocale = orderedScreenshotFilenames().length;
    log(`${colors.green}
-------------------------------------------------------
Starting screenshot automation
Locales: ${localesToRun.join(', ')}
${screenshotsToRun ? `Screenshots: ${screenshotsToRun.join(', ')}` : 'Screenshots: all'}
Shots per locale: ${shotsPerLocale}
Captures: ${plan.length}
-------------------------------------------------------
${colors.reset}`);

    if (process.argv.includes('--dry-run')) {
      for (const shot of plan) {
        log(`${shot.phase} ${shot.localeIndex}/${shot.localeCount} ${shot.locale} ${shot.filename}`);
      }
      log(`Plan: ${plan.length} captures (${shotsPerLocale} shots x ${localesToRun.length} locales)`);
      return;
    }

    const preparationStarted = Date.now();
    const isHealthy = await checkHealth();
    if (!isHealthy) {
      logError('Application is not running or health check failed. Please start the application on port 8666.');
      process.exitCode = 1;
      return;
    }
    installPlaywrightBrowsers();
    await resetUsers();
    await clearAuditLog();
    await generateTestData();
    await configureNtfyTopic('duplicati-screenshots');
    await configureSMTPConfig();
    for (const locale of localesToRun) {
      await ensureDirectoryExists(getScreenshotDir(locale));
    }
    const preparation1Ms = Date.now() - preparationStarted;

    const browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-extensions',
        '--disable-background-networking',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-breakpad',
        '--disable-component-update',
        '--disable-default-apps',
        '--disable-hang-monitor',
        '--disable-ipc-flooding-protection',
        '--disable-popup-blocking',
        '--disable-renderer-backgrounding',
        '--disable-sync',
        '--disable-translate',
        '--metrics-recording-only',
        '--no-first-run',
        '--safebrowsing-disable-auto-update',
      ],
    });
    const context: BrowserContext = await browser.newContext({
      viewport: { width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT },
      colorScheme: 'dark',
    });
    const page = await context.newPage();
    const successful: string[] = [];
    const failed: string[] = [];
    screenshotDurations.clear();
    lastOperationTimestamp = Date.now();

    try {
      await hideOpenDeliveryFailures();
      const preparation2Ms = await runCapturePlan(page, plan, successful, failed);

      let totalMs = 0;
      let count = 0;
      for (const inner of screenshotDurations.values()) {
        for (const ms of inner.values()) {
          totalMs += ms;
          count++;
        }
      }
      const averageMs = count > 0 ? totalMs / count : 0;
      const filenames = orderedScreenshotFilenames();
      log('');
      log('='.repeat(60));
      log('SCREENSHOT GENERATION SUMMARY');
      log('='.repeat(60));
      log(`Preparation (before captures): ${formatDurationHms(preparation1Ms)}`);
      log(`Preparation (reduced dataset): ${formatDurationHms(preparation2Ms)}`);

      const sumPerLocale = localesToRun.map((locale) =>
        filenames.reduce((sum, filename) => sum + (screenshotDurations.get(filename)?.get(locale) ?? 0), 0)
      );
      const countPerLocale = localesToRun.map((locale) =>
        filenames.filter((filename) => screenshotDurations.get(filename)?.has(locale)).length
      );
      const averagePerLocale = localesToRun.map((_, index) =>
        countPerLocale[index] > 0 ? sumPerLocale[index] / countPerLocale[index] : 0
      );
      const headerCells = ['filename', ...localesToRun];
      const separatorCells = ['---', ...localesToRun.map(() => '---')];
      const dataRows = filenames.map((filename) => [
        filename,
        ...localesToRun.map((locale) => {
          const ms = screenshotDurations.get(filename)?.get(locale);
          return ms !== undefined ? formatDurationHms(ms) : '-';
        }),
      ]);
      const averageRow = ['Average', ...averagePerLocale.map((ms) => formatDurationHms(ms))];
      const totalRow = ['Total', ...sumPerLocale.map((ms) => formatDurationHms(ms))];
      const allRows = [headerCells, separatorCells, ...dataRows, averageRow, totalRow];
      const colWidths = headerCells.map((_, column) => Math.max(...allRows.map((row) => row[column].length), 10));
      const padRow = (row: string[]) => '| ' + row.map((cell, column) => cell.padEnd(colWidths[column])).join(' | ') + ' |';
      log('');
      log(padRow(headerCells));
      log(padRow(separatorCells));
      for (const row of dataRows) log(padRow(row));
      log(padRow(averageRow));
      log(padRow(totalRow));

      const wallMs = scriptStartTime === null ? 0 : Date.now() - scriptStartTime;
      log('');
      log('='.repeat(60));
      log(`Total: ${count} | saved ${successful.length} | failed ${failed.length}`);
      log(`Time: capture total ${formatDurationHms(totalMs)} | wall ${formatDurationHms(wallMs)} | preparation ${formatDurationHms(preparation1Ms + preparation2Ms)}`);
      log(`Average per screenshot: ${formatDurationHms(averageMs)}`);
      log('='.repeat(60));
      log('');
      if (failed.length > 0) {
        logError(`${failed.length} screenshot(s) failed:`);
        for (const name of failed) logError(`  ${name}`);
        process.exitCode = 1;
      } else {
        log('All screenshots generated successfully.');
      }
    } catch (error) {
      logError('Error during screenshot automation: ' + (error instanceof Error ? error.message : String(error)));
      throw error;
    } finally {
      await restoreDeliveryFailureClears();
      await browser.close();
    }
  } finally {
    if (logStream) {
      logStream.end();
    }
  }
}


// Run the script
main().catch((error) => {
  logError('Fatal error: ' + (error instanceof Error ? error.message : String(error)));
  if (logStream) {
    logStream.end();
  }
  process.exit(1);
});
