"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { defaultUIConfig, defaultOverdueTolerance } from '@/lib/default-config';
import type { OverdueTolerance, StartOfWeek, FormatLocaleOverride } from '@/lib/types';
import { authenticatedRequestWithRecovery } from '@/lib/client-session-csrf';
import { getUserLocalStorageItem, setUserLocalStorageItem } from '@/lib/user-local-storage';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useLocale } from '@/contexts/locale-context';
import { useUserPreferences } from '@/contexts/user-preferences-context';
import type {
  AutoRefreshInterval,
  ChartStyle,
  ChartTimeRange,
  DashboardCardsSortOrder,
  TablePageSize,
} from '@/lib/user-preferences';

type DatabaseCleanupPeriod = 'Delete all data' | '6 months' | '1 year' | '2 years';
export type { TablePageSize, ChartTimeRange, ChartStyle, DashboardCardsSortOrder };

interface ConfigContextProps {
  databaseCleanupPeriod: DatabaseCleanupPeriod;
  setDatabaseCleanupPeriod: (period: DatabaseCleanupPeriod) => void;
  tablePageSize: TablePageSize;
  setTablePageSize: (size: TablePageSize) => void;
  chartTimeRange: ChartTimeRange;
  setChartTimeRange: (range: ChartTimeRange) => void;
  chartStyle: ChartStyle;
  setChartStyle: (style: ChartStyle) => void;
  autoRefreshInterval: AutoRefreshInterval;
  setAutoRefreshInterval: (interval: AutoRefreshInterval) => void;
  autoRefreshEnabled: boolean;
  setAutoRefreshEnabled: (enabled: boolean) => void;
  dashboardCardsSortOrder: DashboardCardsSortOrder;
  setDashboardCardsSortOrder: (order: DashboardCardsSortOrder) => void;
  dashboardCardsSortByGroup: boolean;
  setDashboardCardsSortByGroup: (sortByGroup: boolean) => void;
  startOfWeek: StartOfWeek;
  setStartOfWeek: (start: StartOfWeek) => void;
  formatLocale: FormatLocaleOverride;
  setFormatLocale: (locale: FormatLocaleOverride) => void;
  relativeTimeInUiLocale: boolean;
  setRelativeTimeInUiLocale: (enabled: boolean) => void;
  showDashboardVersion: boolean;
  setShowDashboardVersion: (show: boolean) => void;
  showDashboardGroup: boolean;
  setShowDashboardGroup: (show: boolean) => void;
  overdueTolerance: OverdueTolerance;
  refreshOverdueTolerance: () => Promise<void>;
  cleanupDatabase: () => Promise<void>;
  isLoading: boolean;
}

const ConfigContext = createContext<ConfigContextProps | undefined>(undefined);

