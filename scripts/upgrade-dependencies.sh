#!/usr/bin/env bash
# upgrade-dependencies.sh
#
# Project-agnostic dependency upgrader. Works in any project (duplistatus,
# transrewrt, ai-i18n-tools, ...) with no edits: the package manager, the
# workspace packages, and each package's verify command are auto-detected.
#
#   1. Upgrades dev tools (Node/npm/PM/ncu) via upgrade-tools.sh.
#   2. Build-safe upgrades per workspace package: ncu --upgrade resolves latest
#      versions (with ESLint / TypeScript peer gates), then install+verify from
#      the workspace root. On failure, each bump is applied by editing
#      package.json and reinstalling at the root - not via `pnpm add`, which
#      pnpm rejects at the workspace root and which makes ncu --doctor look for
#      a lockfile in nested package directories.
#   3. Security: audit + audit fix. For a vulnerable DIRECT dependency that
#      doctor had to revert (the safe version breaks the build), it force-applies
#      the safe version anyway and reports the build errors so the code can be
#      made compatible (a shell script cannot fix the code itself).
#   4. Optional project reminder: if scripts/check-domutils-compat.js exists,
#      run it after the upgrades so a temporary compatibility wrapper is not
#      forgotten. Projects without that file skip this step.
#
# Shells cannot export environment changes to a parent process; nvm must run in
# your interactive shell (see https://github.com/nvm-sh/nvm/issues/2124). Run:
#   source ./scripts/upgrade-dependencies.sh
# This file aborts if executed as ./scripts/upgrade-dependencies.sh unless CI=1
# or UPGRADE_ALLOW_EXEC=1 (for automation).
#

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# shellcheck source=scripts/upgrade-common.sh
. "$SCRIPT_DIR/upgrade-common.sh"

if [ -n "${BASH_VERSION:-}" ] && [ "${BASH_SOURCE[0]}" = "${0}" ]; then
  if [ -z "${UPGRADE_ALLOW_EXEC:-}" ] && [ -z "${CI:-}" ]; then
    echo "Abort: run this script with source so nvm applies to your current shell." >&2
    echo "  source ${SCRIPT_DIR}/upgrade-dependencies.sh" >&2
    echo "(Automation: set CI=1 or UPGRADE_ALLOW_EXEC=1 to allow execution without source.)" >&2
    exit 1
  fi
fi

# --- tools phase --------------------------------------------------------------
# Source upgrade-tools.sh for its function only, then run it. Restore any caller
# value of UPGRADE_TOOLS_SUPPRESS_DONE afterwards.
_run_tools_phase() {
  local had_prev=0 prev=
  if [ -n "${UPGRADE_TOOLS_SUPPRESS_DONE+x}" ]; then
    prev=$UPGRADE_TOOLS_SUPPRESS_DONE
    had_prev=1
  fi
  export UPGRADE_TOOLS_SUPPRESS_DONE=1
  export UPGRADE_TOOLS_DEFINE_ONLY=1
  # shellcheck source=scripts/upgrade-tools.sh
  . "${SCRIPT_DIR}/upgrade-tools.sh"
  unset UPGRADE_TOOLS_DEFINE_ONLY
  _upgrade_tools
  if [ "$had_prev" -eq 1 ]; then
    export UPGRADE_TOOLS_SUPPRESS_DONE=$prev
  else
    unset UPGRADE_TOOLS_SUPPRESS_DONE
  fi
}

# --- snapshot (safety net) ----------------------------------------------------
# Copy files with /usr/bin/cp. This script is meant to be sourced, so a
# shell alias such as `cp='cp -i'` would otherwise prompt on every overwrite
# of package.json / lockfiles.
_snapshot_manifests() {
  SNAPSHOT_DIR=$(mktemp -d 2>/dev/null || mktemp -d -t upgrade-deps)
  upgrade_log "🧷  Snapshotting manifests to ${SNAPSHOT_DIR} (restore manually if needed)..."
  local i=0 d
  : > "$SNAPSHOT_DIR/dirs.txt"
  for d in "${WORKSPACE_DIRS[@]}"; do
    if [ -f "$d/package.json" ]; then
      /usr/bin/cp "$d/package.json" "$SNAPSHOT_DIR/package.${i}.json"
      printf '%s\n' "$d" >> "$SNAPSHOT_DIR/dirs.txt"
      i=$((i + 1))
    fi
  done
  local lf
  for lf in pnpm-lock.yaml package-lock.json npm-shrinkwrap.json yarn.lock bun.lockb bun.lock; do
    [ -f "$REPO_ROOT/$lf" ] && /usr/bin/cp "$REPO_ROOT/$lf" "$SNAPSHOT_DIR/$lf"
  done
}

