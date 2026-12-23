'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronRight, Edit, FolderTree, GripVertical, Mail, Trash2 } from 'lucide-react';
import { authenticatedRequestWithRecovery } from '@/lib/client-session-csrf';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

const UNGROUPED = '__ungrouped__';

interface ServerGroup {
  id: string;
  name: string;
  serverCount: number;
  notificationRecipients?: string[];
}

interface RosterServer {
  id: string;
  name: string;
  alias: string;
  groupId: string | null;
}

interface MembershipImpact {
  usersLosingAccess: string[];
  usersGainingAccess: string[];
  enabledReportNames: string[];
  readKeysLosingAccess?: number;
  readKeysGainingAccess?: number;
  changesBackupRecipients?: boolean;
}

interface DeleteImpact {
  serverCount: number;
  usersLosingAccess: string[];
  retiresEnabledReport: boolean;
  readKeysRevoked?: number;
}

interface BulkMove {
  serverId: string;
  serverName: string;
  fromGroupId: string | null;
  fromGroupName: string;
}

interface BulkPreview {
  revision: string;
  targetGroupId: string | null;
  targetGroupName: string;
  moves: BulkMove[];
  usersLosingAccess: string[];
  usersGainingAccess: string[];
  enabledReportNames: string[];
  readKeysLosingAccess: number;
  readKeysGainingAccess: number;
}

function displayName(server: RosterServer): string {
  return server.alias || server.name;
}

