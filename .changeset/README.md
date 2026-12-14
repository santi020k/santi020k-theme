# Changesets

Add a changeset for user-visible theme, website, or release changes:

```bash
pnpm run changeset
```

See [theme family versions](../CONTRIBUTING.md#theme-family-versions) for the shared major and independent minor and patch releases.

Release publishes also run:

```bash
pnpm run release:tag
```

That keeps a `v<packages/santi020k-theme/package.json version>` GitHub tag for every release commit. To backfill an
older version, check out the commit that contains that version in `packages/santi020k-theme/package.json`, run the same
command, then return to your branch.
