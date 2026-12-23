/**
 * Per-user display and language preferences stored in `configurations`
 * under `user.<userId>`.
 */

import supportedLocales from '@/locales/supported-locales.json';
import { defaultUIConfig } from '@/lib/default-config';
import { isSupportedLocale, type LocaleCode } from '@/lib/locales';
import type { FormatLocaleOverride, StartOfWeek } from '@/lib/types';

export const USER_PREFERENCES_KEY_PREFIX = 'user.';

export type ThemePreference = 'light' | 'dark' | 'system';
export type TablePageSize = 5 | 10 | 15 | 20 | 25 | 30 | 40 | 50;
export type ChartTimeRange = '1 week' | '2 weeks' | '1 month' | '3 months';
export type ChartStyle = 'smooth-line' | 'bar';
export type AutoRefreshInterval = 0.25 | 0.5 | 1 | 2 | 3 | 4 | 5 | 10;
export type DashboardCardsSortOrder =
  | 'Server name (a-z)'
  | 'Status (error>warnings>success)'
  | 'Last backup received (new>old)';
export type DashboardViewMode = 'table' | 'overview';
export type OverviewSidePanel = 'status' | 'chart';
export type SortDirection = 'asc' | 'desc';

export interface DashboardTableSort {
  column: string;
  direction: SortDirection;
}

export interface UserPreferences {
  uiLocale: LocaleCode | null;
  theme: ThemePreference;
  tablePageSize: TablePageSize;
  chartTimeRange: ChartTimeRange;
  chartStyle: ChartStyle;
  autoRefreshInterval: AutoRefreshInterval;
  autoRefreshEnabled: boolean;
  dashboardCardsSortOrder: DashboardCardsSortOrder;
  dashboardCardsSortByGroup: boolean;
  startOfWeek: StartOfWeek;
  formatLocale: FormatLocaleOverride;
  relativeTimeInUiLocale: boolean;
  showDashboardVersion: boolean;
  showDashboardGroup: boolean;
  dashboardViewMode: DashboardViewMode;
  overviewSidePanel: OverviewSidePanel;
  dashboardTableSort: DashboardTableSort | null;
}

export type UserPreferencesPatch = {
  [K in keyof UserPreferences]?: UserPreferences[K];
};

const TABLE_PAGE_SIZES: readonly TablePageSize[] = [5, 10, 15, 20, 25, 30, 40, 50];
const CHART_TIME_RANGES: readonly ChartTimeRange[] = ['1 week', '2 weeks', '1 month', '3 months'];
const CHART_STYLES: readonly ChartStyle[] = ['smooth-line', 'bar'];
const AUTO_REFRESH_INTERVALS: readonly AutoRefreshInterval[] = [0.25, 0.5, 1, 2, 3, 4, 5, 10];
const DASHBOARD_CARDS_SORT_ORDERS: readonly DashboardCardsSortOrder[] = [
  'Server name (a-z)',
  'Status (error>warnings>success)',
  'Last backup received (new>old)',
];
const START_OF_WEEK_VALUES: readonly StartOfWeek[] = ['locale', 'sunday', 'monday'];
const THEME_VALUES: readonly ThemePreference[] = ['light', 'dark', 'system'];
const VIEW_MODES: readonly DashboardViewMode[] = ['table', 'overview'];
const SIDE_PANELS: readonly OverviewSidePanel[] = ['status', 'chart'];
const FORMAT_LOCALE_CODES = new Set(
  (supportedLocales as Array<{ code: string }>).map((entry) => entry.code),
);

export const defaultUserPreferences: UserPreferences = {
  uiLocale: null,
  theme: 'system',
  tablePageSize: defaultUIConfig.tablePageSize,
  chartTimeRange: defaultUIConfig.chartTimeRange,
  chartStyle: defaultUIConfig.chartStyle,
  autoRefreshInterval: defaultUIConfig.autoRefreshInterval,
  autoRefreshEnabled: true,
  dashboardCardsSortOrder: defaultUIConfig.dashboardCardsSortOrder,
  dashboardCardsSortByGroup: defaultUIConfig.dashboardCardsSortByGroup,
  startOfWeek: defaultUIConfig.startOfWeek,
  formatLocale: defaultUIConfig.formatLocale,
  relativeTimeInUiLocale: defaultUIConfig.relativeTimeInUiLocale,
  showDashboardVersion: defaultUIConfig.showDashboardVersion,
  showDashboardGroup: defaultUIConfig.showDashboardGroup,
  dashboardViewMode: 'overview',
  overviewSidePanel: 'status',
  dashboardTableSort: null,
};

export function userPreferencesConfigurationKey(userId: string): string {
  return `${USER_PREFERENCES_KEY_PREFIX}${userId}`;
}

