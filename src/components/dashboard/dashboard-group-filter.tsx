'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { authenticatedRequestWithRecovery } from '@/lib/client-session-csrf';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface VisibleGroup {
  id: string;
  name: string;
  serverCount: number;
}

interface GroupListResponse {
  groups: VisibleGroup[];
  ungroupedCount: number | null;
  viewer: {
    unrestricted: boolean;
    assignedGroupId: string | null;
    assignedGroupName: string | null;
  };
}

export function DashboardGroupFilter() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [data, setData] = useState<GroupListResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    void authenticatedRequestWithRecovery('/api/server-groups')
      .then(async (response) => {
        if (!response.ok) {
          return;
        }
        const body = await response.json() as GroupListResponse;
        if (!cancelled) {
          setData(body);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (!data) {
    return null;
  }
  if (data.viewer.assignedGroupId) {
    return (
      <span className="text-sm text-muted-foreground">
        {t('Group: {{groupName}}', { groupName: data.viewer.assignedGroupName ?? t('Unavailable') })}
      </span>
    );
  }
  if (data.groups.length === 0 && (data.ungroupedCount ?? 0) === 0) {
    return null;
  }

  const selected = searchParams.get('group') || 'all';
  const onChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') {
      params.delete('group');
    } else {
      params.set('group', value);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <Select value={selected} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-[12rem]" aria-label={t('Server group')}>
        <SelectValue placeholder={t('All visible servers')} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t('All visible servers')}</SelectItem>
        {data.groups.map((group) => (
          <SelectItem key={group.id} value={group.id}>
            {t('{{groupName}} ({{count}})', { groupName: group.name, count: group.serverCount })}
          </SelectItem>
        ))}
        {data.ungroupedCount !== null && (
          <SelectItem value="ungrouped">{t('Ungrouped')}</SelectItem>
        )}
      </SelectContent>
    </Select>
  );
}
