import { getServersSummary, getOverallSummaryFromServers, clearRequestCache } from "@/lib/db-utils";
import { DashboardAutoRefresh } from "@/components/dashboard/dashboard-auto-refresh";
import { requireServerAuth } from "@/lib/auth-server";
import { getServerAccess } from "@/lib/server-access";
import { resolveDashboardGroupScope } from "@/lib/dashboard-group-scope";

// Force dynamic rendering and disable all forms of caching
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

// Add cache control headers to the response
export async function generateMetadata() {
  // Note: Metadata is handled at the layout level for i18n
  // This page doesn't render content directly, so metadata is set in layout
  return {
    other: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
    },
  };
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string | string[] }>;
}) {
  // Require authentication - redirects to login if not authenticated
  const auth = await requireServerAuth();
  const access = getServerAccess(auth);
  const params = await searchParams;
  const rawGroup = Array.isArray(params.group) ? params.group[0] : params.group;
  const groupScope = resolveDashboardGroupScope(access, rawGroup);

  // Clear request cache at the start of each page load to ensure fresh data
  clearRequestCache();

  // Get serversSummary first, then use it for overallSummary to avoid duplicate overdue checks
  // Note: getServersSummary() already calls getConfigBackupSettings() internally, so we don't need to call it separately
  const serversSummary = groupScope.status === 'unavailable'
    ? []
    : await getServersSummary(access, {
        kind: groupScope.status === 'group' ? 'group' : groupScope.status,
        groupId: groupScope.groupId ?? undefined,
      });
  const overallSummary = await getOverallSummaryFromServers(serversSummary);

  const initialData = {
    serversSummary,
    overallSummary
  };

  return <DashboardAutoRefresh initialData={initialData} groupScope={groupScope} />;
}
