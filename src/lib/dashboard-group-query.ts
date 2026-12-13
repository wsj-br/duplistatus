export function dashboardGroupParam(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const value = new URLSearchParams(window.location.search).get('group');
  return value && value.length > 0 ? value : null;
}

export function withDashboardGroup(path: string, group: string | null = dashboardGroupParam()): string {
  if (!group) {
    return path;
  }
  const join = path.includes('?') ? '&' : '?';
  return `${path}${join}group=${encodeURIComponent(group)}`;
}