export function userIdFromPreferencesConfigurationKey(key: string): string | null {
  if (!key.startsWith(USER_PREFERENCES_KEY_PREFIX)) {
    return null;
  }
  const userId = key.slice(USER_PREFERENCES_KEY_PREFIX.length);
  return userId.length > 0 ? userId : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string | number>(value: unknown, allowed: readonly T[]): value is T {
  return (allowed as readonly unknown[]).includes(value);
}

function parseFormatLocale(value: unknown): FormatLocaleOverride | null {
  if (value === 'locale-default') {
    return 'locale-default';
  }
  if (typeof value === 'string' && FORMAT_LOCALE_CODES.has(value)) {
    return value;
  }
  return null;
}

function parseDashboardTableSort(value: unknown): DashboardTableSort | null | undefined {
  if (value === null) {
    return null;
  }
  if (!isRecord(value)) {
    return undefined;
  }
  if (typeof value.column !== 'string') {
    return undefined;
  }
  if (value.direction !== 'asc' && value.direction !== 'desc') {
    return undefined;
  }
  if (value.column.trim() === '') {
    return null;
  }
  return { column: value.column, direction: value.direction };
}

function parseUiLocale(value: unknown): LocaleCode | null | undefined {
  if (value === null) {
    return null;
  }
  if (typeof value === 'string' && isSupportedLocale(value)) {
    return value;
  }
  return undefined;
}

/**
 * Lenient parse of a stored JSON blob. Invalid fields fall back to defaults.
 */
export function parseStoredUserPreferences(raw: unknown): UserPreferences {
  const source = isRecord(raw) ? raw : {};
  const formatLocale = parseFormatLocale(source.formatLocale);
  const uiLocale = parseUiLocale(source.uiLocale);
  const dashboardTableSort = parseDashboardTableSort(source.dashboardTableSort);

  return {
    uiLocale: uiLocale === undefined ? defaultUserPreferences.uiLocale : uiLocale,
    theme: isOneOf(source.theme, THEME_VALUES) ? source.theme : defaultUserPreferences.theme,
    tablePageSize: isOneOf(source.tablePageSize, TABLE_PAGE_SIZES)
      ? source.tablePageSize
      : defaultUserPreferences.tablePageSize,
    chartTimeRange: isOneOf(source.chartTimeRange, CHART_TIME_RANGES)
      ? source.chartTimeRange
      : defaultUserPreferences.chartTimeRange,
    chartStyle: isOneOf(source.chartStyle, CHART_STYLES)
      ? source.chartStyle
      : defaultUserPreferences.chartStyle,
    autoRefreshInterval: isOneOf(source.autoRefreshInterval, AUTO_REFRESH_INTERVALS)
      ? source.autoRefreshInterval
      : defaultUserPreferences.autoRefreshInterval,
    autoRefreshEnabled:
      typeof source.autoRefreshEnabled === 'boolean'
        ? source.autoRefreshEnabled
        : defaultUserPreferences.autoRefreshEnabled,
    dashboardCardsSortOrder: isOneOf(source.dashboardCardsSortOrder, DASHBOARD_CARDS_SORT_ORDERS)
      ? source.dashboardCardsSortOrder
      : defaultUserPreferences.dashboardCardsSortOrder,
    dashboardCardsSortByGroup:
      typeof source.dashboardCardsSortByGroup === 'boolean'
        ? source.dashboardCardsSortByGroup
        : defaultUserPreferences.dashboardCardsSortByGroup,
    startOfWeek: isOneOf(source.startOfWeek, START_OF_WEEK_VALUES)
      ? source.startOfWeek
      : defaultUserPreferences.startOfWeek,
    formatLocale: formatLocale ?? defaultUserPreferences.formatLocale,
    relativeTimeInUiLocale:
      typeof source.relativeTimeInUiLocale === 'boolean'
        ? source.relativeTimeInUiLocale
        : defaultUserPreferences.relativeTimeInUiLocale,
    showDashboardVersion:
      typeof source.showDashboardVersion === 'boolean'
        ? source.showDashboardVersion
        : defaultUserPreferences.showDashboardVersion,
    showDashboardGroup:
      typeof source.showDashboardGroup === 'boolean'
        ? source.showDashboardGroup
        : defaultUserPreferences.showDashboardGroup,
    dashboardViewMode: isOneOf(source.dashboardViewMode, VIEW_MODES)
      ? source.dashboardViewMode
      : defaultUserPreferences.dashboardViewMode,
    overviewSidePanel: isOneOf(source.overviewSidePanel, SIDE_PANELS)
      ? source.overviewSidePanel
      : defaultUserPreferences.overviewSidePanel,
    dashboardTableSort:
      dashboardTableSort === undefined
        ? defaultUserPreferences.dashboardTableSort
        : dashboardTableSort,
  };
}

export function parseStoredUserPreferencesJson(raw: string | null): UserPreferences | null {
  if (raw === null || raw.trim() === '') {
    return null;
  }
  try {
    return parseStoredUserPreferences(JSON.parse(raw) as unknown);
  } catch {
    return parseStoredUserPreferences({});
  }
}

/**
 * Strict parse of a PATCH body. Unknown keys are ignored. Invalid known fields fail.
 */
export function parseUserPreferencesPatch(raw: unknown): UserPreferencesPatch | null {
  if (!isRecord(raw)) {
    return null;
  }

  const patch: UserPreferencesPatch = {};

  if ('uiLocale' in raw) {
    const uiLocale = parseUiLocale(raw.uiLocale);
    if (uiLocale === undefined) return null;
    patch.uiLocale = uiLocale;
  }
  if ('theme' in raw) {
    if (!isOneOf(raw.theme, THEME_VALUES)) return null;
    patch.theme = raw.theme;
  }
  if ('tablePageSize' in raw) {
    if (!isOneOf(raw.tablePageSize, TABLE_PAGE_SIZES)) return null;
    patch.tablePageSize = raw.tablePageSize;
  }
  if ('chartTimeRange' in raw) {
    if (!isOneOf(raw.chartTimeRange, CHART_TIME_RANGES)) return null;
    patch.chartTimeRange = raw.chartTimeRange;
  }
  if ('chartStyle' in raw) {
    if (!isOneOf(raw.chartStyle, CHART_STYLES)) return null;
    patch.chartStyle = raw.chartStyle;
  }
  if ('autoRefreshInterval' in raw) {
    if (!isOneOf(raw.autoRefreshInterval, AUTO_REFRESH_INTERVALS)) return null;
    patch.autoRefreshInterval = raw.autoRefreshInterval;
  }
  if ('autoRefreshEnabled' in raw) {
    if (typeof raw.autoRefreshEnabled !== 'boolean') return null;
    patch.autoRefreshEnabled = raw.autoRefreshEnabled;
  }
  if ('dashboardCardsSortOrder' in raw) {
    if (!isOneOf(raw.dashboardCardsSortOrder, DASHBOARD_CARDS_SORT_ORDERS)) return null;
    patch.dashboardCardsSortOrder = raw.dashboardCardsSortOrder;
  }
  if ('dashboardCardsSortByGroup' in raw) {
    if (typeof raw.dashboardCardsSortByGroup !== 'boolean') return null;
    patch.dashboardCardsSortByGroup = raw.dashboardCardsSortByGroup;
  }
  if ('startOfWeek' in raw) {
    if (!isOneOf(raw.startOfWeek, START_OF_WEEK_VALUES)) return null;
    patch.startOfWeek = raw.startOfWeek;
  }
  if ('formatLocale' in raw) {
    const formatLocale = parseFormatLocale(raw.formatLocale);
    if (formatLocale === null) return null;
    patch.formatLocale = formatLocale;
  }
  if ('relativeTimeInUiLocale' in raw) {
    if (typeof raw.relativeTimeInUiLocale !== 'boolean') return null;
    patch.relativeTimeInUiLocale = raw.relativeTimeInUiLocale;
  }
  if ('showDashboardVersion' in raw) {
    if (typeof raw.showDashboardVersion !== 'boolean') return null;
    patch.showDashboardVersion = raw.showDashboardVersion;
  }
  if ('showDashboardGroup' in raw) {
    if (typeof raw.showDashboardGroup !== 'boolean') return null;
    patch.showDashboardGroup = raw.showDashboardGroup;
  }
  if ('dashboardViewMode' in raw) {
    if (!isOneOf(raw.dashboardViewMode, VIEW_MODES)) return null;
    patch.dashboardViewMode = raw.dashboardViewMode;
  }
  if ('overviewSidePanel' in raw) {
    if (!isOneOf(raw.overviewSidePanel, SIDE_PANELS)) return null;
    patch.overviewSidePanel = raw.overviewSidePanel;
  }
  if ('dashboardTableSort' in raw) {
    const dashboardTableSort = parseDashboardTableSort(raw.dashboardTableSort);
    if (dashboardTableSort === undefined) return null;
    patch.dashboardTableSort = dashboardTableSort;
  }

  return patch;
}

export function mergeUserPreferences(
  base: UserPreferences,
  patch: UserPreferencesPatch,
): UserPreferences {
  return {
    ...base,
    ...patch,
  };
}
