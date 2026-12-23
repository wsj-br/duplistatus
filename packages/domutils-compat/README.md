# domutils-compat

Temporary wrapper around patched `domutils@4.1.2`.

`pnpm-workspace.yaml` redirects every `domutils` install here so older packages can keep calling helpers such as `isTag`, which `domutils` 4.1 moved to `domhandler`.

This package is meant to be deleted. After dependency upgrades, `source ./scripts/upgrade-dependencies.sh` runs the check automatically. You can also run:

```bash
pnpm check:domutils-compat
```

Remove the wrapper only when that check reports that no installed package still needs it. Then reinstall, audit, and rebuild the app and docs.
