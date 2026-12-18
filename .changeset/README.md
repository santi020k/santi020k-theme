# Change files

Each Markdown file in this directory describes one change that users of a theme, library, or website can
observe. Quality reads them to choose versions, write changelogs, and prepare the release pull request:

```bash
pnpm run changeset        # runs quality release add
quality release status    # shows the versions the pending files produce
```

See [theme family versions](../CONTRIBUTING.md#theme-family-versions) for the shared major and independent minor and
patch releases.

After the release pull request on `release/next` merges, the release workflow publishes the changed packages, then
`quality release publish` creates the `v<packages/santi020k-theme/package.json version>` tag, the library tags, and
their GitHub Releases. Running it again on the same commit continues an interrupted release.
