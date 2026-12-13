'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FolderTree } from 'lucide-react';
import { authenticatedRequestWithRecovery } from '@/lib/client-session-csrf';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface ServerGroup {
  id: string;
  name: string;
  serverCount: number;
}

interface MembershipImpact {
  usersLosingAccess: string[];
  usersGainingAccess: string[];
  enabledReportNames: string[];
}

interface DeleteImpact {
  serverCount: number;
  usersLosingAccess: string[];
  retiresEnabledReport: boolean;
}

export function ServerGroupsPanel({ onChanged }: { onChanged: () => Promise<void> | void }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const currentUser = useCurrentUser();
  const isAdmin = currentUser?.isAdmin === true;
  const [groups, setGroups] = useState<ServerGroup[]>([]);
  const [name, setName] = useState('');
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ group: ServerGroup; impact: DeleteImpact } | null>(null);

  const load = useCallback(async () => {
    const response = await authenticatedRequestWithRecovery('/api/server-groups');
    if (!response.ok) {
      return;
    }
    const body = await response.json() as { groups: ServerGroup[] };
    setGroups(body.groups);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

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
    await load();
    await onChanged();
  };

  const saveRename = async () => {
    if (!renameId) {
      return;
    }
    const response = await authenticatedRequestWithRecovery(`/api/server-groups/${renameId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: renameValue }),
    });
    const body = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) {
      toast({ title: t('Could not rename the group'), description: body.error, variant: 'destructive' });
      return;
    }
    setRenameId(null);
    await load();
    await onChanged();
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
    await load();
    await onChanged();
  };

  return (
    <div className="mb-6 space-y-3 rounded-md border p-4">
      <div className="flex items-center gap-2">
        <FolderTree className="h-4 w-4" />
        <h3 className="font-medium">{t('Server groups')}</h3>
      </div>
      <p className="text-sm text-muted-foreground">
        {t('Each server belongs to one group or stays ungrouped. A group can filter the dashboard, limit a user, and send its own Daily Summary.')}
      </p>
      {isAdmin && (
        <div className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <Label htmlFor="new-server-group">{t('New group')}</Label>
            <Input id="new-server-group" value={name} onChange={(event) => setName(event.target.value)} className="w-56" />
          </div>
          <Button type="button" onClick={() => void createGroup()} disabled={name.trim() === ''}>{t('Create group')}</Button>
        </div>
      )}
      {groups.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('No groups yet')}</p>
      ) : (
        <ul className="space-y-2">
          {groups.map((group) => (
            <li key={group.id} className="flex flex-wrap items-center gap-2">
              {renameId === group.id ? (
                <>
                  <Input value={renameValue} onChange={(event) => setRenameValue(event.target.value)} className="w-56" aria-label={t('Group name')} />
                  <Button type="button" size="sm" onClick={() => void saveRename()}>{t('Save')}</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setRenameId(null)}>{t('Cancel')}</Button>
                </>
              ) : (
                <>
                  <span className="font-medium">{group.name}</span>
                  <span className="text-sm text-muted-foreground">{t('{{count}} servers', { count: group.serverCount })}</span>
                  {isAdmin && (
                    <>
                      <Button type="button" size="sm" variant="outline" onClick={() => { setRenameId(group.id); setRenameValue(group.name); }}>{t('Rename')}</Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => void askDelete(group)}>{t('Delete')}</Button>
                    </>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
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
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmDelete()}>{t('Delete group')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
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
              {t('Moving a server changes who can see it and which Daily Summary includes it.')}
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
            {impact && (impact.usersLosingAccess.length > 0 || impact.usersGainingAccess.length > 0 || impact.enabledReportNames.length > 0) && (
              <div className="space-y-1 text-sm text-muted-foreground">
                {impact.usersLosingAccess.length > 0 && (
                  <p>{t('These users will lose access: {{names}}', { names: impact.usersLosingAccess.join(', ') })}</p>
                )}
                {impact.usersGainingAccess.length > 0 && (
                  <p>{t('These users will gain access: {{names}}', { names: impact.usersGainingAccess.join(', ') })}</p>
                )}
                {impact.enabledReportNames.length > 0 && (
                  <p>{t('These Daily Summaries will change: {{names}}', { names: impact.enabledReportNames.join(', ') })}</p>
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
