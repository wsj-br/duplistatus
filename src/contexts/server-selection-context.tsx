"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import type { ServerSummary } from '@/lib/types';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useUserPreferences } from '@/contexts/user-preferences-context';

interface ServerSelectionState {
  selectedServerId: string | null;
  viewMode: 'table' | 'overview';
  servers: ServerSummary[];
  isInitialized: boolean;
  overviewSidePanel: 'status' | 'chart';
}

interface ServerSelectionContextProps {
  state: ServerSelectionState;
  setSelectedServerId: (serverId: string | null) => void;
  setViewMode: (viewMode: 'table' | 'overview') => void;
  setServers: (servers: ServerSummary[]) => void;
  getSelectedServer: () => ServerSummary | null;
  setOverviewSidePanel: (panel: 'status' | 'chart') => void;
}

const ServerSelectionContext = createContext<ServerSelectionContextProps | undefined>(undefined);

interface ServerSelectionProviderProps {
  children: ReactNode;
}

export function ServerSelectionProvider({ children }: ServerSelectionProviderProps) {
  const currentUser = useCurrentUser();
  const { preferences, ready: preferencesReady, updatePreferences } = useUserPreferences();
  
  // Initialize view mode and overview side panel from localStorage (lazy initialization)
  const [state, setState] = useState<ServerSelectionState>(() => {
    // Check if we're in a browser environment (not SSR)
    if (typeof window === 'undefined') {
      return {
        selectedServerId: null,
        viewMode: 'overview',
        servers: [],
        isInitialized: true,
        overviewSidePanel: 'status',
      };
    }

    // Default values - isInitialized=false until user-specific settings are loaded
    // from localStorage (requires currentUser to be resolved first)
    return {
      selectedServerId: null,
      viewMode: 'overview',
      servers: [],
      isInitialized: false,
      overviewSidePanel: 'status',
    };
  });

  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  // Load user-specific settings when user is available.
  // Also marks isInitialized=true once loading is done (whether user is
  // authenticated or not), so the dashboard doesn't stay stuck on the
  // loading screen when there is no session.
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    // currentUser is undefined while the /api/auth/me fetch is in-flight; wait for it.
    // null means loading is done but no authenticated user (will be redirected to login).
    if (currentUser === undefined || !preferencesReady) {
      return;
    }

    // If not authenticated, allow a later login to load that user's settings.
    if (currentUser === null) {
      setLoadedUserId(null);
      setState(prev => ({ ...prev, isInitialized: true }));
      return;
    }

    if (loadedUserId === currentUser.id) {
      return;
    }

    setState(prev => ({
      ...prev,
      viewMode: preferences.dashboardViewMode,
      overviewSidePanel: preferences.overviewSidePanel,
      isInitialized: true,
    }));
    setLoadedUserId(currentUser.id);
  }, [currentUser, loadedUserId, preferences.dashboardViewMode, preferences.overviewSidePanel, preferencesReady]);

  const setSelectedServerId = useCallback((serverId: string | null) => {
    setState(prev => ({ ...prev, selectedServerId: serverId }));
  }, []);

  const setViewMode = useCallback((viewMode: 'table' | 'overview') => {
    setState(prev => ({ ...prev, viewMode }));
    updatePreferences({ dashboardViewMode: viewMode });
  }, [updatePreferences]);

  const setServers = useCallback((servers: ServerSummary[]) => {
    setState(prev => ({ ...prev, servers }));
  }, []);

  const setOverviewSidePanel = useCallback((panel: 'status' | 'chart') => {
    setState(prev => ({ ...prev, overviewSidePanel: panel }));
    updatePreferences({ overviewSidePanel: panel });
  }, [updatePreferences]);

  const getSelectedServer = useCallback(() => {
    if (!state.selectedServerId) return null;
    return state.servers.find(server => server.id === state.selectedServerId) || null;
  }, [state.selectedServerId, state.servers]);

  const contextValue: ServerSelectionContextProps = {
    state,
    setSelectedServerId,
    setViewMode,
    setServers,
    getSelectedServer,
    setOverviewSidePanel,
  };

  return (
    <ServerSelectionContext.Provider value={contextValue}>
      {children}
    </ServerSelectionContext.Provider>
  );
}

export function useServerSelection() {
  const context = useContext(ServerSelectionContext);
  if (context === undefined) {
    throw new Error('useServerSelection must be used within a ServerSelectionProvider');
  }
  return context;
}