# --- ESLint peer-range gate (embedded; no external helper) --------------------
# Decide whether the latest React ESLint plugins admit the latest ESLint major.
# Exit: 0 = both plugins allow it, 1 = at least one does not, 2 = error/offline.
_eslint_peer_allows_latest() {
  PKG_MGR="$PKG_MGR" node <<'NODE'
'use strict';
const { execSync } = require('child_process');
const pm = process.env.PKG_MGR || 'pnpm';

let semver = null;
try { semver = require('semver'); } catch (e) { /* fall back to a crude check */ }

const PLUGINS = ['eslint-plugin-react', 'eslint-plugin-react-hooks'];

function jsonView(spec) {
  let raw;
  try { raw = execSync(`${pm} view ${JSON.stringify(spec)} --json`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { raw = execSync(`${pm} info ${JSON.stringify(spec)} --json`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  return JSON.parse(raw);
}

function latestEslintMajor() {
  const data = jsonView('eslint');
  const v = (data && (data['dist-tags']?.latest || data.version)) ||
    (data && Array.isArray(data.versions) ? data.versions[data.versions.length - 1] : null);
  if (!v) throw new Error('cannot resolve eslint latest version');
  return parseInt(String(v).split('.')[0], 10);
}

function peerEslintRange(pkg) {
  const data = jsonView(pkg);
  const peer = data && data.peerDependencies;
  return peer && peer.eslint;
}

try {
  const major = latestEslintMajor();
  const probe = `${major}.0.0`;
  let ok = true;
  for (const pkg of PLUGINS) {
    const range = peerEslintRange(pkg);
    if (!range || typeof range !== 'string') {
      console.error(`${pkg}: missing peerDependencies.eslint`);
      ok = false;
      continue;
    }
    let allowed;
    if (semver) {
      allowed = semver.satisfies(probe, range, { includePrerelease: true });
    } else {
      allowed = new RegExp(`(^|[^0-9])${major}([^0-9]|$)`).test(range) || /[*]|>=/.test(range);
    }
    console.error(`${pkg} peer eslint "${range}" -> ESLint ${probe} ${allowed ? 'ok' : 'no'}`);
    if (!allowed) ok = false;
  }
  process.exit(ok ? 0 : 1);
} catch (e) {
  console.error('eslint-peer-check: ' + e.message);
  process.exit(2);
}
NODE
}

# True if any workspace package.json lists NAME in dependencies/devDependencies.
_uses_direct_dep() {
  local name=$1 d
  for d in "${WORKSPACE_DIRS[@]}"; do
    if node -e '
      const fs = require("fs");
      try {
        const p = JSON.parse(fs.readFileSync(process.argv[1] + "/package.json", "utf8"));
        const all = Object.assign({}, p.dependencies, p.devDependencies);
        process.exit(all[process.argv[2]] ? 0 : 1);
      } catch (e) { process.exit(1); }' "$d" "$name"; then
      return 0
    fi
  done
  return 1
}

# React ESLint plugins are usually transitive (e.g. via eslint-config-next), so
# a direct eslint dependency is the signal that matches real projects.
_uses_eslint() { _uses_direct_dep eslint; }

# typescript-eslint is usually transitive too; node_modules or a direct eslint
# dep is enough to know a TypeScript 7 bump will crash lint.
_uses_typescript_eslint() {
  [ -d "$REPO_ROOT/node_modules/@typescript-eslint/typescript-estree" ] && return 0
  _uses_eslint
}

_append_ncu_reject() {
  local pkg
  for pkg in "$@"; do
    [ -z "$pkg" ] && continue
    case ",${NCU_REJECT}," in
      *",$pkg,"*) ;;
      *)
        if [ -z "${NCU_REJECT}" ]; then
          NCU_REJECT="$pkg"
        else
          NCU_REJECT="${NCU_REJECT},${pkg}"
        fi
        ;;
    esac
  done
}

_compute_eslint_reject() {
  if ! _uses_eslint; then
    return 0
  fi
  upgrade_log "📦  Checking registry: do the latest React ESLint plugins allow the latest ESLint major?"
  local out rc
  out=$(_eslint_peer_allows_latest 2>&1)
  rc=$?
  printf '%s\n' "$out" | pr -o 4 -T
  if [ "$rc" -eq 0 ]; then
    upgrade_ok "Peer ranges include the latest ESLint major; upgrading the ESLint stack with everything else."
  else
    upgrade_warn "Peer ranges exclude the latest ESLint major (or the check failed); excluding the ESLint stack from the bump."
    _append_ncu_reject eslint @eslint/js eslint-plugin-react eslint-plugin-react-hooks
  fi
}

# Decide whether typescript-eslint admits the latest TypeScript major.
# Exit: 0 = yes, 1 = no, 2 = error/offline.
_typescript_peer_allows_latest() {
  PKG_MGR="$PKG_MGR" node <<'NODE'
'use strict';
const { execSync } = require('child_process');
const pm = process.env.PKG_MGR || 'pnpm';

let semver = null;
try { semver = require('semver'); } catch (e) { /* fall back to a crude check */ }

const PACKAGES = ['@typescript-eslint/typescript-estree', 'typescript-eslint'];

function jsonView(spec) {
  let raw;
  try { raw = execSync(`${pm} view ${JSON.stringify(spec)} --json`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { raw = execSync(`${pm} info ${JSON.stringify(spec)} --json`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  return JSON.parse(raw);
}

function latestTsMajor() {
  const data = jsonView('typescript');
  const v = (data && (data['dist-tags']?.latest || data.version)) ||
    (data && Array.isArray(data.versions) ? data.versions[data.versions.length - 1] : null);
  if (!v) throw new Error('cannot resolve typescript latest version');
  return parseInt(String(v).split('.')[0], 10);
}

function peerTsRange(pkg) {
  const data = jsonView(pkg);
  const peer = data && data.peerDependencies;
  return peer && peer.typescript;
}

try {
  const major = latestTsMajor();
  const probe = `${major}.0.0`;
  let ok = true;
  let found = 0;
  for (const pkg of PACKAGES) {
    let range;
    try { range = peerTsRange(pkg); }
    catch (e) {
      console.error(`${pkg}: ${e.message}`);
      continue;
    }
    if (!range || typeof range !== 'string') {
      console.error(`${pkg}: missing peerDependencies.typescript`);
      ok = false;
      found += 1;
      continue;
    }
    found += 1;
    let allowed;
    if (semver) {
      allowed = semver.satisfies(probe, range, { includePrerelease: true });
    } else {
      allowed = new RegExp(`(^|[^0-9])${major}([^0-9]|$)`).test(range) || /[*]|>=/.test(range);
    }
    console.error(`${pkg} peer typescript "${range}" -> TypeScript ${probe} ${allowed ? 'ok' : 'no'}`);
    if (!allowed) ok = false;
  }
  if (found === 0) throw new Error('could not read typescript-eslint peer ranges');
  process.exit(ok ? 0 : 1);
} catch (e) {
  console.error('typescript-peer-check: ' + e.message);
  process.exit(2);
}
NODE
}

_compute_typescript_reject() {
  if ! _uses_direct_dep typescript; then
    return 0
  fi
  if ! _uses_typescript_eslint; then
    return 0
  fi
  upgrade_log "📦  Checking registry: does typescript-eslint allow the latest TypeScript major?"
  local out rc
  out=$(_typescript_peer_allows_latest 2>&1)
  rc=$?
  printf '%s\n' "$out" | pr -o 4 -T
  if [ "$rc" -eq 0 ]; then
    upgrade_ok "Peer ranges include the latest TypeScript major; upgrading typescript with everything else."
  else
    upgrade_warn "Peer ranges exclude the latest TypeScript major (or the check failed); leaving typescript pinned."
    _append_ncu_reject typescript
  fi
}

_compute_ncu_reject() {
  NCU_REJECT=""
  _compute_eslint_reject
  _compute_typescript_reject
}

# --- build-safe upgrade per package (workspace-aware; not ncu --doctor) -------
# ncu --doctor is wrong in pnpm workspaces:
#   1. Bisection runs `pnpm add` at the workspace root, which pnpm rejects
#      (ERR_PNPM_ADDING_TO_ROOT) unless -w / ignore-workspace-root-check.
#   2. Doctor reads/writes the lockfile in cwd, but the lockfile lives at the
#      workspace root, so nested packages get ENOENT and false ✗ marks.
# ncu --upgrade still resolves latest versions. Install and bisection always
# run `$PKG_MGR install` from REPO_ROOT after editing the package's package.json.

_copy_root_lockfiles_to() {
  local dest=$1 lf
  mkdir -p "$dest"
  while IFS= read -r lf; do
    [ -z "$lf" ] && continue
    [ -f "$REPO_ROOT/$lf" ] && /usr/bin/cp -a "$REPO_ROOT/$lf" "$dest/$lf"
  done < <(lockfile_names)
}

_restore_root_lockfiles_from() {
  local src=$1 lf
  while IFS= read -r lf; do
    [ -z "$lf" ] && continue
    [ -f "$src/$lf" ] && /usr/bin/cp -a "$src/$lf" "$REPO_ROOT/$lf"
  done < <(lockfile_names)
}

# Install from the workspace root (where the lockfile lives). Optional log
# path tees output. Exit status is the package manager's, not tee/pr's.
_install_workspace() {
  local logf=${1:-}
  if [ -n "$logf" ]; then
    (cd "$REPO_ROOT" && "$PKG_MGR" install) 2>&1 | tee -a "$logf" | pr -o 4 -T
  else
    (cd "$REPO_ROOT" && "$PKG_MGR" install) 2>&1 | pr -o 4 -T
  fi
  return "${PIPESTATUS[0]}"
}

_run_verify() {
  local dir=$1 verify=$2
  (cd "$dir" && eval "$verify")
}

# Same as _run_verify but tees to LOGF. Exit status is verify's, not tee/pr's.
_run_verify_logged() {
  local dir=$1 verify=$2 logf=$3
  _run_verify "$dir" "$verify" 2>&1 | tee -a "$logf" | pr -o 4 -T
  return "${PIPESTATUS[0]}"
}

# Print name<TAB>old<TAB>new for every dependency range that changed.
_dep_changes() {
  node -e '
    const fs = require("fs");
    const fields = ["dependencies", "devDependencies", "optionalDependencies"];
    const collect = (p) => {
      const o = {};
      for (const f of fields) Object.assign(o, p[f] || {});
      return o;
    };
    const a = collect(JSON.parse(fs.readFileSync(process.argv[1], "utf8")));
    const b = collect(JSON.parse(fs.readFileSync(process.argv[2], "utf8")));
    for (const k of Object.keys(b)) {
      if (a[k] !== b[k]) process.stdout.write(k + "\t" + (a[k] || "(absent)") + "\t" + b[k] + "\n");
    }
  ' "$1" "$2"
}

# Replace NAME's version string in package.json without re-serializing the file.
_set_dep_version() {
  node -e '
    const fs = require("fs");
    const file = process.argv[1], name = process.argv[2], version = process.argv[3];
    const text = fs.readFileSync(file, "utf8");
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("(\"" + esc + "\"\\s*:\\s*\")[^\"]*(\")");
    if (!re.test(text)) process.exit(1);
    fs.writeFileSync(file, text.replace(re, "$1" + version + "$2"));
  ' "$1" "$2" "$3"
}

_doctor_upgrade_dir() {
  local dir=$1
  local label
  label=$(dir_label "$dir")

  if [ ! -f "$dir/package.json" ]; then
    upgrade_warn "Skipping ${label}: no package.json."
    return 0
  fi

  local verify
  verify=$(detect_verify_cmd "$dir")

  if [ -z "$verify" ]; then
    upgrade_warn "📦  [${label}] No typecheck/lint/build script; upgrading without build verification."
    (cd "$dir" && run_step ncu --upgrade --packageManager "$PKG_MGR" ${NCU_REJECT:+-x "$NCU_REJECT"}) || true
    return 0
  fi

  local logf safe_label work
  safe_label=$(printf '%s' "$label" | tr '/ .' '___')
  logf="$SNAPSHOT_DIR/doctor.${safe_label}.log"
  work="$SNAPSHOT_DIR/work.${safe_label}"
  mkdir -p "$work"
  : > "$logf"
  /usr/bin/cp "$dir/package.json" "$work/package.orig.json"
  _copy_root_lockfiles_to "$work/lock.orig"

  upgrade_log "📦  [${label}] build-safe upgrade (verify: ${verify})"

  upgrade_log "   ↳ running verify before upgrading"
  if ! _run_verify_logged "$dir" "$verify" "$logf"; then
    upgrade_warn "   ↳ [${label}] verify already fails on the current tree. Fix the existing build, then re-run."
    return 0
  fi

  upgrade_log "   ↳ resolving latest versions (ncu --upgrade)"
  (cd "$dir" && ncu --upgrade --packageManager "$PKG_MGR" ${NCU_REJECT:+-x "$NCU_REJECT"}) 2>&1 | tee -a "$logf" | pr -o 4 -T || true

  if cmp -s "$dir/package.json" "$work/package.orig.json"; then
    upgrade_ok "   ↳ [${label}] already up to date (within the reject list)."
    return 0
  fi

  /usr/bin/cp "$dir/package.json" "$work/package.upgraded.json"

  upgrade_log "   ↳ installing all upgrades and re-running verify"
  local batch_ok=0
  if _install_workspace "$logf"; then
    if _run_verify_logged "$dir" "$verify" "$logf"; then
      batch_ok=1
    fi
  fi
  if [ "$batch_ok" -eq 1 ]; then
    upgrade_ok "   ↳ [${label}] all upgrades passed verification."
    return 0
  fi

  upgrade_warn "   ↳ [${label}] batch verify failed; identifying broken dependencies"
  /usr/bin/cp "$work/package.orig.json" "$dir/package.json"
  _restore_root_lockfiles_from "$work/lock.orig"
  _install_workspace "$logf" || upgrade_warn "   ↳ restore install returned non-zero."

  /usr/bin/cp "$work/package.orig.json" "$work/package.good.json"
  _copy_root_lockfiles_to "$work/lock.good"

  local changes name oldv newv dir_reverted=""
  changes=$(_dep_changes "$work/package.orig.json" "$work/package.upgraded.json")
  while IFS=$'\t' read -r name oldv newv; do
    [ -n "$name" ] || continue
    /usr/bin/cp "$work/package.good.json" "$dir/package.json"
    if ! _set_dep_version "$dir/package.json" "$name" "$newv"; then
      printf '  ✗ %s %s → %s (not found in package.json)\n' "$name" "$oldv" "$newv" | tee -a "$logf"
      dir_reverted="${dir_reverted}"$'\n'"${name}"
      continue
    fi
    upgrade_log "   ↳ trying ${name} ${oldv} → ${newv}"
    if ! _install_workspace "$logf"; then
      printf '  ✗ %s %s → %s (install failed)\n' "$name" "$oldv" "$newv" | tee -a "$logf"
      dir_reverted="${dir_reverted}"$'\n'"${name}"
      /usr/bin/cp "$work/package.good.json" "$dir/package.json"
      _restore_root_lockfiles_from "$work/lock.good"
      _install_workspace "$logf" || true
      continue
    fi
    if _run_verify "$dir" "$verify" > "$work/verify.out" 2>&1; then
      printf '  ✓ %s %s → %s\n' "$name" "$oldv" "$newv" | tee -a "$logf"
      /usr/bin/cp "$dir/package.json" "$work/package.good.json"
      _copy_root_lockfiles_to "$work/lock.good"
    else
      printf '  ✗ %s %s → %s\n' "$name" "$oldv" "$newv" | tee -a "$logf"
      tail -n 30 "$work/verify.out" | tee -a "$logf" | pr -o 4 -T || true
      dir_reverted="${dir_reverted}"$'\n'"${name}"
      /usr/bin/cp "$work/package.good.json" "$dir/package.json"
      _restore_root_lockfiles_from "$work/lock.good"
      _install_workspace "$logf" || true
    fi
  done <<< "$changes"

  /usr/bin/cp "$work/package.good.json" "$dir/package.json"
  _restore_root_lockfiles_from "$work/lock.good"
  _install_workspace "$logf" || upgrade_warn "   ↳ final install returned non-zero."

  if [ -n "$(printf '%s\n' $dir_reverted | grep -v '^$')" ]; then
    upgrade_warn "   ↳ build-breaking upgrades reverted in ${label}: $(printf '%s ' $dir_reverted)"
    REVERTED_PKGS="${REVERTED_PKGS}"$'\n'"${dir_reverted}"
  fi
  return 0
}

# --- package-manager audit wrappers -------------------------------------------
_pm_audit() {
  case "$PKG_MGR" in
    pnpm) (cd "$REPO_ROOT" && pnpm audit) ;;
    npm) (cd "$REPO_ROOT" && npm audit) ;;
    yarn) (cd "$REPO_ROOT" && (yarn npm audit 2>/dev/null || yarn audit)) ;;
    bun) (cd "$REPO_ROOT" && (bun audit 2>/dev/null || true)) ;;
    *) : ;;
  esac
}

_pm_audit_json() {
  case "$PKG_MGR" in
    pnpm) (cd "$REPO_ROOT" && pnpm audit --json 2>/dev/null) ;;
    npm) (cd "$REPO_ROOT" && npm audit --json 2>/dev/null) ;;
    yarn) (cd "$REPO_ROOT" && yarn npm audit --json 2>/dev/null) ;;
    bun) (cd "$REPO_ROOT" && bun audit --json 2>/dev/null) ;;
    *) echo "" ;;
  esac
}

