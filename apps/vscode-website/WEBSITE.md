# VS Code product page

This Astro source module is composed into `apps/website` at `/vscode/`.

The canonical visual direction lives in [the brand guide](../../docs/brand-guidelines.md). Shared website colors come from `@santi020k/theme/site.css`, and type, spacing, and square corners from `apps/website/src/styles/mono.css`; keep product-specific preview colors separate from the page theme.

## Composition

The page uses the shared color chart primitives (`apps/website/src/styles/mono.css`):

- A `MonoStage` opening on the keyword role: the title, a short plain line, the copyable installation command, a filled Marketplace button with outline Open VSX and vscode.dev buttons, and the live preview.
- A live preview (`EditorPreview.astro`) with the dark and light theme side by side. Shiki colors the files in `src/data/preview-samples.ts` with the published themes at build time. Lumen lists switch the language, the contrast, and the syntax style; `src/main.js` copies the other combinations from `<template>` elements. The pair does not follow the page appearance, because it always shows both.
- Four mode panels side by side with the same four lines, each on that mode's real editor background.
- Real VS Code screenshots in one `.mono-frame` per mode with Lumen mode tabs. Captions sit outside the frame and each lossless image links to its full-size original. Screenshot assets already include their window borders and corners: do not add a second window frame.
- Ruled rows for editors, and one coverage section for syntax, languages, and extensions.
- The twelve palette roles, then the changes in version 5: old and current colors (`ReleasePalette.astro`, frozen in `src/data/preview-5.0.0.json`) and the shareable diff comparison at `#compare`. The comparison stays folded until someone opens it or follows a shared link.
- A settings recipe with a custom syntax-style list, optional settings, the generated JSON, and a copy button whose label reports the result.

Keep actual editor screenshots and theme samples faithful to their source palettes. Preserve the shared navigation and footer, reduced motion, and responsive layouts.

## Verification

Run `pnpm run validate` from the repository root. Check `/vscode/` in light and dark modes at desktop and mobile widths, including all custom lists, keyboard dismissal and selection, settings output, and copy feedback. Capture matching before/after screenshots for material visual changes.

See [README.md](README.md) for source paths, commands, and version synchronization.
