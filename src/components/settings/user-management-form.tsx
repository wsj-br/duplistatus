'use client';
import { useTranslation } from "react-i18next";
import { Fragment, useState, useEffect, useMemo, useCallback } from 'react';
import { useEffectiveFormatLocale, useRelativeTimeLocale } from '@/contexts/config-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SortableTableHead } from '@/components/ui/sortable-table-head';
import { SortConfig, createSortedArray, sortFunctions } from '@/lib/sort-utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/components/ui/use-toast';
import { authenticatedRequestWithRecovery } from '@/lib/client-session-csrf';
import { TogglePasswordInput } from '@/components/ui/toggle-password-input';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, KeyRound, Search, Copy, Check, X, UserCog, Server, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { formatRelativeTime } from '@/lib/utils';
import { formatDateTime } from '@/lib/date-format';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ColoredIcon } from '@/components/ui/colored-icon';
import { usePasswordPolicy, type PasswordPolicy } from '@/hooks/use-password-policy';
import { populatedServerGroups } from '@/lib/group-visibility';

function suggestResetPassword(policy: PasswordPolicy | null): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const special = '!@#$%^&*';
  const length = Math.max(policy?.minLength ?? 8, 12);
  const chars: string[] = [];
  const pick = (set: string) => set[Math.floor(Math.random() * set.length)];

  if (policy?.requireUppercase !== false) chars.push(pick(uppercase));
  if (policy?.requireLowercase !== false) chars.push(pick(lowercase));
  if (policy?.requireNumbers !== false) chars.push(pick(numbers));

  const all = uppercase + lowercase + numbers + special;
  while (chars.length < length) chars.push(pick(all));

  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = chars[i];
    chars[i] = chars[j];
    chars[j] = current;
  }

  return chars.join('');
}

interface ServerOption {
  id: string;
  name: string;
  alias: string;
  groupId?: string | null;
}

function serverLabel(server: ServerOption): string {
  return server.alias ? `${server.alias} (${server.name})` : server.name;
}

const serverAccessRowClass = 'bg-muted/40 hover:bg-muted/40 dark:bg-[#0D1525] dark:hover:bg-[#0D1525]';

