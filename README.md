# Mac-format backup for santi020k/santi020k-theme

This is a recovery branch, not a deployment or an app branch.

The files and history for your primary checkout are intact at commit **1bbc31796f3a843af055ac980a0cc6ea7672f29f**.

To restore it after cloning:

```sh
git fetch origin backup/mac-2026-12-07
git switch -c recovered-mac 1bbc31796f3a843af055ac980a0cc6ea7672f29f
```

See recovery.json for every local branch, stash, and linked-worktree snapshot. To recreate another branch, use the recorded commit with git branch or git switch -c. Ignored files, caches, or dangling Git objects are not included. The backup branch itself holds this index only and should never be merged or deployed.
