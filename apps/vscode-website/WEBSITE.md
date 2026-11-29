# VS Code product page

This Astro source module is composed into `apps/website` at `/vscode/`.

The canonical visual direction lives in [the brand guide](../../docs/brand-guidelines.md). Shared website colors, typography, spacing, and radii come from `@santi020k/theme/site.css`; keep product-specific preview colors separate from the page theme.

## Composition

The page follows the v4 Monochrome studio shape shared with the hub (`apps/website/src/styles/mono.css`):

- A whitesmoke `MonoStage` opening: the parenthetical label, the display title with the violet period, the lede, a black Marketplace pill with outline Open VSX and vscode.dev pills, a GitHub text link, the copyable installation command, the column marks, a short meta row, and the interactive editor.
- An interactive editor with compact Lumen custom lists, keyboard navigation, visible focus, and larger touch targets. Its colors are the real theme values from `packages/santi020k-theme/themes`.
- One white `.mono-sheet` that rises over the stage, with each section opened by `MonoHeading`.
- Four ruled mode columns with each mode's real editor background, and real VS Code screenshots in one `.mono-frame` per mode with Lumen mode tabs and a paper chip. Captions sit outside the frame and each lossless image links to its full-size original. Screenshot assets already include their window borders and corners: do not add a second window frame.
- Numbered philosophy rows and ruled editor, language, and compatibility lists.
- A settings recipe with a custom syntax-style list, optional settings, the generated JSON on the stage tone, and a copy pill whose label reports the result.

Keep actual editor screenshots and theme samples faithful to their source palettes. Preserve the shared navigation and footer, independent page/preview theme selection, reduced motion, and responsive layouts.

## Verification

Run `pnpm run validate` from the repository root. Check `/vscode/` in light and dark modes at desktop and mobile widths, including all custom lists, keyboard dismissal and selection, settings output, and copy feedback. Capture matching before/after screenshots for material visual changes.

See [README.md](README.md) for source paths, commands, and version synchronization.
