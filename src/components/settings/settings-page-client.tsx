"use client";
import { useTranslation } from "react-i18next";
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ColoredIcon } from '@/components/ui/colored-icon';
import { CalendarClock, Settings, Bell, AlertTriangle, Server, MessageSquare, Mail, FileText, Users, ScrollText, Clock, PanelLeftClose, PanelLeftOpen, MonitorCog, Database, Terminal, GitCompare, KeyRound, Shield, FolderTree } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { authenticatedRequestWithRecovery } from '@/lib/client-session-csrf';
import { useConfiguration } from '@/contexts/configuration-context';
import { NtfyForm } from '@/components/settings/ntfy-form';
import { BackupNotificationsForm } from '@/components/settings/backup-notifications-form';
import { BackupMonitoringForm } from '@/components/settings/backup-monitoring-form';
import { NotificationTemplatesForm } from '@/components/settings/notification-templates-form';
import { DailySummaryForm } from '@/components/settings/daily-summary-form';
import { ServerSettingsForm } from '@/components/settings/server-settings-form';
import { ServerGroupsSettings } from '@/components/settings/server-groups-settings';
import { EmailConfigurationForm } from '@/components/settings/email-configuration-form';
import { UserManagementForm } from '@/components/settings/user-management-form';
import { AuditLogViewer } from '@/components/settings/audit-log-viewer';
import { AuditLogRetentionForm } from '@/components/settings/audit-log-retention-form';
import { DisplaySettingsForm } from '@/components/settings/display-settings-form';
import { DatabaseMaintenanceForm } from '@/components/settings/database-maintenance-form';
import { ApplicationLogsViewer } from '@/components/settings/application-logs-viewer';
import { DuplicatiVersionSettingsForm } from '@/components/settings/duplicati-version-settings-form';
import { ApiKeysForm } from '@/components/settings/api-keys-form';
import { IpAllowlistForm } from '@/components/settings/ip-allowlist-form';
import { getUserLocalStorageItem, setUserLocalStorageItem } from '@/lib/user-local-storage';
interface SettingsPageClientProps {
  currentUser: {
    id: string;
    isAdmin: boolean;
  };
}

