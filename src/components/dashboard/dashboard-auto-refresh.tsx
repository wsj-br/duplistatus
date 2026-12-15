"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { DashboardLayout } from './dashboard-layout';
import { useGlobalRefresh } from '@/contexts/global-refresh-context';
import { useConnectivityError, isNetworkError } from '@/components/ui/connectivity-error-modal';
import { authenticatedRequestWithRecovery } from '@/lib/client-session-csrf';
import { withDashboardGroup } from '@/lib/dashboard-group-query';
import type { DashboardGroupScope } from '@/lib/dashboard-group-scope';
import type { ServerSummary, OverallSummary } from '@/lib/types';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';

interface DashboardAutoRefreshProps {
  initialData: {
    serversSummary: ServerSummary[];
    overallSummary: OverallSummary;
  };
  groupScope: DashboardGroupScope;
}

export function DashboardAutoRefresh({ initialData, groupScope }: DashboardAutoRefreshProps) {
  const { t } = useTranslation();
  const { state } = useGlobalRefresh();
  const searchParams = useSearchParams();
  const urlGroup = searchParams.get('group') || '';
  
  // State for data
  const [serversSummary, setServersSummary] = useState<ServerSummary[]>(initialData.serversSummary);
  const [overallSummary, setOverallSummary] = useState<OverallSummary>(initialData.overallSummary);
  const [liveScope, setLiveScope] = useState<DashboardGroupScope>(groupScope);
  
  // State for selection
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);
  
  // State for loading
  const [isLoading, setIsLoading] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date>(() => {
    // Use a stable timestamp to prevent hydration mismatches
    // We'll set the actual time after the component mounts
    return new Date(0);
  });

  const { showConnectivityError } = useConnectivityError();
  const groupScopeKey = `${groupScope.status}:${groupScope.groupId ?? ''}`;
  const renderedGroup = groupScope.status === 'group'
    ? (groupScope.groupId ?? '')
    : groupScope.status === 'ungrouped'
      ? 'ungrouped'
      : '';

  useEffect(() => {
    if (urlGroup === renderedGroup) {
      setLiveScope(groupScope);
      setServersSummary(initialData.serversSummary);
      setOverallSummary(initialData.overallSummary);
      return;
    }
    let cancelled = false;
    void authenticatedRequestWithRecovery(withDashboardGroup('/api/dashboard', urlGroup || null))
      .then(async (response) => {
        if (!response.ok || cancelled) {
          return;
        }
        const dashboardData = await response.json() as {
          serversSummary?: ServerSummary[];
          overallSummary?: OverallSummary;
          groupScope?: DashboardGroupScope;
        };
        if (cancelled || !dashboardData.serversSummary || !dashboardData.overallSummary) {
          return;
        }
        setServersSummary(dashboardData.serversSummary);
        setOverallSummary(dashboardData.overallSummary);
        if (dashboardData.groupScope) {
          setLiveScope(dashboardData.groupScope);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [urlGroup, renderedGroup, groupScopeKey, groupScope, initialData]);

  useEffect(() => {
    if (selectedServerId && !serversSummary.some((server) => server.id === selectedServerId)) {
      setSelectedServerId(null);
    }
  }, [serversSummary, selectedServerId]);

  // Set the actual refresh time after component mounts
  useEffect(() => {
    setLastRefreshTime(new Date());
  }, []);

  // Refresh function - used only for manual refresh (user clicking refresh button)
  const refreshData = useCallback(async () => {
    if (isLoading) return; // Prevent multiple simultaneous refreshes
    
    try {
      setIsLoading(true);
      
      // Fetch consolidated dashboard data
      const dashboardResponse = await authenticatedRequestWithRecovery(withDashboardGroup('/api/dashboard'));

      if (!dashboardResponse.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const dashboardData = await dashboardResponse.json();

      // Extract individual data components for backward compatibility
      const machinesData = dashboardData.serversSummary;
      const summaryData = dashboardData.overallSummary;

      // Update state with new data
      setServersSummary(machinesData);
      setOverallSummary(summaryData);
      setLastRefreshTime(new Date());
    } catch (error) {
      console.error('Error refreshing dashboard data:', error);
      
      // Check if this is a network/connectivity error
      if (isNetworkError(error)) {
        showConnectivityError();
      }
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, showConnectivityError]);

  // Listen for global refresh events
  useEffect(() => {
    // When the global refresh completes for dashboard pages, use the data from the context
    // instead of making duplicate API calls
    const refreshedGroup = state.dashboardData?.group ?? null;
    const currentGroup = urlGroup.length > 0 ? urlGroup : null;
    if (state.lastRefresh && !state.isRefreshing && !state.pageSpecificLoading.dashboard && state.dashboardData && refreshedGroup === currentGroup) {
      // Use the data from global refresh context to avoid duplicate API calls
      const { serversSummary: newServersSummary, overallSummary: newOverallSummary } = state.dashboardData;
      
      // Compare data before updating to prevent unnecessary re-renders
      const serversChanged = JSON.stringify(newServersSummary) !== JSON.stringify(serversSummary);
      const summaryChanged = JSON.stringify(newOverallSummary) !== JSON.stringify(overallSummary);
      
      // Only update if there are actual changes
      if (serversChanged || summaryChanged) {
        if (serversChanged) setServersSummary(newServersSummary);
        if (summaryChanged) setOverallSummary(newOverallSummary);
      }
      
      // Always update refresh time for the UI
      setLastRefreshTime(new Date());
    }
  }, [state.lastRefresh, state.isRefreshing, state.pageSpecificLoading.dashboard, state.dashboardData, serversSummary, overallSummary, urlGroup]);

  // Handle server selection
  const handleServerSelect = useCallback((serverId: string | null) => {
    if (selectedServerId === serverId) {
      // Toggle off if same server is clicked
      setSelectedServerId(null);
    } else {
      // Select new server
      setSelectedServerId(serverId);
    }
  }, [selectedServerId]);

  // We no longer need to filter chart data here, as the MetricsChartsPanel component now handles this internally

  // Get selected server
  const selectedServer = useMemo(() => {
    if (!selectedServerId) return null;
    return serversSummary.find(server => server.id === selectedServerId) || null;
  }, [serversSummary, selectedServerId]);

  // Get all backups for the selected server
  const serverBackups = useMemo(() => {
    if (!selectedServer) return [];
    // This would need to be fetched from the database
    // For now, we'll return an empty array and handle this in the layout
    return [];
  }, [selectedServer]);

  const chartGroupName = liveScope.status === 'group'
    ? liveScope.groupName
    : liveScope.status === 'ungrouped'
      ? t('Ungrouped')
      : liveScope.status === 'all' && liveScope.groupName
        ? liveScope.groupName
        : null;

  const assignedLabel = liveScope.status === 'group'
    ? t('Totals and charts include {{groupName}}', { groupName: liveScope.groupName ?? t('this group') })
    : liveScope.status === 'ungrouped'
      ? t('Totals and charts include ungrouped servers')
      : liveScope.status === 'all' && liveScope.groupName
        ? t('Showing {{groupName}}', { groupName: liveScope.groupName })
        : null;

  return (
    <div className="flex flex-col">
      {liveScope.status === 'unavailable' && (
        <div className="mx-2 mb-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm">
          <span>{t('That server group is unavailable.')}</span>
          {' '}
          <Link href="/" className="font-medium underline">{t('Clear filter')}</Link>
        </div>
      )}
      {assignedLabel && liveScope.status !== 'unavailable' && (
        <p className="px-2 pb-1 text-sm text-muted-foreground">{assignedLabel}</p>
      )}
    <DashboardLayout
      data={{
        serversSummary,
        overallSummary
      }}
      selectedServerId={selectedServerId}
      selectedServer={selectedServer}
      serverBackups={serverBackups}
      isLoading={isLoading}
      lastRefreshTime={lastRefreshTime}
      onServerSelect={handleServerSelect}
      onRefresh={refreshData}
      chartGroupName={chartGroupName}
    />
    </div>
  );
}