export const ConfigProvider = ({ children }: { children: React.ReactNode }) => {
  const [databaseCleanupPeriod, setDatabaseCleanupPeriod] = useState<DatabaseCleanupPeriod>(defaultUIConfig.databaseCleanupPeriod);
  const [tablePageSize, setTablePageSize] = useState<TablePageSize>(defaultUIConfig.tablePageSize);
  const [chartTimeRange, setChartTimeRange] = useState<ChartTimeRange>(defaultUIConfig.chartTimeRange);
  const [chartStyle, setChartStyle] = useState<ChartStyle>(defaultUIConfig.chartStyle);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<AutoRefreshInterval>(defaultUIConfig.autoRefreshInterval);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(true);
  const [dashboardCardsSortOrder, setDashboardCardsSortOrder] = useState<DashboardCardsSortOrder>(defaultUIConfig.dashboardCardsSortOrder);
  const [dashboardCardsSortByGroup, setDashboardCardsSortByGroup] = useState<boolean>(defaultUIConfig.dashboardCardsSortByGroup);
  const [startOfWeek, setStartOfWeek] = useState<StartOfWeek>(defaultUIConfig.startOfWeek);
  const [formatLocale, setFormatLocale] = useState<FormatLocaleOverride>(defaultUIConfig.formatLocale);
  const [relativeTimeInUiLocale, setRelativeTimeInUiLocale] = useState<boolean>(defaultUIConfig.relativeTimeInUiLocale);
  const [showDashboardVersion, setShowDashboardVersion] = useState<boolean>(defaultUIConfig.showDashboardVersion);
  const [showDashboardGroup, setShowDashboardGroup] = useState<boolean>(defaultUIConfig.showDashboardGroup);
  const [overdueTolerance, setOverdueTolerance] = useState<OverdueTolerance>(defaultOverdueTolerance);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useCurrentUser();
  const { preferences, ready: preferencesReady, updatePreferences } = useUserPreferences();

  // Track which authenticated user the in-memory display settings belong to.
  // Login uses client-side navigation, so this provider stays mounted across
  // /login → dashboard. A boolean "already loaded" flag would stick after the
  // login page saw currentUser === null and then skip localStorage.
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  useEffect(() => {
    // Load saved settings from localStorage (only in browser environment)
    if (typeof window === 'undefined') {
      setIsLoading(false);
      return;
    }

    // Wait for user to be loaded before loading settings.
    // undefined = still loading; null = loaded but unauthenticated.
    if (currentUser === undefined || !preferencesReady) {
      return;
    }

    // If not authenticated, allow a later login to load that user's settings.
    if (currentUser === null) {
      setLoadedUserId(null);
      setIsLoading(false);
      return;
    }

    if (loadedUserId === currentUser.id) {
      return;
    }

    // Start from defaults so a previous user's in-memory values cannot leak.
    setDatabaseCleanupPeriod(defaultUIConfig.databaseCleanupPeriod);
    setTablePageSize(preferences.tablePageSize);
    setChartTimeRange(preferences.chartTimeRange);
    setChartStyle(preferences.chartStyle);
    setAutoRefreshInterval(preferences.autoRefreshInterval);
    setAutoRefreshEnabled(preferences.autoRefreshEnabled);
    setDashboardCardsSortOrder(preferences.dashboardCardsSortOrder);
    setDashboardCardsSortByGroup(preferences.dashboardCardsSortByGroup);
    setStartOfWeek(preferences.startOfWeek);
    setFormatLocale(preferences.formatLocale);
    setRelativeTimeInUiLocale(preferences.relativeTimeInUiLocale);
    setShowDashboardVersion(preferences.showDashboardVersion);
    setShowDashboardGroup(preferences.showDashboardGroup);

    const savedConfig = getUserLocalStorageItem('duplistatus-config', currentUser.id);
    if (savedConfig && savedConfig.trim() !== '') {
      try {
        const config = JSON.parse(savedConfig);
        if (config.databaseCleanupPeriod) setDatabaseCleanupPeriod(config.databaseCleanupPeriod);
      } catch (error) {
        console.error('Failed to parse saved cleanup period from localStorage:', error);
      }
    }
    
    // Load tolerance from API
    const loadTolerance = async () => {
      try {
        const response = await authenticatedRequestWithRecovery('/api/configuration/overdue-tolerance');
        if (response.ok) {
          const data = await response.json();
          setOverdueTolerance(data.overdue_tolerance);
        } else {
          console.error('Failed to load tolerance config:', response.statusText);
          // Keep default value
        }
      } catch (error) {
        console.error('Failed to load tolerance config:', error);
        // Keep default value
      }
    };
    
    loadTolerance();

    setLoadedUserId(currentUser.id);
    setIsLoading(false);
  }, [currentUser, loadedUserId, preferences, preferencesReady]);

  useEffect(() => {
    if (typeof window !== 'undefined' && currentUser && loadedUserId === currentUser.id) {
      setUserLocalStorageItem('duplistatus-config', currentUser.id, JSON.stringify({
        databaseCleanupPeriod,
      }));
    }
  }, [databaseCleanupPeriod, currentUser, loadedUserId]);

  useEffect(() => {
    if (!currentUser || loadedUserId !== currentUser.id) {
      return;
    }
    updatePreferences({
      tablePageSize,
      chartTimeRange,
      chartStyle,
      autoRefreshInterval,
      autoRefreshEnabled,
      dashboardCardsSortOrder,
      dashboardCardsSortByGroup,
      startOfWeek,
      formatLocale,
      relativeTimeInUiLocale,
      showDashboardVersion,
      showDashboardGroup,
    });
  }, [tablePageSize, chartTimeRange, chartStyle, autoRefreshInterval, autoRefreshEnabled, dashboardCardsSortOrder, dashboardCardsSortByGroup, startOfWeek, formatLocale, relativeTimeInUiLocale, showDashboardVersion, showDashboardGroup, currentUser, loadedUserId, updatePreferences]);

  const cleanupDatabase = async () => {
    try {
      const response = await authenticatedRequestWithRecovery('/api/backups/cleanup', {
        method: 'POST',
        body: JSON.stringify({ retentionPeriod: databaseCleanupPeriod }),
      });

      if (!response.ok) {
        // Get detailed error information if available
        let errorDetails = 'Failed to cleanup database';
        try {
          const errorData = await response.json();
          if (errorData && errorData.error) {
            errorDetails = errorData.details || errorData.error;
          }
        } catch {
          // If we can't parse the JSON, use the status text
          errorDetails = `Failed to cleanup database: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorDetails);
      }

      // Always refresh the page after cleanup to update data
      router.refresh();
      
      // For detail pages, also do a full reload to ensure data and pagination are reset
      if (pathname && pathname.startsWith('/detail/')) {
        // Wait a short delay for router.refresh() to complete first
        await new Promise(resolve => setTimeout(resolve, 100));
        window.location.reload();
      }
    } catch (error) {
      console.error('Error cleaning up database:', error instanceof Error ? error.message : String(error));
      throw error; // Re-throw the error so the component can handle it
    }
  };

  // Function to refresh overdue tolerance from API
  const refreshOverdueTolerance = async () => {
    try {
      const response = await authenticatedRequestWithRecovery('/api/configuration/overdue-tolerance');
      if (response.ok) {
        const data = await response.json();
        setOverdueTolerance(data.overdue_tolerance);
      } else {
        console.error('Failed to refresh tolerance config:', response.statusText);
      }
    } catch (error) {
      console.error('Failed to refresh tolerance config:', error);
    }
  };

  // Wrapped setters that immediately persist to localStorage.
  // This avoids race conditions where the user changes a setting before
  // currentUser has resolved, causing the change to not be persisted.
  const persistChartTimeRange = useCallback((range: ChartTimeRange) => {
    setChartTimeRange(range);
  }, []);

  const persistChartStyle = useCallback((style: ChartStyle) => {
    setChartStyle(style);
  }, []);

  return (
    <ConfigContext.Provider
      value={{
        databaseCleanupPeriod,
        setDatabaseCleanupPeriod,
        tablePageSize,
        setTablePageSize,
        chartTimeRange,
        setChartTimeRange: persistChartTimeRange,
        chartStyle,
        setChartStyle: persistChartStyle,
        autoRefreshInterval,
        setAutoRefreshInterval,
        autoRefreshEnabled,
        setAutoRefreshEnabled,
        dashboardCardsSortOrder,
        setDashboardCardsSortOrder,
        dashboardCardsSortByGroup,
        setDashboardCardsSortByGroup,
        startOfWeek,
        setStartOfWeek,
        formatLocale,
        setFormatLocale,
        relativeTimeInUiLocale,
        setRelativeTimeInUiLocale,
        showDashboardVersion,
        setShowDashboardVersion,
        showDashboardGroup,
        setShowDashboardGroup,
        overdueTolerance,
        refreshOverdueTolerance,
        cleanupDatabase,
        isLoading,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (context === undefined) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};

/**
 * Returns the effective locale to use for date/time/number formatting.
 * If the user has set a format locale override, that locale is returned.
 * Otherwise, the UI language locale is used.
 * Do not use this for relative-time phrases — see {@link useRelativeTimeLocale}.
 */
export function useEffectiveFormatLocale(): string {
  const { formatLocale } = useConfig();
  const uiLocale = useLocale();
  return formatLocale === 'locale-default' ? uiLocale : formatLocale;
}

/**
 * Locale for linguistic relative-time phrases ("in 2 hours", "2 hours ago").
 * When the user opts in, follows User → Language; otherwise follows Format Locale.
 */
export function useRelativeTimeLocale(): string {
  const { relativeTimeInUiLocale } = useConfig();
  const uiLocale = useLocale();
  const formatLocale = useEffectiveFormatLocale();
  return relativeTimeInUiLocale ? uiLocale : formatLocale;
}
