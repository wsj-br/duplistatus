#!/usr/bin/env bash
set -euo pipefail

# Delete failed / cancelled / timed-out / startup_failure GitHub Actions runs
# for the current repository. Prune successful Deploy documentation, Docker
# image, and pages-build-deployment runs down to the newest KEEP runs of each
# workflow, and delete every successful Dependabot Updates run.
#
# Usage:
#   ./scripts/cleanup-actions.sh
#   ./scripts/cleanup-actions.sh --dry-run
#   ./scripts/cleanup-actions.sh --yes
#   pnpm actions:cleanup
#   pnpm actions:cleanup:dry

DRY_RUN=false
YES=false
LIMIT=1000
KEEP=3

# Conclusions treated as "failed or stopped".
CONCLUSIONS=(failure cancelled timed_out startup_failure)

# selector|display name|retain
# selector is a workflow file or the workflow name (`gh run list --workflow`).
# retain is "-" to use --keep, or "0" to delete every successful run.
# Deploy documentation is .github/workflows/deploy-docs.yml.
# Docker image is .github/workflows/docker-image.yml.
# Dependabot Updates is the GitHub-managed workflow from .github/dependabot.yml.
# pages-build-deployment is GitHub's legacy Pages workflow.
WORKFLOWS=(
  "deploy-docs.yml|Deploy documentation|-"
  "docker-image.yml|Build and Publish Docker Image|-"
  "pages-build-deployment|pages-build-deployment|-"
  "Dependabot Updates|Dependabot Updates|0"
)

for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=true ;;
    -y|--yes) YES=true ;;
    --limit=*) LIMIT="${arg#*=}" ;;
    --keep=*) KEEP="${arg#*=}" ;;
    -h|--help)
      cat <<'EOF'
Usage: ./scripts/cleanup-actions.sh [--dry-run] [--yes] [--limit=N] [--keep=N]

Deletes GitHub Actions workflow runs whose conclusion is failure, cancelled,
timed_out, or startup_failure, plus any runs still in cancelled status.

Also deletes successful runs of Deploy documentation, Build and Publish Docker
Image, and pages-build-deployment, keeping the newest --keep runs of each
workflow (default: 3). Every successful Dependabot Updates run is deleted.
Queued and in-progress runs are not deleted.

Options:
  --dry-run     List matching runs without deleting them.
  -y, --yes     Delete without an interactive confirmation prompt.
  --limit=N     Max runs to scan per query (default: 1000).
  --keep=N      Successful Deploy documentation, Docker image, and
                pages-build-deployment runs to keep per workflow (default: 3).
  -h, --help    Show this help.

Requires GitHub CLI (`gh`) authenticated for this repository (`gh auth login`).
EOF
      exit 0
      ;;
    --limit)
      echo "Error: use --limit=<N> (e.g. --limit=500)" >&2
      exit 1
      ;;
    --keep)
      echo "Error: use --keep=<N> (e.g. --keep=3)" >&2
      exit 1
      ;;
    *)
      echo "Unknown argument: $arg" >&2
      exit 1
      ;;
  esac
done

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "Missing required command: $1" >&2
    exit 1
  }
}

fail() {
  echo "Error: $*" >&2
  exit 1
}

# Unique by run id (field 1), then newest createdAt (field 5) first.
prepare_rows() {
  local file=$1
  [[ -s "$file" ]] || return 0
  sort -t $'\t' -u -k1,1 "$file" -o "$file"
  sort -t $'\t' -s -k5,5r "$file" -o "$file"
}

row_count() {
  local file=$1
  local n=0
  if [[ -s "$file" ]]; then
    n=$(wc -l <"$file" | tr -d '[:space:]')
  fi
  printf '%s\n' "$((10#$n))"
}

join_labels() {
  local joined=""
  local label
  for label in "$@"; do
    if [[ -n "$joined" ]]; then
      joined+=", "
    fi
    joined+="$label"
  done
  printf '%s\n' "$joined"
}

print_section() {
  local heading=$1
  local file=$2
  local count
  count="$(row_count "$file")"
  if [[ "$count" == "0" ]]; then
    echo "${heading}: none"
    return
  fi
  echo "${heading} (${count}):"
  local id conclusion workflow title created
  while IFS=$'\t' read -r id conclusion workflow title created; do
    [[ -n "$id" ]] || continue
    printf '  %-12s  %-16s  %-20s  %s  (%s)\n' "$id" "$conclusion" "$workflow" "$title" "$created"
  done <"$file"
}

if [[ ! "$LIMIT" =~ ^[1-9][0-9]*$ ]]; then
  fail "--limit must be a positive integer (got: ${LIMIT})"
fi
if [[ ! "$KEEP" =~ ^[0-9]+$ ]]; then
  fail "--keep must be a non-negative integer (got: ${KEEP})"