function ServerAccessPicker({
  servers,
  selectedIds,
  onChange,
  disabled,
}: {
  servers: ServerOption[];
  selectedIds: Set<string>;
  onChange: (next: Set<string>) => void;
  disabled: boolean;
}) {
  const { t } = useTranslation();
  const [serverNameFilter, setServerNameFilter] = useState('');
  const filteredServers = useMemo(() => {
    const filterLower = serverNameFilter.trim().toLowerCase();
    if (!filterLower) {
      return servers;
    }
    return servers.filter((server) => {
      return server.name.toLowerCase().includes(filterLower)
        || server.alias.toLowerCase().includes(filterLower);
    });
  }, [servers, serverNameFilter]);
  const allFilteredSelected = filteredServers.length > 0 && filteredServers.every((server) => selectedIds.has(server.id));
  const someFilteredSelected = filteredServers.some((server) => selectedIds.has(server.id));

  const handleSelectAll = (checked: boolean) => {
    const next = new Set(selectedIds);
    for (const server of filteredServers) {
      if (checked) {
        next.add(server.id);
      } else {
        next.delete(server.id);
      }
    }
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Label htmlFor="server-access-filter" className="text-sm font-medium">{t("Filter by Server Name")}</Label>
        <div className="relative w-full max-w-[360px]">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="server-access-filter"
            type="text"
            placeholder={t("Filter by server name or alias...")}
            value={serverNameFilter}
            onChange={(event) => setServerNameFilter(event.target.value)}
            className="pl-8"
            disabled={disabled}
          />
          {serverNameFilter && (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
              onClick={() => setServerNameFilter('')}
              aria-label={t("Clear filter")}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      <div className="border rounded-md max-h-64 overflow-y-auto">
        <Table>
          <TableHeader className="sticky top-0 z-20 bg-muted border-b-2 border-border shadow-sm">
            <TableRow className="bg-muted">
              <th className="w-[40px] min-w-[40px] bg-muted pl-4 pr-0 py-3 text-left">
                <Checkbox
                  checked={allFilteredSelected}
                  onCheckedChange={(checked) => handleSelectAll(checked === true)}
                  disabled={disabled || filteredServers.length === 0}
                  title={someFilteredSelected && !allFilteredSelected ? t("Some servers selected - click to select all visible") : t("Select all visible servers")}
                />
              </th>
              <TableHead className="bg-muted">{t("Server")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredServers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="text-muted-foreground">
                  {t("No servers found")}
                </TableCell>
              </TableRow>
            ) : filteredServers.map((server) => (
              <TableRow key={server.id} className="border-l-4 border-l-blue-500">
                <TableCell className="pl-4">
                  <Checkbox
                    checked={selectedIds.has(server.id)}
                    onCheckedChange={(checked) => {
                      const next = new Set(selectedIds);
                      if (checked === true) {
                        next.add(server.id);
                      } else {
                        next.delete(server.id);
                      }
                      onChange(next);
                    }}
                    disabled={disabled}
                    aria-label={serverLabel(server)}
                  />
                </TableCell>
                <TableCell>{serverLabel(server)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

interface User {
  id: string;
  username: string;
  isAdmin: boolean;
  mustChangePassword: boolean;
  accessAllServers?: boolean;
  accessMode?: 'all' | 'servers' | 'group';
  accessGroupId?: string | null;
  accessGroupName?: string | null;
  serverIds?: string[];
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  isLocked: boolean;
}

interface UserManagementFormProps {
  currentUserId?: string;
}

export function UserManagementForm({ currentUserId }: UserManagementFormProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const effectiveLocale = useEffectiveFormatLocale();
  const relativeTimeLocale = useRelativeTimeLocale();
  const passwordPolicy = usePasswordPolicy();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ column: 'username', direction: 'asc' });
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [passwordResetDialogOpen, setPasswordResetDialogOpen] = useState(false);
  const [passwordResetFormOpen, setPasswordResetFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [tempPasswordRequiresChange, setTempPasswordRequiresChange] = useState(true);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [resetRequireChange, setResetRequireChange] = useState(true);
  const [showResetPassword, setShowResetPassword] = useState(true);
  const [resetPasswordEdited, setResetPasswordEdited] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);

  // Form state
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formIsAdmin, setFormIsAdmin] = useState(false);
  const [formRequirePasswordChange, setFormRequirePasswordChange] = useState(true);
  const [formAutoGeneratePassword, setFormAutoGeneratePassword] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [availableServers, setAvailableServers] = useState<ServerOption[]>([]);
  const [serversReady, setServersReady] = useState(false);
  const [serverAccessEditorUserId, setServerAccessEditorUserId] = useState<string | null>(null);
  const [draftServerIds, setDraftServerIds] = useState<Set<string>>(new Set());
  const [serverAccessSaving, setServerAccessSaving] = useState(false);
  const [accessEditorMode, setAccessEditorMode] = useState<'servers' | 'group'>('servers');
  const [draftGroupId, setDraftGroupId] = useState('');
  const [serverGroups, setServerGroups] = useState<Array<{ id: string; name: string; serverCount: number }>>([]);

  // Load users - wrapped in useCallback to avoid recreating on each render
  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await authenticatedRequestWithRecovery('/api/users');
      if (!response.ok) throw new Error('Failed to load users');
      const data = await response.json();
      setUsers(data.users || []);
    } catch (error) {
      console.error('Error loading users:', error);
      toast({
        title: t("Error"),
        description: t("Failed to load users"),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast, t]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    let cancelled = false;
    authenticatedRequestWithRecovery('/api/servers')
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Failed to load servers');
        }
        const data = await response.json() as ServerOption[];
        if (!cancelled) {
          setAvailableServers(Array.isArray(data) ? data : []);
          setServersReady(true);
        }
      })
      .catch((error) => {
        console.error('Error loading servers:', error);
        if (!cancelled) {
          setServersReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void authenticatedRequestWithRecovery('/api/server-groups')
      .then(async (response) => {
        if (!response.ok) {
          return;
        }
        const body = await response.json() as { groups?: Array<{ id: string; name: string; serverCount: number }> };
        if (!cancelled) {
          setServerGroups(body.groups ?? []);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const assignableGroups = populatedServerGroups(serverGroups);
  const groupsFor = (selectedId: string | null | undefined) => {
    if (selectedId && !assignableGroups.some((group) => group.id === selectedId)) {
      const current = serverGroups.find((group) => group.id === selectedId);
      return current ? [...assignableGroups, current] : assignableGroups;
    }
    return assignableGroups;
  };
  const groupMembers = (groupId: string | null | undefined) => availableServers.filter((server) => server.groupId === groupId);
  const renderGroupMembership = (groupId: string | null | undefined, count: number) => (
    <div className="space-y-2">
      <span className="text-sm text-muted-foreground">
        {t("{{count}} servers in this group now", { plurals: true, count })}
      </span>
      {groupMembers(groupId).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {groupMembers(groupId).map((server) => (
            <span key={server.id} className="rounded-md border border-border bg-background/80 px-2 py-1 text-sm dark:bg-white/5">
              {serverLabel(server)}
            </span>
          ))}
        </div>
      )}
    </div>
  );

  const accessModeOf = (account: User): 'all' | 'servers' | 'group' => {
    if (account.isAdmin || account.accessMode === 'all' || account.accessAllServers !== false) {
      return 'all';
    }
    if (account.accessMode === 'group' || account.accessGroupId) {
      return 'group';
    }
    return 'servers';
  };

  const openServerAccessEditor = (account: User, mode: 'servers' | 'group' = 'servers') => {
    setServerAccessEditorUserId(account.id);
    setAccessEditorMode(mode);
    setDraftServerIds(new Set(account.accessAllServers === false ? (account.serverIds ?? []) : []));
    setDraftGroupId(account.accessGroupId ?? serverGroups[0]?.id ?? '');
  };

  const saveServerAccess = async (
    account: User,
    accessAllServers: boolean,
    serverIds: string[],
    accessMode: 'all' | 'servers' | 'group' = accessAllServers ? 'all' : 'servers',
    accessGroupId: string | null = null
  ) => {
    setServerAccessSaving(true);
    try {
      const response = await authenticatedRequestWithRecovery(`/api/users/${account.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ accessAllServers, serverIds, accessMode, accessGroupId }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || t("Failed to update user"));
      }
      setServerAccessEditorUserId(null);
      await loadUsers();
    } catch (error) {
      toast({
        title: t("Error"),
        description: error instanceof Error ? error.message : t("Failed to update user"),
        variant: 'destructive',
      });
    } finally {
      setServerAccessSaving(false);
    }
  };

  const selectedServerLabels = (user: User) => {
    if (!serversReady) {
      return [];
    }
    return (user.serverIds ?? []).flatMap((serverId) => {
      const server = availableServers.find((item) => item.id === serverId);
      return server ? [{ id: serverId, label: serverLabel(server) }] : [];
    });
  };

  // Filter users by search term
  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort filtered users
  const sortedUsers = useMemo(() => {
    // Column configuration for sorting
    const columnConfig = {
      username: { type: 'text' as keyof typeof sortFunctions, path: 'username' },
      isAdmin: { type: 'boolean' as keyof typeof sortFunctions, path: 'isAdmin' },
      isLocked: { type: 'boolean' as keyof typeof sortFunctions, path: 'isLocked' },
      mustChangePassword: { type: 'boolean' as keyof typeof sortFunctions, path: 'mustChangePassword' },
      lastLoginAt: { type: 'date' as keyof typeof sortFunctions, path: 'lastLoginAt' },
      createdAt: { type: 'date' as keyof typeof sortFunctions, path: 'createdAt' },
      updatedAt: { type: 'date' as keyof typeof sortFunctions, path: 'updatedAt' },
    };
    return createSortedArray(filteredUsers, sortConfig, columnConfig);
  }, [filteredUsers, sortConfig]);

  // Check if a specific user is the last admin
  const isUserLastAdmin = useCallback((userId: string) => {
    const adminUsers = users.filter(u => u.isAdmin);
    return adminUsers.length === 1 && adminUsers[0].id === userId;
  }, [users]);

  // Handle sort
  const handleSort = (column: string) => {
    setSortConfig(prev => {
      if (prev.column === column) {
        return {
          column,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      // For date columns, default to descending (newer first)
      const dateColumns = ['lastLoginAt', 'createdAt', 'updatedAt'];
      return {
        column,
        direction: dateColumns.includes(column) ? 'desc' : 'asc',
      };
    });
  };

  // Real-time password validation for create form
  const passwordRequirements = useMemo(() => {
    if (formAutoGeneratePassword) {
      return {
        minLength: true,
        hasUppercase: true,
        hasLowercase: true,
        hasNumber: true,
      };
    }
    
    // Use policy if available, otherwise fallback to defaults
    const minLength = passwordPolicy?.minLength ?? 8;
    const requireUppercase = passwordPolicy?.requireUppercase ?? true;
    const requireLowercase = passwordPolicy?.requireLowercase ?? true;
    const requireNumbers = passwordPolicy?.requireNumbers ?? true;
    
    return {
      minLength: formPassword.length >= minLength,
      hasUppercase: !requireUppercase || /[A-Z]/.test(formPassword),
      hasLowercase: !requireLowercase || /[a-z]/.test(formPassword),
      hasNumber: !requireNumbers || /[0-9]/.test(formPassword),
    };
  }, [formPassword, formAutoGeneratePassword, passwordPolicy]);

  const isPasswordValid = useMemo(() => {
    if (formAutoGeneratePassword) return true;
    if (!passwordPolicy) {
      // Wait for policy to load
      return false;
    }
    return (
      passwordRequirements.minLength &&
      passwordRequirements.hasUppercase &&
      passwordRequirements.hasLowercase &&
      passwordRequirements.hasNumber
    );
  }, [passwordRequirements, formAutoGeneratePassword, passwordPolicy]);

  const resetPasswordRequirements = useMemo(() => {
    const minLength = passwordPolicy?.minLength ?? 8;
    const requireUppercase = passwordPolicy?.requireUppercase ?? true;
    const requireLowercase = passwordPolicy?.requireLowercase ?? true;
    const requireNumbers = passwordPolicy?.requireNumbers ?? true;

    return {
      minLength: resetPasswordValue.length >= minLength,
      hasUppercase: !requireUppercase || /[A-Z]/.test(resetPasswordValue),
      hasLowercase: !requireLowercase || /[a-z]/.test(resetPasswordValue),
      hasNumber: !requireNumbers || /[0-9]/.test(resetPasswordValue),
    };
  }, [resetPasswordValue, passwordPolicy]);

  const isResetPasswordValid = useMemo(() => {
    if (!passwordPolicy) return false;
    return (
      resetPasswordRequirements.minLength &&
      resetPasswordRequirements.hasUppercase &&
      resetPasswordRequirements.hasLowercase &&
      resetPasswordRequirements.hasNumber
    );
  }, [resetPasswordRequirements, passwordPolicy]);

  // Password requirement labels
  const passwordRequirementLabels = useMemo(() => {
    if (!passwordPolicy) return null;
    return {
      minLength: t("At least {{minLength}} characters long", { minLength: passwordPolicy.minLength ?? 8 }),
      uppercase: t("Contains at least one uppercase letter (A-Z)"),
      lowercase: t("Contains at least one lowercase letter (a-z)"),
      number: t("Contains at least one number (0-9)"),
    };
  }, [passwordPolicy, t]);

  // Requirement item component (defined inside to avoid recreation warnings)
  const RequirementItem = useCallback(({ met, label }: { met: boolean; label: string }) => (
    <div className="flex items-center gap-2 text-sm">
      {met ? (
        <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
      ) : (
        <X className="h-4 w-4 text-muted-foreground" />
      )}
      <span className={met ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}>
        {label}
      </span>
    </div>
  ), []);

  // Check if form is valid for submission
  const isCreateFormValid = useMemo(() => {
    if (!formUsername.trim()) return false;
    if (!formAutoGeneratePassword && !isPasswordValid) return false;
    return true;
  }, [formUsername, formAutoGeneratePassword, isPasswordValid]);

  // Handle create user
  const handleCreate = async () => {
    if (!formUsername.trim()) {
      toast({
        title: t("Error"),
        description: t("Username is required"),
        variant: 'destructive',
      });
      return;
    }

    if (!formAutoGeneratePassword && !formPassword.trim()) {
      toast({
        title: t("Error"),
        description: t("Password is required when not auto-generating"),
        variant: 'destructive',
      });
      return;
    }

    setFormLoading(true);
    try {
      const response = await authenticatedRequestWithRecovery('/api/users', {
        method: 'POST',
        body: JSON.stringify({
          username: formUsername.trim(),
          password: formAutoGeneratePassword ? undefined : formPassword,
          isAdmin: formIsAdmin,
          requirePasswordChange: formRequirePasswordChange,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create user');
      }

      const data = await response.json();
      
      // Show temporary password if generated
      if (data.temporaryPassword) {
        setTempPassword(data.temporaryPassword);
        setTempPasswordRequiresChange(data.user?.mustChangePassword !== false);
        setPasswordResetDialogOpen(true);
      } else {
        toast({
          title: 'Success',
          description: 'User created successfully',
        });
        setCreateDialogOpen(false);
        resetForm();
        loadUsers();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create user',
        variant: 'destructive',
      });
    } finally {
      setFormLoading(false);
    }
  };

  // Handle update user
  const handleUpdate = async () => {
    if (!selectedUser) return;

    setFormLoading(true);
    try {
      const response = await authenticatedRequestWithRecovery(`/api/users/${selectedUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          username: formUsername.trim() !== selectedUser.username ? formUsername.trim() : undefined,
          isAdmin: formIsAdmin !== selectedUser.isAdmin ? formIsAdmin : undefined,
          requirePasswordChange: formRequirePasswordChange !== selectedUser.mustChangePassword ? formRequirePasswordChange : undefined,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || t("Failed to update user"));
      }

      toast({
        title: t("Success"),
        description: t("User updated successfully"),
      });
      setEditDialogOpen(false);
      resetForm();
      loadUsers();
    } catch (error) {
      toast({
        title: t("Error"),
        description: error instanceof Error ? error.message : t("Failed to update user"),
        variant: 'destructive',
      });
    } finally {
      setFormLoading(false);
    }
  };

  // Handle delete user
  const handleDelete = async () => {
    if (!selectedUser) return;

    setFormLoading(true);
    try {
      const response = await authenticatedRequestWithRecovery(`/api/users/${selectedUser.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete user');
      }

      toast({
        title: 'Success',
        description: 'User deleted successfully',
      });
      setDeleteDialogOpen(false);
      resetForm();
      loadUsers();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete user',
        variant: 'destructive',
      });
    } finally {
      setFormLoading(false);
    }
  };

  const openPasswordResetDialog = (user: User) => {
    setSelectedUser(user);
    setResetPasswordValue(suggestResetPassword(passwordPolicy));
    setResetRequireChange(true);
    setShowResetPassword(true);
    setResetPasswordEdited(false);
    setCopiedPassword(false);
    setPasswordResetFormOpen(true);
  };

  // Handle password reset
  const handlePasswordReset = async () => {
    if (!selectedUser) return;

    if (!resetPasswordValue) {
      toast({
        title: t("Error"),
        description: t("Password is required"),
        variant: 'destructive',
      });
      return;
    }

    setFormLoading(true);
    try {
      const response = await authenticatedRequestWithRecovery(`/api/users/${selectedUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          resetPassword: true,
          password: resetPasswordValue,
          requirePasswordChange: resetRequireChange,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || t("Failed to reset password"));
      }

      await response.json();
      setPasswordResetFormOpen(false);
      setResetPasswordValue('');
      loadUsers();
      toast({
        title: t("Success"),
        description: t("Password updated successfully"),
      });
    } catch (error) {
      toast({
        title: t("Error"),
        description: error instanceof Error ? error.message : t("Failed to reset password"),
        variant: 'destructive',
      });
    } finally {
      setFormLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormUsername('');
    setFormPassword('');
    setFormIsAdmin(false);
    setFormRequirePasswordChange(true);
    setFormAutoGeneratePassword(true);
    setSelectedUser(null);
    setTempPassword(null);
  };

  // Open edit dialog
  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setFormUsername(user.username);
    setFormIsAdmin(user.isAdmin);
    setFormRequirePasswordChange(user.mustChangePassword);
    setFormAutoGeneratePassword(false);
    setEditDialogOpen(true);
  };

  // Open delete dialog
  const openDeleteDialog = (user: User) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };

  // Copy password to clipboard
  const copyPassword = async () => {
    if (tempPassword) {
      await navigator.clipboard.writeText(tempPassword);
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    }
  };

  return (
    <div className="space-y-6" data-screenshot-target="settings-content-card">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ColoredIcon icon={UserCog} color="blue" size="md" />
            {t("User Management")}
          </CardTitle>
          <CardDescription>
            {t("Manage application users and permissions")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("Search users...")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Button variant="gradient"  onClick={() => {
              resetForm();
              setCreateDialogOpen(true);
            }}>
              <Plus className="h-4 w-4 mr-2" />
              {t("Add User")}
            </Button>
          </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading users...</div>
      ) : sortedUsers.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          {searchTerm ? 'No users found matching your search' : 'No users found'}
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block border rounded-md">
            <Table>
            <TableHeader className="sticky top-0 z-20 bg-muted border-b-2 border-border shadow-sm">
              <TableRow className="bg-muted">
                <SortableTableHead 
                  column="username" 
                  sortConfig={sortConfig} 
                  onSort={handleSort}
                  className="bg-muted"
                >
                  {t("Username")}
                </SortableTableHead>
                <SortableTableHead 
                  column="isAdmin" 
                  sortConfig={sortConfig} 
                  onSort={handleSort}
                  className="bg-muted"
                >
                  {t("Role")}
                </SortableTableHead>
                <TableHead className="bg-muted">{t("Server access")}</TableHead>
                <SortableTableHead 
                  column="lastLoginAt" 
                  sortConfig={sortConfig} 
                  onSort={handleSort}
                  className="bg-muted"
                >
                  {t("Last Login")}
                </SortableTableHead>
                <SortableTableHead 
                  column="updatedAt" 
                  sortConfig={sortConfig} 
                  onSort={handleSort}
                  className="bg-muted"
                >
                  {t("Last Update")}
                </SortableTableHead>
                <SortableTableHead 
                  column="createdAt" 
                  sortConfig={sortConfig} 
                  onSort={handleSort}
                  className="bg-muted"
                >
                  {t("Created")}
                </SortableTableHead>
                <SortableTableHead 
                  column="isLocked" 
                  sortConfig={sortConfig} 
                  onSort={handleSort}
                  className="bg-muted"
                >
                  {t("Status")}
                </SortableTableHead>
                <TableHead className="bg-muted">{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedUsers.map((user) => {
                const mode = accessModeOf(user);
                const showServerAccess = !user.isAdmin && (mode !== 'all' || serverAccessEditorUserId === user.id);
                return (
                <Fragment key={user.id}>
                <TableRow>
                  <TableCell className="font-medium">{user.username}</TableCell>
                  <TableCell>
                    {user.isAdmin ? (
                      <span className="px-2 py-1 rounded-full text-xs bg-blue-500/20 text-blue-600 dark:text-blue-400">
                        {t("Admin")}
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground">
                        {t("User")}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                          <Select
                            value={user.isAdmin ? 'all' : (serverAccessEditorUserId === user.id ? accessEditorMode : mode)}
                      onValueChange={(value) => {
                        if (value === 'all') {
                          setServerAccessEditorUserId(null);
                          void saveServerAccess(user, true, [], 'all', null);
                        } else if (value === 'servers') {
                          openServerAccessEditor(user, 'servers');
                        } else {
                          openServerAccessEditor(user, 'group');
                        }
                      }}
                      disabled={user.isAdmin || serverAccessSaving}
                    >
                      <SelectTrigger className="h-8 w-[9.5rem]" aria-label={t("Server access")}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("All servers")}</SelectItem>
                        <SelectItem value="servers">{t("Selected servers")}</SelectItem>
                        {(assignableGroups.length > 0 || accessModeOf(user) === 'group') && (
                          <SelectItem value="group">{t("One group")}</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    {user.lastLoginAt ? (
                      <>
                        <div>{formatDateTime(user.lastLoginAt, effectiveLocale)}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatRelativeTime(user.lastLoginAt, undefined, relativeTimeLocale)}
                        </div>
                      </>
                    ) : (
                      <span className="text-muted-foreground">{t("Never")}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div>{formatDateTime(user.updatedAt, effectiveLocale)}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatRelativeTime(user.updatedAt, undefined, relativeTimeLocale)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>{formatDateTime(user.createdAt, effectiveLocale)}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatRelativeTime(user.createdAt, undefined, relativeTimeLocale)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.isLocked ? (
                      <span className="text-red-600 dark:text-red-400">{t("Locked")}</span>
                    ) : user.mustChangePassword ? (
                      <span className="text-yellow-600 dark:text-yellow-400">{t("Must Change Password")}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(user)}
                        title={t("Edit user")}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openPasswordResetDialog(user)}
                        title={t("Reset password")}
                      >
                        <KeyRound className="h-4 w-4" />
                      </Button>
                      {user.id !== currentUserId && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openDeleteDialog(user)}
                          title={
                            isUserLastAdmin(user.id) 
                              ? t("Cannot delete the last admin account")
                              : user.isAdmin 
                              ? t("Delete admin user (warning: this is an admin account)")
                              : t("Delete user")
                          }
                          className={
                            isUserLastAdmin(user.id)
                              ? "text-muted-foreground hover:text-muted-foreground cursor-not-allowed opacity-50"
                              : user.isAdmin
                              ? "text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300"
                              : "text-destructive hover:text-destructive"
                          }
                          disabled={isUserLastAdmin(user.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
                {showServerAccess && serversReady && (
                  <TableRow className={serverAccessRowClass}>
                    <TableCell colSpan={8} className={serverAccessRowClass}>
                      {serverAccessEditorUserId === user.id ? (
                        <div className="space-y-3 py-2">
                          {accessEditorMode === 'group' ? (
                            <div className="space-y-2">
                              <Label>{t("One group")}</Label>
                              <Select value={draftGroupId} onValueChange={setDraftGroupId}>
                                <SelectTrigger aria-label={t("Server group")}>
                                  <SelectValue placeholder={t("Choose a group")} />
                                </SelectTrigger>
                                <SelectContent>
                                  {groupsFor(draftGroupId).map((group) => (
                                    <SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <p className="text-xs text-muted-foreground">
                                {t("Future servers added to this group become visible automatically. Moving a server out hides it on the next request.")}
                              </p>
                              {renderGroupMembership(draftGroupId, serverGroups.find((group) => group.id === draftGroupId)?.serverCount ?? 0)}
                            </div>
                          ) : (
                          <ServerAccessPicker
                            servers={availableServers}
                            selectedIds={draftServerIds}
                            onChange={setDraftServerIds}
                            disabled={serverAccessSaving}
                          />
                          )}
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setServerAccessEditorUserId(null)}
                              disabled={serverAccessSaving}
                            >
                              {t("Cancel")}
                            </Button>
                            <Button
                              variant="gradient"
                              size="sm"
                              onClick={() => void (accessEditorMode === 'group'
                                ? saveServerAccess(user, false, [], 'group', draftGroupId)
                                : saveServerAccess(user, false, [...draftServerIds], 'servers', null))}
                              disabled={serverAccessSaving || (accessEditorMode === 'group' && draftGroupId === '')}
                            >
                              {serverAccessSaving ? t("Saving...") : t("Save Changes")}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3 py-2">
                          <div className="space-y-2">
                            <div>
                              <div className="flex items-center gap-2 text-sm font-medium">
                                <Server className="h-4 w-4" />
                                {accessModeOf(user) === 'group'
                                  ? t('Group: {{groupName}}', { groupName: serverGroups.find((group) => group.id === user.accessGroupId)?.name ?? t('Unavailable') })
                                  : t("Visible servers")}
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                    </TooltipTrigger>
                                    <TooltipContent side="top" className="max-w-sm">
                                      <p>{accessModeOf(user) === 'group'
                                        ? t("Future servers added to this group become visible automatically. Moving a server out hides it on the next request.")
                                        : t("Servers added later stay hidden until they are selected. Click on the button on the right to edit the server list.")}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {accessModeOf(user) === 'group' ? (
                                renderGroupMembership(user.accessGroupId, serverGroups.find((group) => group.id === user.accessGroupId)?.serverCount ?? 0)
                              ) : selectedServerLabels(user).length === 0 ? (
                                <span className="text-sm text-muted-foreground">{t("No servers")}</span>
                              ) : selectedServerLabels(user).map((server) => (
                                <span key={server.id} className="rounded-md border border-border bg-background/80 px-2 py-1 text-sm dark:bg-white/5">
                                  {server.label}
                                </span>
                              ))}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openServerAccessEditor(user, accessModeOf(user) === 'group' ? 'group' : 'servers')}
                            title={t("Edit servers")}
                            disabled={serverAccessSaving}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                )}
                </Fragment>
              );
              })}
            </TableBody>
          </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {sortedUsers.map((user) => (
              <Card key={user.id} className="p-4">
                <CardContent className="p-0 space-y-3">
                  {/* Header with Username and Role */}
                  <div className="flex items-center justify-between border-b pb-2">
                    <div className="flex-1">
                      <div className="font-medium text-base">{user.username}</div>
                      <div className="mt-1">
                        {user.isAdmin ? (
                          <span className="px-2 py-1 rounded-full text-xs bg-blue-500/20 text-blue-600 dark:text-blue-400">
                            Admin
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground">
                            User
                          </span>
                        )}
                        <div className="mt-2">
                          <Select
                            value={user.isAdmin ? 'all' : (serverAccessEditorUserId === user.id ? accessEditorMode : accessModeOf(user))}
                            onValueChange={(value) => {
                              if (value === 'all') {
                                setServerAccessEditorUserId(null);
                                void saveServerAccess(user, true, [], 'all', null);
                              } else if (value === 'servers') {
                                openServerAccessEditor(user, 'servers');
                              } else {
                                openServerAccessEditor(user, 'group');
                              }
                            }}
                            disabled={user.isAdmin || serverAccessSaving}
                          >
                            <SelectTrigger className="h-8 w-[9.5rem]" aria-label={t("Server access")}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">{t("All servers")}</SelectItem>
                              <SelectItem value="servers">{t("Selected servers")}</SelectItem>
                              {(assignableGroups.length > 0 || accessModeOf(user) === 'group') && (
                          <SelectItem value="group">{t("One group")}</SelectItem>
                        )}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(user)}
                        title={t("Edit user")}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openPasswordResetDialog(user)}
                        title={t("Reset password")}
                      >
                        <KeyRound className="h-4 w-4" />
                      </Button>
                      {user.id !== currentUserId && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openDeleteDialog(user)}
                          title={
                            isUserLastAdmin(user.id) 
                              ? t("Cannot delete the last admin account")
                              : user.isAdmin 
                              ? t("Delete admin user (warning: this is an admin account)")
                              : t("Delete user")
                          }
                          className={
                            isUserLastAdmin(user.id)
                              ? "text-muted-foreground hover:text-muted-foreground cursor-not-allowed opacity-50"
                              : user.isAdmin
                              ? "text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300"
                              : "text-destructive hover:text-destructive"
                          }
                          disabled={isUserLastAdmin(user.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* User Information Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* Last Login */}
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Last Login</Label>
                      <div className="text-sm">
                        {user.lastLoginAt ? (
                          <>
                            <div>{formatDateTime(user.lastLoginAt, effectiveLocale)}</div>
                            <div className="text-xs text-muted-foreground">
                              {formatRelativeTime(user.lastLoginAt, undefined, relativeTimeLocale)}
                            </div>
                          </>
                        ) : (
                          <span className="text-muted-foreground">Never</span>
                        )}
                      </div>
                    </div>

                    {/* Last Update */}
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Last Update</Label>
                      <div className="text-sm">
                        <div>{formatDateTime(user.updatedAt, effectiveLocale)}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatRelativeTime(user.updatedAt, undefined, relativeTimeLocale)}
                        </div>
                      </div>
                    </div>

                    {/* Created */}
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Created</Label>
                      <div className="text-sm">
                        <div>{formatDateTime(user.createdAt, effectiveLocale)}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatRelativeTime(user.createdAt, undefined, relativeTimeLocale)}
                        </div>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Status</Label>
                      <div className="text-sm">
                        {user.isLocked ? (
                          <span className="text-red-600 dark:text-red-400">Locked</span>
                        ) : user.mustChangePassword ? (
                          <span className="text-yellow-600 dark:text-yellow-400">Must Change Password</span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {!user.isAdmin && serversReady && (accessModeOf(user) !== 'all' || serverAccessEditorUserId === user.id) && (
                    <div className={`border-t pt-3 ${serverAccessRowClass}`}>
                      {serverAccessEditorUserId === user.id ? (
                        <div className="space-y-3">
                          {accessEditorMode === 'group' ? (
                            <div className="space-y-2">
                              <Select value={draftGroupId} onValueChange={setDraftGroupId}>
                                <SelectTrigger aria-label={t("Server group")}>
                                  <SelectValue placeholder={t("Choose a group")} />
                                </SelectTrigger>
                                <SelectContent>
                                  {groupsFor(draftGroupId).map((group) => (
                                    <SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <p className="text-xs text-muted-foreground">
                                {t("Future servers added to this group become visible automatically. Moving a server out hides it on the next request.")}
                              </p>
                              {renderGroupMembership(draftGroupId, serverGroups.find((group) => group.id === draftGroupId)?.serverCount ?? 0)}
                            </div>
                          ) : (
                          <ServerAccessPicker
                            servers={availableServers}
                            selectedIds={draftServerIds}
                            onChange={setDraftServerIds}
                            disabled={serverAccessSaving}
                          />
                          )}
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => setServerAccessEditorUserId(null)} disabled={serverAccessSaving}>
                              {t("Cancel")}
                            </Button>
                            <Button variant="gradient" size="sm" onClick={() => void (accessEditorMode === 'group'
                              ? saveServerAccess(user, false, [], 'group', draftGroupId)
                              : saveServerAccess(user, false, [...draftServerIds], 'servers', null))} disabled={serverAccessSaving || (accessEditorMode === 'group' && draftGroupId === '')}>
                              {serverAccessSaving ? t("Saving...") : t("Save Changes")}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-2">
                            <div>
                              <div className="flex items-center gap-2 text-sm font-medium">
                                <Server className="h-4 w-4" />
                                {accessModeOf(user) === 'group'
                                  ? t('Group: {{groupName}}', { groupName: serverGroups.find((group) => group.id === user.accessGroupId)?.name ?? t('Unavailable') })
                                  : t("Visible servers")}
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                    </TooltipTrigger>
                                    <TooltipContent side="top" className="max-w-sm">
                                      <p>{accessModeOf(user) === 'group'
                                        ? t("Future servers added to this group become visible automatically. Moving a server out hides it on the next request.")
                                        : t("Each entry is the alias followed by the server name. Servers added later stay hidden until they are selected.")}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {accessModeOf(user) === 'group' ? (
                                renderGroupMembership(user.accessGroupId, serverGroups.find((group) => group.id === user.accessGroupId)?.serverCount ?? 0)
                              ) : selectedServerLabels(user).length === 0 ? (
                                <span className="text-sm text-muted-foreground">{t("No servers")}</span>
                              ) : selectedServerLabels(user).map((server) => (
                                <span key={server.id} className="rounded-md border border-border bg-background/80 px-2 py-1 text-sm dark:bg-white/5">
                                  {server.label}
                                </span>
                              ))}
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => openServerAccessEditor(user, accessModeOf(user) === 'group' ? 'group' : 'servers')} title={t("Edit servers")} disabled={serverAccessSaving}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
        </CardContent>
      </Card>

      {/* Create User Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("Create New User")}</DialogTitle>
            <DialogDescription>
              {t("Create a new user account. You can auto-generate a secure password or set a custom one.")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="create-username">{t("Username")}</Label>
              <Input
                id="create-username"
                value={formUsername}
                onChange={(e) => setFormUsername(e.target.value)}
                placeholder={t("Enter username")}
                disabled={formLoading}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="auto-generate"
                  checked={formAutoGeneratePassword}
                  onCheckedChange={(checked) => {
                    setFormAutoGeneratePassword(checked === true);
                    if (checked === true) {
                      setFormPassword(''); // Clear password when enabling auto-generate
                    }
                  }}
                  disabled={formLoading}
                />
                <Label htmlFor="auto-generate" className="cursor-pointer">
                  {t("Auto-generate secure password")}
                </Label>
              </div>
              {!formAutoGeneratePassword && (
                <div className="space-y-2">
                  <TogglePasswordInput
                    id="create-password"
                    value={formPassword}
                    onChange={setFormPassword}
                    placeholder={t("Enter password")}
                    disabled={formLoading}
                  />
                  <div className="space-y-2 rounded-md bg-muted p-3">
                    <div className="text-sm font-semibold mb-2">{t("Password Requirements:")}</div>
                    <div className="space-y-1.5">
                      {passwordPolicy && passwordRequirementLabels && (
                        <>
                          <RequirementItem 
                            met={passwordRequirements.minLength} 
                            label={passwordRequirementLabels.minLength}
                          />
                          {passwordPolicy.requireUppercase && (
                            <RequirementItem 
                              met={passwordRequirements.hasUppercase} 
                              label={passwordRequirementLabels.uppercase}
                            />
                          )}
                          {passwordPolicy.requireLowercase && (
                            <RequirementItem 
                              met={passwordRequirements.hasLowercase} 
                              label={passwordRequirementLabels.lowercase}
                            />
                          )}
                          {passwordPolicy.requireNumbers && (
                            <RequirementItem 
                              met={passwordRequirements.hasNumber} 
                              label={passwordRequirementLabels.number}
                            />
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="create-is-admin"
                  checked={formIsAdmin}
                  onCheckedChange={(checked) => setFormIsAdmin(checked === true)}
                  disabled={formLoading}
                />
                <Label htmlFor="create-is-admin" className="cursor-pointer">
                  {t("Admin user")}
                </Label>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="create-require-password-change"
                  checked={formRequirePasswordChange}
                  onCheckedChange={(checked) => setFormRequirePasswordChange(checked === true)}
                  disabled={formLoading}
                />
                <Label htmlFor="create-require-password-change" className="cursor-pointer">
                  {t("Require password change on first login")}
                </Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setCreateDialogOpen(false);
              resetForm();
            }} disabled={formLoading}>
              {t("Cancel")}
            </Button>
            <Button variant="gradient" onClick={handleCreate} disabled={formLoading || !isCreateFormValid}>
              {formLoading ? t("Creating...") : t("Create User")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information. Use the password reset button to change the password.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-username">Username</Label>
              <Input
                id="edit-username"
                value={formUsername}
                onChange={(e) => setFormUsername(e.target.value)}
                placeholder="Enter username"
                disabled={formLoading}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="edit-is-admin"
                  checked={formIsAdmin}
                  onCheckedChange={(checked) => setFormIsAdmin(checked === true)}
                  disabled={formLoading}
                />
                <Label htmlFor="edit-is-admin" className="cursor-pointer">
                  Admin user
                </Label>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="edit-require-password-change"
                  checked={formRequirePasswordChange}
                  onCheckedChange={(checked) => setFormRequirePasswordChange(checked === true)}
                  disabled={formLoading}
                />
                <Label htmlFor="edit-require-password-change" className="cursor-pointer">
                  Require password change on next login
                </Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setEditDialogOpen(false);
              resetForm();
            }} disabled={formLoading}>
              Cancel
            </Button>
            <Button variant="gradient" onClick={handleUpdate} disabled={formLoading}>
              {formLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Delete User")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("Are you sure you want to delete user {{username}}? This action cannot be undone.", {
                username: selectedUser?.username ?? "",
              })}
              {selectedUser?.isAdmin && (
                <span className="block mt-2 text-yellow-600 dark:text-yellow-400">
                  {t("Warning: This is an admin user.")}
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={formLoading}>{t("Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={formLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {formLoading ? t("Deleting...") : t("Delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Password Reset Form Dialog */}
      <Dialog open={passwordResetFormOpen} onOpenChange={setPasswordResetFormOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("Reset password")}</DialogTitle>
            <DialogDescription>
              {selectedUser
                ? t("A suggested password for {{username}} is filled in below. Edit it if you want, and copy it before resetting.", { username: selectedUser.username })
                : t("A suggested password is filled in below. Edit it if you want, and copy it before resetting.")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reset-password">{t("Password")}</Label>
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <TogglePasswordInput
                    id="reset-password"
                    value={resetPasswordValue}
                    onChange={(value) => {
                      setResetPasswordValue(value);
                      if (!resetPasswordEdited) {
                        setResetPasswordEdited(true);
                        setShowResetPassword(false);
                      }
                    }}
                    showPassword={showResetPassword}
                    onTogglePassword={() => setShowResetPassword((visible) => !visible)}
                    disabled={formLoading}
                    className="font-mono"
                  />
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={async () => {
                    if (!resetPasswordValue) return;
                    await navigator.clipboard.writeText(resetPasswordValue);
                    setCopiedPassword(true);
                    setTimeout(() => setCopiedPassword(false), 2000);
                  }}
                  title={t("Copy password")}
                  disabled={formLoading || !resetPasswordValue}
                >
                  {copiedPassword ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="space-y-2 rounded-md bg-muted p-3">
                <div className="text-sm font-semibold mb-2">{t("Password Requirements:")}</div>
                <div className="space-y-1.5">
                  {passwordPolicy && passwordRequirementLabels && (
                    <>
                      <RequirementItem
                        met={resetPasswordRequirements.minLength}
                        label={passwordRequirementLabels.minLength}
                      />
                      {passwordPolicy.requireUppercase && (
                        <RequirementItem
                          met={resetPasswordRequirements.hasUppercase}
                          label={passwordRequirementLabels.uppercase}
                        />
                      )}
                      {passwordPolicy.requireLowercase && (
                        <RequirementItem
                          met={resetPasswordRequirements.hasLowercase}
                          label={passwordRequirementLabels.lowercase}
                        />
                      )}
                      {passwordPolicy.requireNumbers && (
                        <RequirementItem
                          met={resetPasswordRequirements.hasNumber}
                          label={passwordRequirementLabels.number}
                        />
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="reset-require-password-change"
                  checked={resetRequireChange}
                  onCheckedChange={(checked) => setResetRequireChange(checked === true)}
                  disabled={formLoading}
                />
                <Label htmlFor="reset-require-password-change" className="cursor-pointer">
                  {t("Require password change on next login")}
                </Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setPasswordResetFormOpen(false);
                setResetPasswordValue('');
              }}
              disabled={formLoading}
            >
              {t("Cancel")}
            </Button>
            <Button
              variant="gradient"
              onClick={handlePasswordReset}
              disabled={formLoading || !isResetPasswordValid}
            >
              {formLoading ? t("Resetting...") : t("Reset password")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Password Reset Dialog */}
      <Dialog open={passwordResetDialogOpen} onOpenChange={setPasswordResetDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("Password Reset")}</DialogTitle>
            <DialogDescription>
              {selectedUser 
                ? t("A new temporary password has been generated for {{username}}.", { username: selectedUser.username })
                : t("A new temporary password has been generated for the user.")}
              <br />
              <strong className="text-destructive">{t("Copy this password now - it will not be shown again!")}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {tempPassword && (
              <div className="space-y-2">
                <Label>{t("Temporary Password")}</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={tempPassword}
                    readOnly
                    className="font-mono"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={copyPassword}
                    title={t("Copy password")}
                  >
                    {copiedPassword ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  {tempPasswordRequiresChange
                    ? t("The user will be required to change this password on first login.")
                    : t("The user will not be required to change this password on next login.")}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => {
              setPasswordResetDialogOpen(false);
              setTempPassword(null);
              if (!selectedUser) {
                setCreateDialogOpen(false);
                resetForm();
                loadUsers();
              }
            }}>
              {t("Close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

