/**
 * Server-name collision helpers.
 *
 * duplistatus keeps `servers.name` unique. When two different Duplicati
 * machines report the same name, the later one is stored with a numbered
 * suffix ("oc-micro (2)", "oc-micro (3)"). The oldest server keeps the plain
 * name and existing servers are never renumbered. The suffix is part of the
 * stored name, so pages, notifications and name-based APIs show one
 * unambiguous name without per-request logic.
 */

const COLLISION_SUFFIX_PATTERN = / \(\d+\)$/;

/**
 * Removes a trailing " (N)" collision suffix so "oc-micro (2)" and "oc-micro"
 * compare as the same reported name. Names without a suffix are returned
 * unchanged.
 */
export function stripCollisionSuffix(name: string): string {
  return name.replace(COLLISION_SUFFIX_PATTERN, '');
}

/**
 * Returns reportedName when no other server uses it, otherwise the first
 * free "reportedName (N)" with N = 2, 3, ...
 *
 * @param reportedName The name reported by Duplicati (machine-name).
 * @param otherNames Names of all other servers; the caller must exclude the
 *   server being named.
 */
export function getUniqueServerName(reportedName: string, otherNames: string[]): string {
  const taken = new Set(otherNames);
  if (!taken.has(reportedName)) {
    return reportedName;
  }
  let n = 2;
  while (true) {
    const candidate = `${reportedName} (${n})`;
    if (!taken.has(candidate)) {
      return candidate;
    }
    n++;
  }
}