fi
LIMIT=$((10#$LIMIT))
KEEP=$((10#$KEEP))

require_cmd gh
require_cmd git
require_cmd sort

git rev-parse --is-inside-work-tree >/dev/null 2>&1 || fail "Not inside a git repository."
gh auth status >/dev/null 2>&1 || fail "GitHub CLI is not authenticated. Run: gh auth login"

REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner 2>/dev/null || true)"
[[ -n "${REPO:-}" ]] || fail "Could not resolve GitHub repository (is the remote configured?)."

tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT
failed_tmp="${tmp_dir}/failed.tsv"
prune_tmp="${tmp_dir}/prune.tsv"
delete_tmp="${tmp_dir}/delete.tsv"
: >"$failed_tmp"
: >"$prune_tmp"

keep_names=()
drop_names=()
for entry in "${WORKFLOWS[@]}"; do
  rest="${entry#*|}"
  name="${rest%%|*}"
  retain="${rest#*|}"
  if [[ "$retain" == "-" ]]; then
    keep_names+=("$name")
  elif [[ "$retain" == "0" ]]; then
    drop_names+=("$name")
  else
    fail "Workflow retain value must be '-' or 0 (got: ${retain} for ${name})"
  fi
done

echo "Cleaning up GitHub Actions runs for ${REPO}"
echo "Keeping the ${KEEP} newest successful run(s) of: $(join_labels "${keep_names[@]}")."
if ((${#drop_names[@]} > 0)); then
  echo "Deleting every successful run of: $(join_labels "${drop_names[@]}")."
fi
echo ""

for conclusion in "${CONCLUSIONS[@]}"; do
  gh run list \
    --repo "$REPO" \
    --limit "$LIMIT" \
    --status completed \
    --json databaseId,conclusion,displayTitle,workflowName,createdAt \
    -q ".[] | select(.conclusion==\"${conclusion}\") | [.databaseId, .conclusion, .workflowName, .displayTitle, .createdAt] | @tsv" \
    >>"$failed_tmp"
done

# Runs that never finished as completed (cancelled / stopped mid-flight).
gh run list \
  --repo "$REPO" \
  --limit "$LIMIT" \
  --status cancelled \
  --json databaseId,conclusion,displayTitle,workflowName,createdAt,status \
  -q '.[] | [.databaseId, (.conclusion // .status), .workflowName, .displayTitle, .createdAt] | @tsv' \
  >>"$failed_tmp"

prepare_rows "$failed_tmp"

echo "Successful runs:"
for entry in "${WORKFLOWS[@]}"; do
  workflow_file="${entry%%|*}"
  rest="${entry#*|}"
  workflow_name="${rest%%|*}"
  retain="${rest#*|}"
  if [[ "$retain" == "-" ]]; then
    keep_this=$KEEP
  else
    keep_this=$((10#$retain))
  fi
  wf_tmp="${tmp_dir}/wf.tsv"

  gh run list \
    --repo "$REPO" \
    --workflow "$workflow_file" \
    --limit "$LIMIT" \
    --status success \
    --json databaseId,conclusion,displayTitle,workflowName,createdAt \
    -q '.[] | [.databaseId, .conclusion, .workflowName, .displayTitle, .createdAt] | @tsv' \
    >"$wf_tmp"

  prepare_rows "$wf_tmp"
  total="$(row_count "$wf_tmp")"

  if [[ "$total" == "0" ]]; then
    echo "  ${workflow_name}: no successful runs"
    continue
  fi

  delete_n=0
  if (( total > keep_this )); then
    delete_n=$((total - keep_this))
  fi
  keep_n=$((total - delete_n))

  cap_note=""
  if (( total == LIMIT )); then
    cap_note=" (scan capped at ${LIMIT}; older runs may remain)"
  fi

  if (( keep_this == 0 )); then
    echo "  ${workflow_name}: deleting all ${total} successful run(s)${cap_note}"
  elif (( delete_n > 0 )); then
    echo "  ${workflow_name}: keeping ${keep_n} of ${total} successful run(s); deleting ${delete_n} older${cap_note}"
  else
    echo "  ${workflow_name}: keeping all ${total} successful run(s)${cap_note}"
  fi

  before="$(row_count "$prune_tmp")"
  row_index=0
  while IFS=$'\t' read -r id conclusion workflow title created; do
    [[ -n "$id" ]] || continue
    if (( row_index < keep_this )); then
      printf '    %-12s  %-16s  %s  (%s)\n' "$id" "$conclusion" "$title" "$created"
    else
      printf '%s\t%s\t%s\t%s\t%s\n' "$id" "$conclusion" "$workflow" "$title" "$created" >>"$prune_tmp"
    fi
    row_index=$((row_index + 1))
  done <"$wf_tmp"

  added=$(($(row_count "$prune_tmp") - before))
  if (( added != delete_n )); then
    fail "${workflow_name}: expected to queue ${delete_n} older successful run(s), queued ${added}"
  fi
done
echo ""

print_section "Failed or stopped runs to delete" "$failed_tmp"
echo ""
print_section "Successful runs to delete" "$prune_tmp"

sort -t $'\t' -u -k1,1 "$failed_tmp" "$prune_tmp" -o "$delete_tmp"
count="$(row_count "$delete_tmp")"

if [[ "$count" == "0" ]]; then
  echo ""
  echo "Nothing to delete."
  exit 0
fi

echo ""
if [[ "$DRY_RUN" == "true" ]]; then
  echo "Dry run: nothing deleted (${count} run(s) would be deleted). Run pnpm actions:cleanup to delete."
  exit 0
fi

if [[ "$YES" != "true" ]]; then
  if [[ ! -t 0 ]]; then
    fail "Refusing to delete without --yes when stdin is not a TTY."
  fi
  read -r -p "Delete these ${count} run(s)? [y/N] " answer
  case "$answer" in
    y|Y|yes|YES) ;;
    *)
      echo "Aborted."
      exit 0
      ;;
  esac
fi

ok=0
fail_count=0
n=0
while IFS=$'\t' read -r id _; do
  [[ -n "$id" ]] || continue
  n=$((n + 1))
  printf '%s/%s  %s\n' "$n" "$count" "$id"
  if gh run delete "$id" --repo "$REPO" >/dev/null; then
    ok=$((ok + 1))
  else
    echo "Failed to delete ${id}" >&2
    fail_count=$((fail_count + 1))
  fi
done <"$delete_tmp"

echo ""
echo "Deleted: ${ok}, Failed: ${fail_count}"
[[ "$fail_count" -eq 0 ]] || exit 1
