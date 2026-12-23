'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Plus } from 'lucide-react';
import { authenticatedRequestWithRecovery } from '@/lib/client-session-csrf';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { EmailPreviewDialog } from '@/components/settings/email-preview-dialog';
import { ColoredIcon } from '@/components/ui/colored-icon';

interface GroupOption {
  id: string;
  name: string;
  serverCount: number;
}

interface GroupReport {
  id: string;
  groupId: string;
  groupName: string;
  enabled: boolean;
  recipients: string[];
  serverCount: number;
  lastOutcome: string | null;
  lastOutcomeDetail: string | null;
  lastOutcomeAt: string | null;
}

export function DailySummaryGroupReports() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const currentUser = useCurrentUser();
  const isAdmin = currentUser?.isAdmin === true;
  const [reports, setReports] = useState<GroupReport[]>([]);
  const [groups, setGroups] = useState<GroupOption[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<GroupReport | null>(null);
  const [groupId, setGroupId] = useState('');
  const [recipients, setRecipients] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [preview, setPreview] = useState<{ subject: string; html: string; text: string; description: string } | null>(null);
  const [sendTarget, setSendTarget] = useState<GroupReport | null>(null);

  const load = useCallback(async () => {
    const response = await authenticatedRequestWithRecovery('/api/configuration/daily-summary/group-reports');
    if (!response.ok) {
      return;
    }
    const body = await response.json() as { groupReports: GroupReport[] };
    setReports(body.groupReports);
    const groupsResponse = await authenticatedRequestWithRecovery('/api/server-groups');
    if (groupsResponse.ok) {
      const groupsBody = await groupsResponse.json() as { groups: GroupOption[] };
      setGroups(groupsBody.groups);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void load();
    }
  }, [isAdmin, load]);

  if (!isAdmin) {
    return null;
  }

  const openCreate = () => {
    setEditing(null);
    setGroupId(groups.find((group) => !reports.some((report) => report.groupId === group.id))?.id ?? '');
    setRecipients('');
    setEnabled(false);
    setEditorOpen(true);
  };

  const openEdit = (report: GroupReport) => {
    setEditing(report);
    setGroupId(report.groupId);
    setRecipients(report.recipients.join(', '));
    setEnabled(report.enabled);
    setEditorOpen(true);
  };

  const save = async () => {
    const response = await authenticatedRequestWithRecovery(
      editing ? `/api/configuration/daily-summary/group-reports/${editing.id}` : '/api/configuration/daily-summary/group-reports',
      {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify(editing ? { enabled, recipients } : { groupId, enabled, recipients }),
      }
    );
    const body = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) {
      toast({ title: t('Could not save the group summary'), description: body.error, variant: 'destructive' });
      return;
    }
    setEditorOpen(false);
    await load();
  };

  const remove = async (report: GroupReport) => {
    const response = await authenticatedRequestWithRecovery(`/api/configuration/daily-summary/group-reports/${report.id}`, { method: 'DELETE' });
    if (!response.ok) {
      return;
    }
    await load();
  };

  const run = async (report: GroupReport, action: 'preview' | 'send' | 'retry') => {
    const response = await authenticatedRequestWithRecovery(`/api/configuration/daily-summary/group-reports/${report.id}/${action}`, { method: 'POST' });
    const body = await response.json().catch(() => ({})) as {
      error?: string;
      payload?: { subject: string; emailHtml: string; emailText: string };
      serverCount?: number;
      groupName?: string;
      detail?: string;
      outcome?: string;
    };
    if (!response.ok) {
      toast({ title: t('Group summary failed'), description: body.error, variant: 'destructive' });
      return;
    }
    if (action === 'preview' && body.payload) {
      setPreview({
        subject: body.payload.subject,
        html: body.payload.emailHtml,
        text: body.payload.emailText,
        description: t('Current scope: {{groupName}}, {{count}} servers', { plurals: true, groupName: body.groupName ?? report.groupName, count: body.serverCount ?? report.serverCount }),
      });
      return;
    }
    toast({ title: t('Group summary'), description: body.detail || body.outcome });
    await load();
  };

  const outcomeLabel = (report: GroupReport) => {
    switch (report.lastOutcome) {
      case 'sent':
        return t('Sent');
      case 'partial':
        return t('Partial');
      case 'failed':
        return t('Failed');
      case 'skipped':
        return t('Skipped');
      default:
        return report.enabled ? t('Waiting') : t('Paused');
    }
  };

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ColoredIcon icon={Mail} color="blue" size="sm" />
          {t('Group summaries')}
        </CardTitle>
        <CardDescription>
          {t('Each group summary uses the same send time as the full summary and only includes that group. It does not replace the full summary, and it does not pause per-job email.')}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col space-y-3">
        <Button type="button" variant="outline" onClick={openCreate} disabled={groups.length === 0}>
          <Plus className="mr-2 h-4 w-4" />
          {t('Add group summary')}
        </Button>
        {reports.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('No group summaries yet')}</p>
        ) : (
          <ul className="space-y-3">
            {reports.map((report) => (
              <li key={report.id} className="space-y-2 rounded-md border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-medium">{report.groupName}</div>
                    <div className="text-sm text-muted-foreground">
                      {t('{{count}} recipients', { plurals: true, count: report.recipients.length })}
                      {' · '}
                      {t('{{count}} servers', { plurals: true, count: report.serverCount })}
                    </div>
                  </div>
                  <Badge variant={report.lastOutcome === 'failed' || report.lastOutcome === 'partial' ? 'error' : 'outline'}>
                    {outcomeLabel(report)}
                  </Badge>
                </div>
                {report.lastOutcomeDetail && (
                  <p className="text-sm text-muted-foreground">{report.lastOutcomeDetail}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => openEdit(report)}>{t('Edit')}</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => void run(report, 'preview')}>{t('Preview')}</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setSendTarget(report)} disabled={!report.enabled}>{t('Send now')}</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => void run(report, 'retry')}>{t('Retry failed')}</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => void remove(report)}>{t('Delete')}</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t('Edit group summary') : t('Add group summary')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>{t('Server group')}</Label>
              <Select value={groupId} onValueChange={setGroupId} disabled={editing !== null}>
                <SelectTrigger>
                  <SelectValue placeholder={t('Choose a group')} />
                </SelectTrigger>
                <SelectContent>
                  {(editing ? groups : groups.filter((group) => !reports.some((report) => report.groupId === group.id))).map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {t('{{groupName}} ({{count}})', { groupName: group.name, count: group.serverCount })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="group-summary-recipients">{t('Recipients')}</Label>
              <Input id="group-summary-recipients" value={recipients} onChange={(event) => setRecipients(event.target.value)} placeholder={t('owner@example.com, backup@example.com')} />
              <p className="text-xs text-muted-foreground">{t('Separate addresses with commas. Each address is validated and receives its own copy.')}</p>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="group-summary-enabled" checked={enabled} onCheckedChange={setEnabled} />
              <Label htmlFor="group-summary-enabled">{t('Enabled')}</Label>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditorOpen(false)}>{t('Cancel')}</Button>
            <Button type="button" onClick={() => void save()} disabled={groupId === '' || recipients.trim() === ''}>{t('Save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={sendTarget !== null} onOpenChange={(open) => { if (!open) setSendTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Send this group summary now?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {sendTarget
                ? t('This sends {{groupName}} to {{recipients}}. It includes {{count}} servers and does not replace the full summary or the next scheduled delivery.', {
                  plurals: true,
                  groupName: sendTarget.groupName,
                  recipients: sendTarget.recipients.join(', '),
                  count: sendTarget.serverCount,
                })
                : ''}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              const report = sendTarget;
              setSendTarget(null);
              if (report) {
                void run(report, 'send');
              }
            }}>{t('Send now')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <EmailPreviewDialog
        open={preview !== null}
        onOpenChange={(open) => { if (!open) setPreview(null); }}
        description={preview?.description ?? ''}
        subject={preview?.subject ?? ''}
        html={preview?.html ?? ''}
        text={preview?.text ?? ''}
      />
    </Card>
  );
}
