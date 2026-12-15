export function populatedServerGroups<T extends { serverCount: number }>(groups: readonly T[]): T[] {
  return groups.filter((group) => group.serverCount > 0);
}

export function serversUseGroups(servers: readonly { groupId?: string | null }[]): boolean {
  return servers.some((server) => Boolean(server.groupId));
}

const UNGROUPED_KEY = 'ungrouped';

export type GroupedListEntry<T> =
  | { kind: 'group'; key: string; name: string; count: number }
  | { kind: 'item'; item: T };

export function groupedListEntries<T extends { groupId?: string | null; groupName?: string | null }>(
  rows: readonly T[],
  collapsed: ReadonlySet<string>,
  ungroupedLabel: string,
  countRows: (groupRows: readonly T[]) => number = (groupRows) => groupRows.length,
): GroupedListEntry<T>[] {
  const byGroup = new Map<string, T[]>();
  for (const row of rows) {
    const key = row.groupId || UNGROUPED_KEY;
    const groupRows = byGroup.get(key) ?? [];
    groupRows.push(row);
    byGroup.set(key, groupRows);
  }

  const keys = [...byGroup.keys()].sort((left, right) => {
    if (left === UNGROUPED_KEY) {
      return 1;
    }
    if (right === UNGROUPED_KEY) {
      return -1;
    }
    const leftName = byGroup.get(left)?.[0]?.groupName || left;
    const rightName = byGroup.get(right)?.[0]?.groupName || right;
    return leftName.localeCompare(rightName);
  });

  const entries: GroupedListEntry<T>[] = [];
  for (const key of keys) {
    const groupRows = byGroup.get(key) ?? [];
    entries.push({
      kind: 'group',
      key,
      name: key === UNGROUPED_KEY ? ungroupedLabel : (groupRows[0]?.groupName || ungroupedLabel),
      count: countRows(groupRows),
    });
    if (!collapsed.has(key)) {
      for (const item of groupRows) {
        entries.push({ kind: 'item', item });
      }
    }
  }
  return entries;
}