export function SettingsPageClient({ currentUser }: SettingsPageClientProps) {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const { config, loading, refreshConfigSilently, updateConfig } = useConfiguration();
  const [activeSection, setActiveSection] = useState<string>('notifications');
  const [lastServerListHash, setLastServerListHash] = useState<string>('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && currentUser) {
      const saved = getUserLocalStorageItem('settings-sidebar-collapsed', currentUser.id);
      return saved === 'true';
    }
    return false;
  });
  const [shouldCenterItems, setShouldCenterItems] = useState<boolean>(false);
  const mainContentRef = useRef<HTMLElement>(null);

  // Function to create a hash of the server list for change detection
  const createServerListHash = (servers: Array<{id: string; name: string; backupName: string}>) => {
    if (!servers || servers.length === 0) return '';
    return servers
      .map(server => `${server.id}-${server.name}-${server.backupName}`)
      .sort()
      .join('|');
  };

  // Function to refresh only server list data without affecting other configuration
  const refreshServerListOnly = useCallback(async () => {
    try {
      const response = await authenticatedRequestWithRecovery('/api/configuration/unified');
      if (!response.ok) throw new Error('Failed to fetch configuration');
      
      const freshConfig = await response.json();
      
      // Update only the server-related data in the configuration context
      // This preserves any unsaved changes in other parts of the configuration
      updateConfig({
        serversWithBackups: freshConfig.serversWithBackups,
        serverAddresses: freshConfig.serverAddresses
      });
      
      return freshConfig;
    } catch (error) {
      console.error('Error refreshing server list:', error);
      throw error;
    }
  }, [updateConfig]);

  // Check for server list changes and refresh config if needed
  useEffect(() => {
    if (!config || loading) return;

    const currentServerListHash = createServerListHash(config.serversWithBackups || []);

    // If this is the first load, store the hash and don't refresh
    if (lastServerListHash === '') {
      setLastServerListHash(currentServerListHash);
      return;
    }

    // If the server list has changed, refresh only the server list data
    if (currentServerListHash !== lastServerListHash) {
      refreshServerListOnly().then(() => {
        setLastServerListHash(currentServerListHash);
        toast({
          title: t("Server List Updated"),
          description: t("New servers detected and added to the list"),
          duration: 3000
        });
      }).catch((error) => {
        console.error('Failed to refresh server list:', error);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, loading, lastServerListHash, refreshServerListOnly, toast]);

  // Check for server list changes when user navigates back to the settings page
  useEffect(() => {
    if (!config || loading) return;

    const handleVisibilityChange = async () => {
      // Only check when the page becomes visible (user navigated back)
      if (document.visibilityState === 'visible') {
        try {
          // Fetch fresh configuration to check for server changes
          const response = await authenticatedRequestWithRecovery('/api/configuration/unified');
          if (!response.ok) return;
          
          const freshConfig = await response.json();
          const freshServerListHash = createServerListHash(freshConfig.serversWithBackups || []);
          
          // If server list has changed, refresh only the server list data
          if (freshServerListHash !== lastServerListHash && lastServerListHash !== '') {
            await refreshServerListOnly();
            setLastServerListHash(freshServerListHash);
            toast({
              title: t("Server List Updated"),
              description: t("New servers detected and added to the list"),
              duration: 3000
            });
          }
        } catch (error) {
          console.error('Error during visibility change server list check:', error);
        }
      }
    };

    // Listen for visibility changes (when user navigates back to the page)
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Also listen for focus events (when user switches back to the browser tab)
    const handleFocus = async () => {
      try {
        // Fetch fresh configuration to check for server changes
        const response = await authenticatedRequestWithRecovery('/api/configuration/unified');
        if (!response.ok) return;
        
        const freshConfig = await response.json();
        const freshServerListHash = createServerListHash(freshConfig.serversWithBackups || []);
        
        // If server list has changed, refresh only the server list data
        if (freshServerListHash !== lastServerListHash && lastServerListHash !== '') {
          await refreshServerListOnly();
          setLastServerListHash(freshServerListHash);
          toast({
            title: t("Server List Updated"),
            description: t("New servers detected and added to the list"),
            duration: 3000
          });
        }
      } catch (error) {
        console.error('Error during focus server list check:', error);
      }
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, loading, lastServerListHash, refreshServerListOnly, toast]);

  useEffect(() => {
    // Check for section parameter in URL first
    const sectionParam = searchParams.get('tab') || searchParams.get('section');
    const validSections = ['notifications', 'monitoring', 'daily-summary', 'server', 'server-groups', 'ntfy', 'email', 'templates', 'users', 'audit', 'audit-retention', 'display', 'duplicati-versions', 'database-maintenance', 'application-logs', 'api-keys', 'ip-allowlist'];
    const adminOnlySections = ['server-groups', 'users', 'database-maintenance', 'audit-retention', 'application-logs', 'api-keys', 'ip-allowlist'];
    
    // Redirect non-admin users away from admin-only sections
    if (sectionParam && adminOnlySections.includes(sectionParam) && !currentUser?.isAdmin) {
      router.replace('/settings?tab=notifications', { scroll: false });
      setActiveSection('notifications');
      if (currentUser) {
        setUserLocalStorageItem('settings-active-section', currentUser.id, 'notifications');
      }
      return;
    }
    
    if (sectionParam && validSections.includes(sectionParam)) {
      setActiveSection(sectionParam);
      if (currentUser) {
        setUserLocalStorageItem('settings-active-section', currentUser.id, sectionParam);
      }
    } else {
      // Load the last selected section from localStorage if no URL parameter
      const savedSection = currentUser ? getUserLocalStorageItem('settings-active-section', currentUser.id) : null;
      if (savedSection && validSections.includes(savedSection)) {
        setActiveSection(savedSection);
        // Only update URL if it's different from what's in the URL
        if (sectionParam !== savedSection) {
          router.replace(`/settings?tab=${savedSection}`, { scroll: false });
        }
      } else {
        // Default to notifications
        setActiveSection('notifications');
        if (!sectionParam || sectionParam !== 'notifications') {
          router.replace('/settings?tab=notifications', { scroll: false });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSectionChange = (value: string) => {
    setActiveSection(value);
    if (currentUser) {
      setUserLocalStorageItem('settings-active-section', currentUser.id, value);
    }
    router.replace(`/settings?tab=${value}`, { scroll: false });
  };

  // Scroll to top when section changes
  useEffect(() => {
    // Use a timeout to ensure the DOM has updated with the new content
    const timeoutId = setTimeout(() => {
      // Scroll window/document to top (in case page itself is scrollable)
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      
      // Reset main content scroll (this is the main scrollable container with overflow-auto)
      if (mainContentRef.current) {
        mainContentRef.current.scrollTop = 0;
      }
    }, 10);

    return () => clearTimeout(timeoutId);
  }, [activeSection]);

  const toggleSidebar = () => {
    const newState = !isSidebarCollapsed;
    setIsSidebarCollapsed(newState);
    if (currentUser) {
      setUserLocalStorageItem('settings-sidebar-collapsed', currentUser.id, String(newState));
    }
    
    if (newState) {
      // Delay centering until labels finish collapsing (300ms)
      setTimeout(() => {
        setShouldCenterItems(true);
      }, 300);
    } else {
      // Immediately un-center when expanding
      setShouldCenterItems(false);
    }
  };

  // Sync shouldCenterItems with isSidebarCollapsed on mount
  useEffect(() => {
    setShouldCenterItems(isSidebarCollapsed);
  }, [isSidebarCollapsed]);

  // Helper function to validate email format (must contain '@')
  const isValidEmail = (email: string | undefined): boolean => {
    return email !== undefined && email.trim() !== '' && email.includes('@');
  };

  // Check if email configuration is valid (mirrors logic from EmailConfigurationForm)
  const isEmailConfigValid = () => {
    if (!config?.email) return false;
    
    const email = config.email;
    
    // Base requirements: host, mailto (valid email), port > 0
    const baseValid = email.host?.trim() !== '' &&
                      isValidEmail(email.mailto) &&
                      email.port > 0;
    
    if (!baseValid) return false;
    
    // If authentication is required, username and password are required
    if (email.requireAuth !== false) {
      return email.username?.trim() !== '' &&
             email.hasPassword === true;
    }
    
    // If authentication is not required, fromAddress is required
    return isValidEmail(email.fromAddress);
  };

  // Check if NTFY configuration is valid (mirrors logic from NtfyForm)
  const isNtfyConfigValid = () => {
    if (!config?.ntfy) return false;
    
    return config.ntfy.url?.trim() !== '' &&
           config.ntfy.topic?.trim() !== '';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="text-lg font-medium">{t("Loading configuration...")}</div>
        </div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="text-lg font-medium text-red-600">{t("No configuration available")}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background">
      {/* Main Content Area with Sidebar */}
      <div className="flex">
        {/* Sidebar */}
        <aside className={`${isSidebarCollapsed ? 'w-28' : 'w-80'} border-r border-border bg-background flex-shrink-0 fixed left-0 top-[88px] h-[calc(100vh-88px)] overflow-auto transition-all duration-300 z-40`} data-screenshot-target="settings-left-panel">
          {/* Sidebar Header */}
          <div className={`${isSidebarCollapsed ? 'px-2' : 'px-4'} py-4 border-b border-border sticky top-0 bg-background z-10 relative h-[73px] flex items-center`}>
            <div className={`flex items-center w-full gap-3 ${isSidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
              <div className={`flex items-center gap-3 min-w-0 ${isSidebarCollapsed ? 'justify-center' : ''}`}>
                <ColoredIcon icon={Settings} color="blue" size="md" />
                <h2 className={`text-lg font-semibold truncate whitespace-nowrap overflow-hidden transition-all duration-300 ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Settings")}</h2>
              </div>
              {!isSidebarCollapsed && (
                <button
                  onClick={toggleSidebar}
                  className="p-1.5 rounded-md hover:bg-accent transition-colors flex-shrink-0"
                  aria-label={t("Collapse sidebar")}
                >
                  <PanelLeftClose className="h-4 w-4" />
                </button>
              )}
            </div>
            {isSidebarCollapsed && (
              <button
                onClick={toggleSidebar}
                className="absolute top-1/2 -translate-y-1/2 right-2 p-1.5 rounded-md hover:bg-accent transition-colors flex-shrink-0"
                aria-label={t("Expand sidebar")}
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
          </div>
          
          <div className={`p-4 space-y-3 ${isSidebarCollapsed ? 'px-2' : 'px-4'}`}>
              {/* Notifications Group */}
              <div>
                <div className={`px-2 py-1 text-xs font-semibold text-muted-foreground whitespace-nowrap overflow-hidden transition-all duration-300 ${isSidebarCollapsed ? 'text-center max-w-full' : ''}`}>{t("Notifications")}</div>
                <div className="space-y-1">
                  <button
                    onClick={() => handleSectionChange('notifications')}
                    data-settings-tab="notifications"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'notifications'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("Backup Notifications") : undefined}
                  >
                    <Bell className="h-4 w-4 flex-shrink-0" />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'notifications' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Backup Notifications")}</span>
                  </button>
                  <button
                    onClick={() => handleSectionChange('monitoring')}
                    data-settings-tab="monitoring"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'monitoring'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("Backup Monitoring") : undefined}
                  >
                    <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'monitoring' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Backup Monitoring")}</span>
                  </button>
                  <button
                    onClick={() => handleSectionChange('daily-summary')}
                    data-settings-tab="daily-summary"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'daily-summary'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("Daily Summary") : undefined}
                  >
                    <CalendarClock className={`h-4 w-4 flex-shrink-0 ${config?.dailySummary?.enabled ? 'text-green-600' : ''}`} />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'daily-summary' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Daily Summary")}</span>
                  </button>
                  <button
                    onClick={() => handleSectionChange('templates')}
                    data-settings-tab="templates"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'templates'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("Templates") : undefined}
                  >
                    <FileText className="h-4 w-4 flex-shrink-0" />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'templates' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Templates")}</span>
                  </button>
                </div>
              </div>

              {/* Integrations Group */}
              <div>
                <div className={`px-2 py-1 text-xs font-semibold text-muted-foreground whitespace-nowrap overflow-hidden transition-all duration-300 ${isSidebarCollapsed ? 'text-center max-w-full' : ''}`}>{t("Integrations")}</div>
                <div className="space-y-1">
                  <button
                    onClick={() => handleSectionChange('ntfy')}
                    data-settings-tab="ntfy"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'ntfy'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("NTFY") : undefined}
                  >
                    <MessageSquare className={`h-4 w-4 flex-shrink-0 ${isNtfyConfigValid() ? 'text-green-600' : 'text-yellow-500'}`} />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'ntfy' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("NTFY")}</span>
                  </button>
                  <button
                    onClick={() => handleSectionChange('email')}
                    data-settings-tab="email"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'email'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("Email") : undefined}
                  >
                    <Mail className={`h-4 w-4 flex-shrink-0 ${isEmailConfigValid() ? 'text-green-600' : 'text-yellow-500'}`} />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'email' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Email")}</span>
                  </button>
                </div>
              </div>

              {/* System Group */}
              <div>
                <div className={`px-2 py-1 text-xs font-semibold text-muted-foreground whitespace-nowrap overflow-hidden transition-all duration-300 ${isSidebarCollapsed ? 'text-center max-w-full' : ''}`}>{t("System")}</div>
                <div className="space-y-1">
                  <button
                    onClick={() => handleSectionChange('server')}
                    data-settings-tab="server"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'server'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("Servers") : undefined}
                  >
                    <Server className="h-4 w-4 flex-shrink-0" />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'server' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Servers")}</span>
                  </button>
                  {currentUser?.isAdmin && (
                    <button
                      onClick={() => handleSectionChange('server-groups')}
                      data-settings-tab="server-groups"
                      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                        activeSection === 'server-groups'
                          ? 'bg-accent text-accent-foreground'
                          : 'hover:bg-accent/50'
                      }`}
                      title={isSidebarCollapsed ? t("Server Groups") : undefined}
                    >
                      <FolderTree className="h-4 w-4 flex-shrink-0" />
                      <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'server-groups' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Server Groups")}</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleSectionChange('display')}
                    data-settings-tab="display"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'display'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("Display Settings") : undefined}
                  >
                    <MonitorCog className="h-4 w-4 flex-shrink-0" />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'display' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Display Settings")}</span>
                  </button>
                  <button
                    onClick={() => handleSectionChange('duplicati-versions')}
                    data-settings-tab="duplicati-versions"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'duplicati-versions'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("Duplicati Versions") : undefined}
                  >
                    <GitCompare className="h-4 w-4 flex-shrink-0" />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'duplicati-versions' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Duplicati Versions")}</span>
                  </button>
                  {currentUser?.isAdmin && (
                    <button
                      onClick={() => handleSectionChange('database-maintenance')}
                      data-settings-tab="database-maintenance"
                      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                        activeSection === 'database-maintenance'
                          ? 'bg-accent text-accent-foreground'
                          : 'hover:bg-accent/50'
                      }`}
                      title={isSidebarCollapsed ? t("Database Maintenance") : undefined}
                    >
                      <Database className="h-4 w-4 flex-shrink-0" />
                      <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'database-maintenance' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Database Maintenance")}</span>
                    </button>
                  )}
                  {currentUser?.isAdmin && (
                    <button
                      onClick={() => handleSectionChange('api-keys')}
                      data-settings-tab="api-keys"
                      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                        activeSection === 'api-keys'
                          ? 'bg-accent text-accent-foreground'
                          : 'hover:bg-accent/50'
                      }`}
                      title={isSidebarCollapsed ? t("API Keys") : undefined}
                    >
                      <KeyRound className="h-4 w-4 flex-shrink-0" />
                      <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'api-keys' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("API Keys")}</span>
                    </button>
                  )}
                  {currentUser?.isAdmin && (
                    <button
                      onClick={() => handleSectionChange('ip-allowlist')}
                      data-settings-tab="ip-allowlist"
                      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                        activeSection === 'ip-allowlist'
                          ? 'bg-accent text-accent-foreground'
                          : 'hover:bg-accent/50'
                      }`}
                      title={isSidebarCollapsed ? t("IP Allowlist") : undefined}
                    >
                      <Shield className="h-4 w-4 flex-shrink-0" />
                      <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'ip-allowlist' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("IP Allowlist")}</span>
                    </button>
                  )}
                  {currentUser?.isAdmin && (
                    <button
                      onClick={() => handleSectionChange('users')}
                      data-settings-tab="users"
                      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                        activeSection === 'users'
                          ? 'bg-accent text-accent-foreground'
                          : 'hover:bg-accent/50'
                      }`}
                      title={isSidebarCollapsed ? t("Users") : undefined}
                    >
                      <Users className="h-4 w-4 flex-shrink-0" />
                      <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'users' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Users")}</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleSectionChange('audit')}
                    data-settings-tab="audit"
                    className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                      activeSection === 'audit'
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/50'
                    }`}
                    title={isSidebarCollapsed ? t("Audit Log") : undefined}
                  >
                    <ScrollText className="h-4 w-4 flex-shrink-0" />
                    <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'audit' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Audit Log")}</span>
                  </button>
                  {currentUser?.isAdmin && (
                    <button
                      onClick={() => handleSectionChange('audit-retention')}
                      data-settings-tab="audit-retention"
                      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                        activeSection === 'audit-retention'
                          ? 'bg-accent text-accent-foreground'
                          : 'hover:bg-accent/50'
                      }`}
                      title={isSidebarCollapsed ? t("Audit Log Retention") : undefined}
                    >
                      <Clock className="h-4 w-4 flex-shrink-0" />
                      <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'audit-retention' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Audit Log Retention")}</span>
                    </button>
                  )}
                  {currentUser?.isAdmin && (
                    <button
                      onClick={() => handleSectionChange('application-logs')}
                      data-settings-tab="application-logs"
                      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors min-h-[32px] ${shouldCenterItems ? 'justify-center px-2' : ''} ${
                        activeSection === 'application-logs'
                          ? 'bg-accent text-accent-foreground'
                          : 'hover:bg-accent/50'
                      }`}
                      title={isSidebarCollapsed ? t("Application Logs") : undefined}
                    >
                      <Terminal className="h-4 w-4 flex-shrink-0" />
                      <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${activeSection === 'application-logs' ? 'font-medium' : ''} ${isSidebarCollapsed ? 'max-w-0 opacity-0' : 'max-w-[240px] opacity-100'}`}>{t("Application Logs")}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Non-Admin User Notice - After all navigation items */}
              {!currentUser?.isAdmin && !isSidebarCollapsed && (
                <div className="mt-16 px-3">
                  <div className="rounded-md bg-muted/50 px-3 py-2 border border-border/50">
                    <p className="text-xs text-muted-foreground">
                      {t("Note: Settings are read-only. Some features like test notifications remain available.")}
                    </p>
                  </div>
                </div>
              )}
            </div>
        </aside>

        {/* Main Content */}
        <main ref={mainContentRef} className={`flex-1 overflow-auto ${isSidebarCollapsed ? 'ml-28' : 'ml-80'} transition-all duration-300`}>
            <div className="w-full px-6 py-4 space-y-6" data-settings-section={activeSection}>
              {/* Notifications Section */}
              {activeSection === 'notifications' && (
                <BackupNotificationsForm 
                  backupSettings={config.backupSettings || {}}
                />
              )}

              {/* Backup Monitoring Section */}
              {activeSection === 'monitoring' && (
                <BackupMonitoringForm 
                  backupSettings={config.backupSettings || {}}
                />
              )}

              {activeSection === 'daily-summary' && (
                <DailySummaryForm />
              )}

              {/* Server Settings Section */}
              {activeSection === 'server' && (
                <ServerSettingsForm 
                  serverAddresses={config.serverAddresses || []}
                />
              )}

              {activeSection === 'server-groups' && currentUser?.isAdmin && (
                <ServerGroupsSettings onChanged={() => refreshConfigSilently()} />
              )}

              {/* NTFY Section */}
              {activeSection === 'ntfy' && (
                <NtfyForm 
                  config={config.ntfy} 
                  onSave={async (ntfyConfig) => {
                    try {
                      const response = await authenticatedRequestWithRecovery('/api/configuration/notifications', {
                        method: 'POST',
                        body: JSON.stringify({ ntfy: ntfyConfig }),
                      });
                      if (!response.ok) {
                        if (response.status === 403) {
                          throw new Error('You do not have permission to modify this setting. Only administrators can change configurations.');
                        }
                        const errorData = await response.json().catch(() => ({ error: 'Failed to save NTFY config' }));
                        throw new Error(errorData.error || 'Failed to save NTFY config');
                      }
                      const result = await response.json();
                      toast({ title: 'Success', description: 'NTFY config saved successfully', duration: 2000 });
                      
                      // Refresh the configuration cache to reflect the changes
                      await refreshConfigSilently();
                      
                      return result;
                    } catch (error) {
                      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to save NTFY config', variant: 'destructive', duration: 3000 });
                      throw error;
                    }
                  }}
                />
              )}

              {/* Email Section */}
              {activeSection === 'email' && (
                <EmailConfigurationForm />
              )}

              {/* Templates Section */}
              {activeSection === 'templates' && (
                <NotificationTemplatesForm 
                  templates={config.templates || {}}
                  onSave={async (templates) => {
                    const response = await authenticatedRequestWithRecovery('/api/configuration/templates', {
                      method: 'POST',
                      body: JSON.stringify({ templates }),
                    });
                    if (!response.ok) {
                      if (response.status === 403) {
                        throw new Error('You do not have permission to modify this setting. Only administrators can change configurations.');
                      }
                      const errorData = await response.json().catch(() => ({ error: 'Failed to save notification templates' }));
                      throw new Error(errorData.error || 'Failed to save notification templates');
                    }
                    
                    // Refresh the configuration cache to reflect the changes
                    await refreshConfigSilently();
                  }}
                  onSendTest={async (template) => {
                    const response = await authenticatedRequestWithRecovery('/api/notifications/test', {
                      method: 'POST',
                      body: JSON.stringify({ 
                        type: 'template',
                        template,
                        ntfyConfig: config.ntfy 
                      }),
                    });

                    if (!response.ok) {
                      const errorData = await response.json();
                      throw new Error(errorData.error || 'Failed to send test notification');
                    }

                    // Show success message with channels used
                    const result = await response.json();
                    const channels = result.channels || ['NTFY'];
                    toast({ 
                      title: 'Test Sent Successfully', 
                      description: `Template test sent via ${channels.join(' and ')}`, 
                      duration: 3000 
                    });
                  }}
                />
              )}

              {activeSection === 'api-keys' && currentUser?.isAdmin && (
                <ApiKeysForm />
              )}

              {activeSection === 'ip-allowlist' && currentUser?.isAdmin && (
                <IpAllowlistForm />
              )}

              {/* Users Section (Admin only) */}
              {activeSection === 'users' && currentUser?.isAdmin && (
                <UserManagementForm currentUserId={currentUser.id} />
              )}

              {/* Audit Log Section */}
              {activeSection === 'audit' && (
                <AuditLogViewer currentUserId={currentUser?.id} isAdmin={currentUser?.isAdmin || false} />
              )}

              {/* Audit Log Retention Section (Admin only) */}
              {activeSection === 'audit-retention' && (
                <AuditLogRetentionForm isAdmin={currentUser?.isAdmin || false} />
              )}

              {/* Display Section */}
              {activeSection === 'display' && (
                <DisplaySettingsForm />
              )}

              {/* Duplicati Versions Section */}
              {activeSection === 'duplicati-versions' && (
                <DuplicatiVersionSettingsForm isAdmin={currentUser?.isAdmin || false} />
              )}

              {/* Database Maintenance Section (Admin only) */}
              {activeSection === 'database-maintenance' && currentUser?.isAdmin && (
                <DatabaseMaintenanceForm isAdmin={currentUser?.isAdmin || false} />
              )}

              {/* Application Logs Section (Admin only) */}
              {activeSection === 'application-logs' && currentUser?.isAdmin && (
                <ApplicationLogsViewer />
              )}
            </div>
        </main>
      </div>
    </div>
  );
}