_pm_audit_fix() {
  case "$PKG_MGR" in
    pnpm) (cd "$REPO_ROOT" && pnpm audit --fix override) ;;
    npm) (cd "$REPO_ROOT" && npm audit fix) ;;
    yarn) (cd "$REPO_ROOT" && (yarn npm audit --fix 2>/dev/null || true)) ;;
    bun) upgrade_warn "bun has no automatic audit fix; skipping." ;;
    *) : ;;
  esac
}

# Run the package manager's peer-dependency checker. Only pnpm ships a
# first-class `pnpm peers check`; other managers have no direct equivalent, so
# this is treated as "unsupported" for them. Exit status mirrors the tool:
# non-zero means peer issues were found.
_pm_peers_check() {
  case "$PKG_MGR" in
    pnpm) (cd "$REPO_ROOT" && pnpm peers check 2>&1) ;;
    *) return 2 ;;
  esac
}

# Merge duplicate exact-version entries for the same package name in
# pnpm-workspace.yaml's `minimumReleaseAgeExclude` into a single
# "name@v1 || v2" disjunction. pnpm's lockfile verifier consults only the
# FIRST matching name rule per package (pnpm#12463), so separate "pkg@a" and
# "pkg@b" lines make every version except the first silently fail the
# supply-chain check - which aborts `pnpm install` and therefore any fix that
# `audit --fix override` / loose-mode auto-collect just wrote. pnpm-only;
# no-op for other managers or when the file/key is absent.
_dedupe_min_release_age_exclude() {
  [ "${PKG_MGR:-}" = "pnpm" ] || return 0
  local wf="$REPO_ROOT/pnpm-workspace.yaml"
  [ -f "$wf" ] || return 0
  local changed
  changed=$(WF="$wf" node <<'NODE'
'use strict';
const fs = require('fs');
const file = process.env.WF;
let text;
try { text = fs.readFileSync(file, 'utf8'); } catch (e) { process.exit(0); }
const nl = text.includes('\r\n') ? '\r\n' : '\n';
const lines = text.split(/\r?\n/);

let start = -1;
for (let i = 0; i < lines.length; i++) {
  if (/^minimumReleaseAgeExclude:\s*(#.*)?$/.test(lines[i])) { start = i; break; }
}
if (start === -1) process.exit(0);

const itemRe = /^(\s*)-\s+(.*\S)\s*$/;
let end = start + 1;
const items = [];
let indent = null;
while (end < lines.length && itemRe.test(lines[end])) {
  const m = lines[end].match(itemRe);
  if (indent === null) indent = m[1];
  items.push(m[2]);
  end++;
}
if (items.length === 0) process.exit(0);

function splitNameVer(entry) {
  let e = entry.trim();
  if ((e.startsWith('"') && e.endsWith('"')) || (e.startsWith("'") && e.endsWith("'"))) {
    e = e.slice(1, -1);
  }
  const scoped = e.startsWith('@');
  const at = scoped ? e.indexOf('@', 1) : e.indexOf('@');
  if (at === -1) return { name: e, versions: null };
  const versions = e.slice(at + 1).split('||').map(s => s.trim()).filter(Boolean);
  return { name: e.slice(0, at), versions };
}

const order = [];
const byName = new Map();
for (const it of items) {
  const { name, versions } = splitNameVer(it);
  if (!byName.has(name)) { byName.set(name, { nameOnly: false, versions: [] }); order.push(name); }
  const rec = byName.get(name);
  if (versions === null) rec.nameOnly = true;
  else for (const v of versions) if (!rec.versions.includes(v)) rec.versions.push(v);
}

// Quote values YAML would otherwise misparse - notably scoped packages whose
// spec starts with '@' (a reserved indicator), plus other indicator/flow
// characters and embedded ": "/" #". JSON double-quote form is valid YAML and
// keeps the dedupe idempotent against an already-quoted file.
function yamlScalar(s) {
  const needsQuote =
    /^[\s@`>|*&!%#?:,'"\[\]{}-]/.test(s) || /:(\s|$)/.test(s) || /\s#/.test(s);
  return needsQuote ? JSON.stringify(s) : s;
}

const newItems = order.map((name) => {
  const rec = byName.get(name);
  // A bare name excludes every version, so it subsumes any version pins.
  const raw = rec.nameOnly ? name : `${name}@${rec.versions.join(' || ')}`;
  return yamlScalar(raw);
});

if (newItems.length === items.length && newItems.every((v, i) => v === items[i])) {
  process.exit(0);
}

const ind = indent === null ? '  ' : indent;
const rebuilt = newItems.map((v) => `${ind}- ${v}`);
const out = lines.slice(0, start + 1).concat(rebuilt, lines.slice(end));
fs.writeFileSync(file, out.join(nl));
process.stdout.write('changed');
NODE
) || changed=""
  if [ -n "$changed" ]; then
    upgrade_log "🧹  Merged duplicate minimumReleaseAgeExclude entries in pnpm-workspace.yaml (pnpm#12463 workaround)."
  fi
}

_audit_count() {
  printf '%s' "$1" | node -e '
    let s = "";
    process.stdin.on("data", d => (s += d));
    process.stdin.on("end", () => {
      try {
        const a = JSON.parse(s);
        let t = 0;
        if (a.metadata && a.metadata.vulnerabilities) {
          const v = a.metadata.vulnerabilities;
          t = (v.total != null) ? v.total : Object.values(v).reduce((x, y) => x + (typeof y === "number" ? y : 0), 0);
        } else if (a.advisories) {
          t = Object.keys(a.advisories).length;
        } else if (a.vulnerabilities) {
          t = Object.keys(a.vulnerabilities).length;
        }
        process.stdout.write(String(t));
      } catch (e) { process.stdout.write("0"); }
    });' 2>/dev/null || echo 0
}

_audit_modules() {
  printf '%s' "$1" | node -e '
    let s = "";
    process.stdin.on("data", d => (s += d));
    process.stdin.on("end", () => {
      try {
        const a = JSON.parse(s);
        const set = new Set();
        if (a.advisories) { for (const k in a.advisories) { const m = a.advisories[k].module_name; if (m) set.add(m); } }
        if (a.vulnerabilities) { for (const k in a.vulnerabilities) { set.add(k); } }
        process.stdout.write(Array.from(set).join("\n"));
      } catch (e) {}
    });' 2>/dev/null || true
}

_direct_deps() {
  local d
  for d in "${WORKSPACE_DIRS[@]}"; do
    [ -f "$d/package.json" ] || continue
    node -e '
      const fs = require("fs");
      try {
        const p = JSON.parse(fs.readFileSync(process.argv[1] + "/package.json", "utf8"));
        const all = Object.assign({}, p.dependencies, p.devDependencies, p.optionalDependencies);
        for (const k of Object.keys(all)) console.log(k);
      } catch (e) {}' "$d"
  done
}

# _diff_pkg OLD_JSON NEW_PKG_JSON: print "name<TAB>old<TAB>new" for every
# dependency whose version range changed/was added/removed between the snapshot
# and the current package.json.
_diff_pkg() {
  node -e '
    const fs = require("fs");
    const read = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return {}; } };
    const oldp = read(process.argv[1]), newp = read(process.argv[2]);
    const fields = ["dependencies", "devDependencies", "optionalDependencies"];
    const collect = p => { const o = {}; for (const f of fields) Object.assign(o, p[f] || {}); return o; };
    const a = collect(oldp), b = collect(newp);
    const out = [];
    for (const k of Object.keys(b)) { if (a[k] !== b[k]) out.push(k + "\t" + (a[k] || "(absent)") + "\t" + b[k]); }
    for (const k of Object.keys(a)) { if (!(k in b)) out.push(k + "\t" + a[k] + "\t(removed)"); }
    process.stdout.write(out.join("\n"));
  ' "$1" "$2"
}

_is_direct_dep() {
  node -e '
    const fs = require("fs");
    try {
      const p = JSON.parse(fs.readFileSync(process.argv[1] + "/package.json", "utf8"));
      const all = Object.assign({}, p.dependencies, p.devDependencies, p.optionalDependencies);
      process.exit(all[process.argv[2]] ? 0 : 1);
    } catch (e) { process.exit(1); }' "$1" "$2"
}

# --- security phase -----------------------------------------------------------
_security_phase() {
  echo ""
  upgrade_log "🔍  Checking for vulnerabilities..."
  local before_json
  before_json=$(_pm_audit_json)
  VULN_BEFORE=$(_audit_count "$before_json")
  _pm_audit 2>&1 | pr -o 4 -T || true

  upgrade_log "🔧  Applying non-breaking security fixes (${PKG_MGR} audit fix)..."
  _pm_audit_fix 2>&1 | pr -o 4 -T || true
  _dedupe_min_release_age_exclude
  run_step "$PKG_MGR" install || upgrade_warn "Install after audit fix returned non-zero."

  upgrade_log "🔍  Re-checking for vulnerabilities..."
  local after_json
  after_json=$(_pm_audit_json)
  VULN_AFTER=$(_audit_count "$after_json")
  _pm_audit 2>&1 | pr -o 4 -T || true

  local vuln_mods
  vuln_mods=$(_audit_modules "$after_json")
  SEC_REMAINING="$vuln_mods"
  if [ -z "$vuln_mods" ]; then
    return 0
  fi

  # Force set = remaining-vulnerable  ∩  reverted-by-doctor  ∩  direct-dependency.
  local reverted_sorted vuln_sorted direct_sorted force
  reverted_sorted=$(printf '%s\n' $REVERTED_PKGS | grep -v '^$' | sort -u)
  vuln_sorted=$(printf '%s\n' $vuln_mods | grep -v '^$' | sort -u)
  direct_sorted=$(_direct_deps | grep -v '^$' | sort -u)

  if [ -z "$reverted_sorted" ]; then
    upgrade_warn "Remaining vulnerabilities are not in any build-breaking direct dependency; not force-upgrading."
    return 0
  fi

  force=$(comm -12 <(printf '%s\n' "$vuln_sorted") <(printf '%s\n' "$reverted_sorted"))
  force=$(comm -12 <(printf '%s\n' "$force" | grep -v '^$' | sort -u) <(printf '%s\n' "$direct_sorted"))
  force=$(printf '%s\n' "$force" | grep -v '^$')

  if [ -z "$force" ]; then
    upgrade_warn "Remaining vulnerabilities are transitive or not in a build-breaking direct dependency; not force-upgrading."
    return 0
  fi

  upgrade_warn "⚠  Force-upgrading vulnerable direct dependencies that previously broke the build (code may need fixing):"
  printf '    - %s\n' $force
  FORCED_PKGS="$force"

  local pkg d
  for pkg in $force; do
    for d in "${WORKSPACE_DIRS[@]}"; do
      if _is_direct_dep "$d" "$pkg"; then
        upgrade_log "   ↳ forcing ${pkg} to latest in $(dir_label "$d")"
        (cd "$d" && run_step ncu --upgrade --packageManager "$PKG_MGR" --filter "$pkg") || true
      fi
    done
  done
  run_step "$PKG_MGR" install || upgrade_warn "Install after forced upgrades returned non-zero."

  upgrade_log "🔍  Verifying the build after forced security upgrades..."
  SEC_VERIFY_FAILED=0
  SEC_VERIFY_LOG="$SNAPSHOT_DIR/security-verify.log"
  : > "$SEC_VERIFY_LOG"
  for d in "${WORKSPACE_DIRS[@]}"; do
    local v label
    v=$(detect_verify_cmd "$d")
    [ -z "$v" ] && continue
    label=$(dir_label "$d")
    echo "=== verify: ${label} (${v}) ===" >> "$SEC_VERIFY_LOG"
    (cd "$d" && eval "$v") >> "$SEC_VERIFY_LOG" 2>&1 || SEC_VERIFY_FAILED=1
  done

  if [ "$SEC_VERIFY_FAILED" -eq 1 ]; then
    upgrade_err "❌  The build is broken after forced security upgrades. The fixed versions are LEFT IN PLACE so the code can be updated for compatibility."
    upgrade_err "    Forced packages: $(printf '%s ' $force)"
    upgrade_err "    Full verify output: ${SEC_VERIFY_LOG}"
    echo ""
    tail -n 80 "$SEC_VERIFY_LOG" | pr -o 4 -T || true
  else
    upgrade_ok "✔  The build still passes after the forced security upgrades."
  fi
}

# --- peer dependency phase ----------------------------------------------------
# Surface unmet peer dependencies after all upgrades/installs have settled.
# This is informational and never changes the exit status: peer ranges are a
# resolution concern the build-safe doctor pass does not exercise (e.g. a tool
# whose peer range a dependency no longer satisfies, or a stale override that
# rewrites a peer range), so they would otherwise stay invisible.
_peers_phase() {
  PEER_ISSUES=""
  echo ""
  upgrade_log "🔍  Checking peer dependencies..."
  local out rc
  out=$(_pm_peers_check)
  rc=$?
  if [ "$rc" -eq 2 ] && [ -z "$out" ]; then
    upgrade_warn "   ↳ ${PKG_MGR} has no peer-dependency checker; skipping."
    return 0
  fi
  printf '%s\n' "$out" | pr -o 4 -T
  if [ "$rc" -ne 0 ]; then
    PEER_ISSUES="$out"
    upgrade_warn "   ↳ Peer dependency issues found (non-fatal; review in the summary)."
  else
    upgrade_ok "   ↳ No peer dependency issues."
  fi
  return 0
}

# --- optional project reminder ------------------------------------------------
# Run a project-provided compatibility check after upgrades. The file is
# optional so this upgrader stays usable in projects that do not ship it.
# Informational only: a "keep the wrapper" result never fails the upgrade.
_compat_reminder_phase() {
  COMPAT_REMINDER=""
  local check="$REPO_ROOT/scripts/check-domutils-compat.js"
  [ -f "$check" ] || return 0

  echo ""
  upgrade_log "🔍  Checking whether packages/domutils-compat can be removed..."
  local out rc
  out=$(cd "$REPO_ROOT" && node "$check" 2>&1)
  rc=$?
  printf '%s\n' "$out" | pr -o 4 -T
  COMPAT_REMINDER="$out"
  if [ "$rc" -ne 0 ]; then
    upgrade_warn "   ↳ Compatibility check returned non-zero (non-fatal; review in the summary)."
  elif printf '%s\n' "$out" | grep -q 'No installed package still needs the wrapper'; then
    upgrade_warn "   ↳ The wrapper can be removed. See the summary and packages/domutils-compat/README.md."
  else
    upgrade_ok "   ↳ Reminder recorded. Review the summary after the upgrade."
  fi
  return 0
}

# --- summary ------------------------------------------------------------------
_print_summary() {
  echo ""
  echo "================================"
  echo "📋  Upgrade summary"
  echo "================================"

  # Packages actually upgraded: compare each snapshot package.json to the current
  # one (captures doctor-kept upgrades and forced security upgrades alike).
  upgrade_log "Packages upgraded (package.json changes):"
  local any=0 idx=0 d snap changes
  if [ -f "$SNAPSHOT_DIR/dirs.txt" ]; then
    while IFS= read -r d; do
      snap="$SNAPSHOT_DIR/package.${idx}.json"
      idx=$((idx + 1))
      [ -f "$snap" ] || continue
      [ -f "$d/package.json" ] || continue
      changes=$(_diff_pkg "$snap" "$d/package.json")
      if [ -n "$changes" ]; then
        any=1
        echo "    [$(dir_label "$d")]"
        printf '%s\n' "$changes" | while IFS=$'\t' read -r name oldv newv; do
          [ -n "$name" ] && printf '      - %s: %s -> %s\n' "$name" "$oldv" "$newv"
        done
      fi
    done < "$SNAPSHOT_DIR/dirs.txt"
  fi
  if [ "$any" -eq 0 ]; then
    upgrade_ok "    None - no package.json versions changed."
  fi

  echo ""
  local reverted
  reverted=$(printf '%s\n' $REVERTED_PKGS | grep -v '^$' | sort -u)
  if [ -n "$reverted" ]; then
    upgrade_warn "Build-breaking upgrades skipped (kept at the highest version that passes verification):"
    printf '    - %s\n' $reverted
  else
    upgrade_ok "No build-breaking upgrades: every available upgrade passed verification."
  fi

  echo ""
  upgrade_log "Vulnerabilities: ${VULN_BEFORE:-?} before -> ${VULN_AFTER:-?} after audit fix."
  if [ -n "${FORCED_PKGS:-}" ]; then
    upgrade_warn "Security: force-upgraded these direct deps - review the code for compatibility:"
    printf '    - %s\n' $FORCED_PKGS
    if [ "${SEC_VERIFY_FAILED:-0}" -eq 1 ]; then
      upgrade_err "    Build currently FAILS - see ${SEC_VERIFY_LOG}"
    fi
  fi
  local remaining
  remaining=$(printf '%s\n' ${SEC_REMAINING:-} | grep -v '^$' | sort -u)
  if [ -n "$remaining" ]; then
    upgrade_warn "Vulnerabilities still present (transitive or unresolved):"
    printf '    - %s\n' $remaining
  fi

  echo ""
  if [ -n "${PEER_ISSUES:-}" ]; then
    upgrade_warn "Peer dependency issues (not auto-fixed; review manually):"
    printf '%s\n' "$PEER_ISSUES" | pr -o 4 -T
  else
    upgrade_ok "Peer dependencies: no issues."
  fi

  echo ""
  if [ -n "${COMPAT_REMINDER:-}" ]; then
    upgrade_log "domutils-compat reminder:"
    printf '%s\n' "$COMPAT_REMINDER" | pr -o 4 -T
    echo ""
  fi

  upgrade_log "Manifest snapshot (restore if needed): ${SNAPSHOT_DIR}"
  echo ""
}

# --- main ---------------------------------------------------------------------
_upgrade_dependencies() {
  local orig_pwd=$PWD
  cd "$REPO_ROOT" || return 1

  local PKG_MGR NCU_REJECT SNAPSHOT_DIR
  local REVERTED_PKGS="" FORCED_PKGS="" SEC_REMAINING="" SEC_VERIFY_LOG=""
  local VULN_BEFORE="" VULN_AFTER="" SEC_VERIFY_FAILED=0 PEER_ISSUES="" COMPAT_REMINDER=""
  local -a WORKSPACE_DIRS=()

  echo ""
  echo "--------------------------------"
  echo "🔄 Upgrading dependencies "
  echo "--------------------------------"

  PKG_MGR=$(detect_pkg_mgr)
  upgrade_log "📦  Detected package manager: ${PKG_MGR}"

  _run_tools_phase
  cd "$REPO_ROOT" || return 1

  local dirs line
  dirs=$(detect_workspace_dirs)
  while IFS= read -r line; do
    [ -n "$line" ] && WORKSPACE_DIRS+=("$line")
  done <<< "$dirs"
  upgrade_log "📦  Workspace packages to upgrade:"
  printf '    - %s\n' "${WORKSPACE_DIRS[@]}"

  _snapshot_manifests
  _compute_ncu_reject

  local d
  for d in "${WORKSPACE_DIRS[@]}"; do
    _doctor_upgrade_dir "$d"
  done

  upgrade_log "⬆️  Reconciling the workspace lockfile (${PKG_MGR} install)..."
  _dedupe_min_release_age_exclude
  run_step "$PKG_MGR" install || upgrade_warn "Reconciling install returned non-zero."

  upgrade_log "🌐  Updating browserslist database..."
  run_step npx --yes update-browserslist-db@latest || true

  upgrade_ok "✅  Build-safe dependency upgrade completed"

  _security_phase
  _peers_phase
  _compat_reminder_phase
  _print_summary

  cd "$orig_pwd" 2>/dev/null || true

  if [ "${SEC_VERIFY_FAILED:-0}" -eq 1 ]; then
    return 1
  fi
  return 0
}

if [ -n "${BASH_VERSION:-}" ] && [ "${BASH_SOURCE[0]}" != "${0}" ]; then
  _upgrade_dependencies "$@"
  return $?
fi

_upgrade_dependencies "$@"
exit $?