export function ServerGroupsSettings({ onChanged }: { onChanged?: () => Promise<void> | void }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [groups, setGroups] = useState<ServerGroup[]>([]);
  const [servers, setServers] = useState<RosterServer[]>([]);
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const dragIdsRef = useRef<string[]>([]);
  const [renameTarget, setRenameTarget] = useState<ServerGroup | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ group: ServerGroup; impact: DeleteImpact } | null>(null);
  const [recipientTarget, setRecipientTarget] = useState<ServerGroup | null>(null);
  const [recipientValue, setRecipientValue] = useState('');
  const [moveIds, setMoveIds] = useState<string[]>([]);
  const [movePreview, setMovePreview] = useState<BulkPreview | null>(null);
  const [movePickerKey, setMovePickerKey] = useState(0);
  const [moveBusy, setMoveBusy] = useState(false);

  const load = useCallback(async () => {
    const response = await authenticatedRequestWithRecovery('/api/server-groups/roster');
    if (!response.ok) {
      return;
    }
    const body = await response.json() as { groups: ServerGroup[]; servers: RosterServer[] };
    setGroups(body.groups);
    setServers(body.servers);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const sections = useMemo(() => {
    const named = groups.map((group) => ({
      key: group.id,
      group,
      servers: servers
        .filter((server) => server.groupId === group.id)
        .sort((a, b) => displayName(a).localeCompare(displayName(b))),
    }));
    const ungrouped = servers
      .filter((server) => !server.groupId)
      .sort((a, b) => displayName(a).localeCompare(displayName(b)));
    return { named, ungrouped };
  }, [groups, servers]);

  const allServerIds = useMemo(() => servers.map((server) => server.id), [servers]);
  const selectedCount = allServerIds.filter((id) => selected.has(id)).length;
  const selectAllState = allServerIds.length === 0
    ? false
    : selectedCount === allServerIds.length
      ? true
      : selectedCount > 0
        ? 'indeterminate' as const
        : false;

  const toggleCollapsed = (key: string) => {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const setMembersSelected = (memberIds: string[], checked: boolean) => {
    setSelected((current) => {
      const next = new Set(current);
      for (const id of memberIds) {
        if (checked) {
          next.add(id);
        } else {
          next.delete(id);
        }
      }
      return next;
    });
  };

  const refresh = async () => {
    await load();
    await onChanged?.();
  };

  const createGroup = async () => {
    const response = await authenticatedRequestWithRecovery('/api/server-groups', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    const body = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) {
      toast({ title: t('Could not create the group'), description: body.error, variant: 'destructive' });
      return;
    }
    setName('');
    await refresh();
  };

  const saveRename = async () => {
    if (!renameTarget) {
      return;
    }
    const response = await authenticatedRequestWithRecovery(`/api/server-groups/${renameTarget.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: renameValue }),
    });
    const body = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) {
      toast({ title: t('Could not rename the group'), description: body.error, variant: 'destructive' });
      return;
    }
    setRenameTarget(null);
    await refresh();
  };

  const askDelete = async (group: ServerGroup) => {
    const response = await authenticatedRequestWithRecovery(`/api/server-groups/${group.id}`);
    if (!response.ok) {
      return;
    }
    const body = await response.json() as { impact: DeleteImpact };
    setDeleteTarget({ group, impact: body.impact });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    const response = await authenticatedRequestWithRecovery(`/api/server-groups/${deleteTarget.group.id}`, { method: 'DELETE' });
    if (!response.ok) {
      const body = await response.json().catch(() => ({})) as { error?: string };
      toast({ title: t('Could not delete the group'), description: body.error, variant: 'destructive' });
      return;
    }
    setDeleteTarget(null);
    await refresh();
  };

  const saveRecipients = async () => {
    if (!recipientTarget) {
      return;
    }
    const response = await authenticatedRequestWithRecovery(`/api/server-groups/${recipientTarget.id}/recipients`, {
      method: 'PUT',
      body: JSON.stringify({ recipients: recipientValue }),
    });
    const body = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) {
      toast({ title: t('Could not save the recipients'), description: body.error, variant: 'destructive' });
      return;
    }
    setRecipientTarget(null);
    await load();
  };

  const requestPreview = async (serverIds: string[], destination: string) => {
    setMoveBusy(true);
    try {
      const response = await authenticatedRequestWithRecovery('/api/server-groups/moves/preview', {
        method: 'POST',
        body: JSON.stringify({
          serverIds,
          groupId: destination === UNGROUPED ? null : destination,
        }),
      });
      const body = await response.json().catch(() => ({})) as BulkPreview & { error?: string };
      if (!response.ok) {
        toast({ title: t('Could not review the move'), description: body.error, variant: 'destructive' });
        setMovePreview(null);
        return;
      }
      if (body.moves.length === 0) {
        setMovePreview(null);
        toast({ title: t('Those servers are already in that group') });
        return;
      }
      setMovePreview(body);
    } finally {
      setMoveBusy(false);
    }
  };

  const openMove = (serverIds: string[], destination: string) => {
    setMoveIds(serverIds);
    setMovePreview(null);
    void requestPreview(serverIds, destination);
  };

  const confirmMove = async () => {
    if (!movePreview) {
      return;
    }
    setMoveBusy(true);
    try {
      const response = await authenticatedRequestWithRecovery('/api/server-groups/moves', {
        method: 'POST',
        body: JSON.stringify({
          serverIds: moveIds,
          groupId: movePreview.targetGroupId,
          revision: movePreview.revision,
        }),
      });
      const body = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) {
        toast({ title: t('Could not move the servers'), description: body.error, variant: 'destructive' });
        if (response.status === 409) {
          setMovePreview(null);
        }
        return;
      }
      setMovePreview(null);
      setSelected(new Set());
      await refresh();
    } finally {
      setMoveBusy(false);
    }
  };

  const onDragStart = (serverId: string, event: DragEvent<HTMLButtonElement>) => {
    const ids = selected.has(serverId) ? allServerIds.filter((id) => selected.has(id)) : [serverId];
    dragIdsRef.current = ids;
    event.dataTransfer.setData('text/plain', ids.join('\n'));
    event.dataTransfer.effectAllowed = 'move';
    const label = document.createElement('div');
    label.textContent = t('{{count}} servers', { plurals: true, count: ids.length });
    label.style.position = 'absolute';
    label.style.top = '-1000px';
    label.style.padding = '4px 8px';
    label.style.background = 'Canvas';
    label.style.color = 'CanvasText';
    document.body.appendChild(label);
    event.dataTransfer.setDragImage(label, 0, 0);
    window.setTimeout(() => label.remove(), 0);
  };

  const onDrop = (destination: string) => {
    const ids = dragIdsRef.current;
    dragIdsRef.current = [];
    setDropTarget(null);
    if (ids.length === 0) {
      return;
    }
    openMove(ids, destination);
  };

  const renderServer = (server: RosterServer) => (
    <div key={server.id} className="flex items-center gap-2 py-1 pl-8">
      <Checkbox
        checked={selected.has(server.id)}
        onCheckedChange={(checked) => setMembersSelected([server.id], checked === true)}
        aria-label={t('Select {{name}}', { name: displayName(server) })}
      />
      <button
        type="button"
        draggable
        className="cursor-grab text-muted-foreground"
        aria-label={t('Drag {{name}}', { name: displayName(server) })}
        onDragStart={(event) => onDragStart(server.id, event)}
        onDragEnd={() => {
          dragIdsRef.current = [];
          setDropTarget(null);
        }}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <span className="text-sm">{displayName(server)}</span>
      {server.alias && <span className="text-xs text-muted-foreground">{server.name}</span>}
    </div>
  );

  const renderSection = (key: string, title: string, memberIds: string[], rows: RosterServer[], actions?: ReactNode) => {
    const selectedMembers = memberIds.filter((id) => selected.has(id)).length;
    const headerState = memberIds.length === 0
      ? false
      : selectedMembers === memberIds.length
        ? true
        : selectedMembers > 0
          ? 'indeterminate' as const
          : false;
    const open = !collapsed.has(key);
    const dropping = dropTarget === key;
    return (
      <div key={key} className={`rounded-md ${dropping ? 'bg-accent' : ''}`}>
        <div
          className="flex items-center gap-2 py-1"
          onDragOver={(event) => {
            event.preventDefault();
            setDropTarget(key);
          }}
          onDrop={(event) => {
            event.preventDefault();
            onDrop(key);
          }}
        >
          <Checkbox
            checked={headerState}
            disabled={memberIds.length === 0}
            onCheckedChange={(checked) => setMembersSelected(memberIds, checked === true)}
            aria-label={t('Select servers in {{name}}', { name: title })}
          />
          <button type="button" className="flex items-center gap-1 text-sm font-bold text-green-600 dark:text-green-400" onClick={() => toggleCollapsed(key)} aria-expanded={open}>
            {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            {title}
            <span className="font-normal text-muted-foreground">{t('{{count}} servers', { plurals: true, count: memberIds.length })}</span>
          </button>
          {actions}
        </div>
        {open && rows.map(renderServer)}
      </div>
    );
  };

  const sourceNames = movePreview
    ? [...new Set(movePreview.moves.map((move) => move.fromGroupName))].join(', ')
    : '';

  return (
    <Card data-screenshot-target="settings-content-card">
      <CardHeader>
        <div className="flex items-center gap-3">
          <FolderTree className="h-5 w-5" />
          <div>
            <CardTitle>{t('Server groups')}</CardTitle>
            <CardDescription>
              {t('Each server belongs to one group or stays ungrouped. Select servers and move them together. Dragging a selected server moves the whole selection.')}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Checkbox
            checked={selectAllState}
            disabled={allServerIds.length === 0}
            onCheckedChange={(checked) => setMembersSelected(allServerIds, checked === true)}
            aria-label={t('Select all servers')}
          />
          <span className="text-sm">{t('Select all')}</span>
          {selectedCount > 0 && (
            <span className="text-sm text-muted-foreground">{t('{{count}} selected', { plurals: true, count: selectedCount })}</span>
          )}
          <Select
            key={movePickerKey}
            disabled={selectedCount === 0 || moveBusy}
            onValueChange={(value) => {
              setMovePickerKey((current) => current + 1);
              openMove(allServerIds.filter((id) => selected.has(id)), value);
            }}
          >
            <SelectTrigger className="h-9 w-56" aria-label={t('Move selected to…')}>
              <SelectValue placeholder={t('Move selected to…')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UNGROUPED}>{t('Ungrouped')}</SelectItem>
              {groups.map((group) => (
                <SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="ms-8 flex items-center gap-2">
            <Label htmlFor="new-server-group" className="shrink-0">{t('New group')}</Label>
            <Input id="new-server-group" value={name} onChange={(event) => setName(event.target.value)} className="w-56" />
            <Button type="button" onClick={() => void createGroup()} disabled={name.trim() === ''}>{t('Create group')}</Button>
          </div>
        </div>
        <div className="space-y-1">
          {sections.named.map((section) => renderSection(
            section.key,
            section.group.name,
            section.servers.map((server) => server.id),
            section.servers,
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title={t('Rename')}
                aria-label={t('Rename')}
                onClick={() => { setRenameTarget(section.group); setRenameValue(section.group.name); }}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title={t('Backup email recipients')}
                aria-label={t('Backup email recipients')}
                onClick={() => { setRecipientTarget(section.group); setRecipientValue((section.group.notificationRecipients ?? []).join('\n')); }}
              >
                <Mail className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title={t('Delete')}
                aria-label={t('Delete')}
                className="text-destructive hover:text-destructive"
                onClick={() => void askDelete(section.group)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {renderSection(UNGROUPED, t('Ungrouped'), sections.ungrouped.map((server) => server.id), sections.ungrouped)}
        </div>
      </CardContent>

      <Dialog open={renameTarget !== null} onOpenChange={(open) => { if (!open) setRenameTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('Rename group')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rename-server-group">{t('Group name')}</Label>
            <Input id="rename-server-group" value={renameValue} onChange={(event) => setRenameValue(event.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRenameTarget(null)}>{t('Cancel')}</Button>
            <Button type="button" onClick={() => void saveRename()} disabled={renameValue.trim() === ''}>{t('Save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={recipientTarget !== null} onOpenChange={(open) => { if (!open) setRecipientTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('Backup email recipients')}</DialogTitle>
            <DialogDescription>
              {t('These addresses are added to eligible backup-result and overdue emails. Existing server and job recipients are kept, and duplicate addresses are sent one copy. This list is separate from the Daily Summary.')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="group-notification-recipients">{t('Email addresses')}</Label>
            <Textarea id="group-notification-recipients" value={recipientValue} onChange={(event) => setRecipientValue(event.target.value)} rows={5} placeholder={t('one address per line')} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRecipientTarget(null)}>{t('Cancel')}</Button>
            <Button type="button" onClick={() => void saveRecipients()}>{t('Save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete this server group?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('{{count}} servers will become ungrouped. Their backup history stays.', { count: deleteTarget?.impact.serverCount ?? 0 })}
              {' '}
              {deleteTarget && deleteTarget.impact.usersLosingAccess.length > 0
                ? t('These users will lose access until you assign them again: {{names}}', { names: deleteTarget.impact.usersLosingAccess.join(', ') })
                : t('No user is limited to this group.')}
              {' '}
              {deleteTarget?.impact.retiresEnabledReport
                ? t('Its Daily Summary stops. Past deliveries stay in the history.')
                : ''}
              {' '}
              {(deleteTarget?.impact.readKeysRevoked ?? 0) > 0
                ? t('{{count}} read API keys for this group will stop working.', { plurals: true, count: deleteTarget?.impact.readKeysRevoked ?? 0 })
                : ''}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmDelete()}>{t('Delete group')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={movePreview !== null} onOpenChange={(open) => { if (!moveBusy && !open) setMovePreview(null); }}>
        <DialogContent>
          {movePreview && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {t('Move {{count}} servers to {{group}}?', { plurals: true, count: movePreview.moves.length, group: movePreview.targetGroupName === 'Ungrouped' ? t('Ungrouped') : movePreview.targetGroupName })}
                </DialogTitle>
                <DialogDescription>
                  {t('Moving a server changes who can see it, including its existing backup history.')}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2 text-sm">
                <p>{movePreview.moves.map((move) => move.serverName).join(', ')}</p>
                <p className="text-muted-foreground">{sourceNames} → {movePreview.targetGroupName === 'Ungrouped' ? t('Ungrouped') : movePreview.targetGroupName}</p>
                {movePreview.usersLosingAccess.length > 0 && (
                  <p>{t('These users will lose access: {{names}}', { names: movePreview.usersLosingAccess.join(', ') })}</p>
                )}
                {movePreview.usersGainingAccess.length > 0 && (
                  <p>{t('These users will gain access, including backup history: {{names}}', { names: movePreview.usersGainingAccess.join(', ') })}</p>
                )}
                <p>{t('The destination group recipients replace the previous group recipients for these servers. Server and job recipients stay.')}</p>
                {movePreview.enabledReportNames.length > 0 && (
                  <p>{t('These Daily Summaries will change: {{names}}', { names: movePreview.enabledReportNames.join(', ') })}</p>
                )}
                {(movePreview.readKeysLosingAccess > 0 || movePreview.readKeysGainingAccess > 0) && (
                  <p>{t('Read API keys for the previous groups lose these servers, and keys for the destination gain them.')}</p>
                )}
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" disabled={moveBusy} onClick={() => setMovePreview(null)}>{t('Cancel')}</Button>
                <Button type="button" disabled={moveBusy} onClick={() => void confirmMove()}>
                  {t('Move {{count}} servers', { plurals: true, count: movePreview.moves.length })}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

export function ServerGroupAssignButton({
  serverId,
  serverName,
  groupId,
  groupName,
  onChanged,
}: {
  serverId: string;
  serverName: string;
  groupId?: string | null;
  groupName?: string | null;
  onChanged: () => Promise<void> | void;
}) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const currentUser = useCurrentUser();
  const isAdmin = currentUser?.isAdmin === true;
  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState<ServerGroup[]>([]);
  const [nextGroupId, setNextGroupId] = useState(groupId || 'ungrouped');
  const [impact, setImpact] = useState<MembershipImpact | null>(null);

  useEffect(() => {
    setNextGroupId(groupId || 'ungrouped');
  }, [groupId]);

  const openDialog = async () => {
    const response = await authenticatedRequestWithRecovery('/api/server-groups');
    if (response.ok) {
      const body = await response.json() as { groups: ServerGroup[] };
      setGroups(body.groups);
    }
    setImpact(null);
    setOpen(true);
  };

  const loadImpact = async (value: string) => {
    setNextGroupId(value);
    const response = await authenticatedRequestWithRecovery('/api/server-groups/impact', {
      method: 'POST',
      body: JSON.stringify({ serverId, groupId: value === 'ungrouped' ? null : value }),
    });
    if (response.ok) {
      setImpact(await response.json() as MembershipImpact);
    }
  };

  const save = async () => {
    const response = await authenticatedRequestWithRecovery(`/api/servers/${serverId}/group`, {
      method: 'PATCH',
      body: JSON.stringify({ groupId: nextGroupId === 'ungrouped' ? null : nextGroupId }),
    });
    const body = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) {
      toast({ title: t('Could not change the group'), description: body.error, variant: 'destructive' });
      return;
    }
    setOpen(false);
    await onChanged();
  };

  return (
    <div className="mt-1 flex flex-wrap items-center gap-2">
      <Badge variant="outline">{groupName || t('Ungrouped')}</Badge>
      {isAdmin && (
        <Button type="button" variant="ghost" size="sm" className="h-7 px-2" onClick={() => void openDialog()}>
          {t('Change group')}
        </Button>
      )}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Change group for {{serverName}}', { serverName })}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('Moving a server changes who can see it, including its existing backup history, and which Daily Summary includes it.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3">
            <Label htmlFor={`group-${serverId}`}>{t('Server group')}</Label>
            <Select value={nextGroupId} onValueChange={(value) => void loadImpact(value)}>
              <SelectTrigger id={`group-${serverId}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ungrouped">{t('Ungrouped')}</SelectItem>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {impact && (impact.usersLosingAccess.length > 0 || impact.usersGainingAccess.length > 0 || impact.enabledReportNames.length > 0 || impact.changesBackupRecipients) && (
              <div className="space-y-1 text-sm text-muted-foreground">
                {impact.usersLosingAccess.length > 0 && (
                  <p>{t('These users will lose access: {{names}}', { names: impact.usersLosingAccess.join(', ') })}</p>
                )}
                {impact.usersGainingAccess.length > 0 && (
                  <p>{t('These users will gain access, including backup history: {{names}}', { names: impact.usersGainingAccess.join(', ') })}</p>
                )}
                {impact.changesBackupRecipients && (
                  <p>{t('The destination group recipients replace the previous group recipients for this server. Server and job recipients stay.')}</p>
                )}
                {impact.enabledReportNames.length > 0 && (
                  <p>{t('These Daily Summaries will change: {{names}}', { names: impact.enabledReportNames.join(', ') })}</p>
                )}
                {((impact.readKeysLosingAccess ?? 0) > 0 || (impact.readKeysGainingAccess ?? 0) > 0) && (
                  <p>{t('Read API keys for the previous group lose this server, and keys for the destination gain it.')}</p>
                )}
              </div>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void save()}>{t('Save group')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function ManageServerGroupsLink() {
  const { t } = useTranslation();
  const currentUser = useCurrentUser();
  if (currentUser?.isAdmin !== true) {
    return null;
  }
  return (
    <Button type="button" variant="outline" asChild>
      <Link href="/settings?tab=server-groups">
        <FolderTree className="h-4 w-4" />
        {t('Manage server groups')}
      </Link>
    </Button>
  );
}
