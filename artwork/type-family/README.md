# Santi020k type family

An original, editable 0.4.0 type-design prototype by Santiago Molina: a wide,
circular geometric sans with flat-cut terminals, a two-storey `a`, and a
one-storey `g`. Display and Text come in Regular (400) and Medium (500); Mono
comes in Regular. These details mark it as Santi020k:

- a **slashed zero**, so "Santi020k" never reads as "SantiO2Ok";
- an **`l` with a tail** and a **flagged `1`**, so `I`, `l`, and `1` differ.

The faces:

- **Santi020k Display:** tight spacing and proportional figures for headings, and
  the slashed zero by default.
- **Santi020k Text:** open spacing, tabular figures, and an open zero for reading.
  The `zero` feature switches to the slashed form.
- **Santi020k Mono:** a 600-unit cell (the same advance as Fira Code), slab-footed
  `i`, `j`, `l`, a serifed `I`, compact `m`, `w`, `M`, `W`, a slashed zero, and
  optional programming ligatures.

This is an initial drawing and spacing study, not a production-qualified typeface.
Existing website typography stays unchanged. Review the specimen before adopting
these fonts in a product. There are no bold, italic, variable, or hinted masters yet.

## Drawing revision

Revision 0.4 changes direction. It takes its overall proportions from wide
geometric sans families such as Montserrat and Poppins, with near-circular
rounds, a medium x-height, and generous spacing. Every outline is drawn here
from parameters; no third-party outlines were traced or copied.

- **Parametric drawings:** each letter is described by its ink box. The builder
  computes centerlines per weight, so Regular and Medium land exactly on the
  baseline, the x-height, the 700 cap height, the 745 ascender, and the -200
  descender. Round forms overshoot by 8-10 units.
- **Optical sizes:** Display keeps headline proportions (x-height 525, stems
  74/97 in Regular/Medium). Text and Mono are drawn for interface sizes, with a
  545 x-height and sturdier stems (Text 86/105, Mono 82).
- **Stroke model:** an elliptical nib makes horizontals slightly thinner than
  verticals. Ends are cut flat, apexes and vertices are trimmed to the guides,
  arches thin where they leave a stem, and curves run tangentially into straight
  strokes (for example in `2` and `&`).
- **Spacing:** advance widths come from outline bounds and shape classes. Display
  is tighter than Text. Text figures share one tabular advance; Display figures are
  proportional.
- **Kerning:** generated automatically. Each letter and punctuation pair is
  measured against a neutral pair; irregular shapes (A, T, V, Y, L, P, and the
  diagonal lowercase letters) and punctuation close up, straight and round pairs
  are left alone, `r` and `f` kern only before a period or comma so "rn" never
  reads as "m", and pairs that would touch are pushed apart. Accented letters
  share their base letter's kerning through classes.
- **Hinting:** the TrueType and WOFF2 files are autohinted with ttfautohint for
  crisper small sizes on Windows; outlines are unchanged.
- **Weights:** Medium matches the color of the Medium headings the theme sites
  use today.

Earlier revisions explored rounded monoline drawings (0.1 and 0.3) and a first
flat-terminal redraw (0.2); this revision replaces them.

## Try the fonts

Open `specimen.html` in a browser, or serve this folder:

```sh
python3 -m http.server 8768 --bind 127.0.0.1 --directory artwork/type-family
```

Visit `http://127.0.0.1:8768/specimen.html`. The specimen works offline, offers light
and dark appearances, and allows editing code and toggling ligatures. Text is not
saved or transmitted. CSS declares the provided Regular (400) and Medium (500) weights.

The `fonts/` directory contains installable TrueType files and WOFF2 web fonts for
five faces. Open a `.ttf` in your operating system's font manager to install it. For websites,
copy `fonts.css` and `fonts/` together and use the corresponding font-family name.

After installing Mono, opt in through your editor's font settings. For example,
in VS Code's user settings:

```json
{
  "editor.fontFamily": "'Santi020k Mono', monospace",
  "editor.fontLigatures": "'calt' 1",
  "editor.fontWeight": "400"
}
```

Set `editor.fontLigatures` to `false` to disable substitutions. These are suggested
settings, not evidence of native editor compatibility. No settings are changed by
the build or specimen.

## Coverage and features

All five faces cover 157 code points: printable ASCII, Spanish letters and
punctuation, selected accented Latin letters, nonbreaking space, en/em dashes,
ellipsis, and typographic quote code points. Directional quotation marks have
their own drawings. This is not full Latin Extended or Unicode coverage.
HarfBuzz normalizes supported decomposed Spanish sequences to their precomposed
forms; arbitrary standalone combining marks are not supported.

Display and Text have optional `fi` and `fl` ligatures under `liga` and a
generated `kern` table. Text also offers a slashed zero under `zero`; in CSS, use
`font-variant-numeric: slashed-zero`. Mono has nine substitutions under `calt`:

```text
==  ===  !=  !==  <=  >=  =>  ->  <-
```

Each Mono ligature retains the sum of its input cell widths and has GDEF caret
positions. `&&` and `||` intentionally retain their individual characters. The
specimen shows them alongside supported ligatures for comparison. Context guards
leave unsupported adjacent operator runs such as `<=>`, `==>`, `====`, and `-->`
as individual characters. Supported operators still join beside letters, spaces,
and delimiters. This conservative rule groups ASCII `!%&*+-./:<=>?^|~` symbols;
it does not parse programming languages. Source text never changes.

## Build and validate

Python 3.11 or newer is required. Use an isolated environment; the repository's
JavaScript workspaces remain managed by their declared pnpm version.

```sh
python3 -m venv /tmp/santi020k-font-venv
/tmp/santi020k-font-venv/bin/python -m pip install -r artwork/type-family/requirements.txt
/tmp/santi020k-font-venv/bin/python artwork/type-family/build.py
/tmp/santi020k-font-venv/bin/python artwork/type-family/validate.py
```

Edit `sources/glyphs.py` for the parametric letter drawings and spacing classes,
and `build.py` for weights, spacing values, accent composition, kerning, and
operator drawings. The builder sweeps an elliptical nib along each centerline with
flat ends, tapers and clipping, unions the strokes with round dots, writes TrueType
contours and OpenType features, and produces all ten
font binaries plus `manifest.json` and the generated `sources/*.fea` files. Do not
edit generated files by hand. Build dependencies are pinned; no font source is
fetched at build time. Rebuilding twice in the same environment produces identical
font hashes. Tool/platform changes may require regenerating and reviewing outputs.

Validation uses actual HarfBuzz shaping for enabled and disabled features, checks
TTF/WOFF2 parity, character coverage, Spanish normalization, visible outlines,
vertical bounds, ink alignment to the vertical metrics, Medium stem weight,
kerning behavior, hinting tables,
tabular figures, names and weight classes,
grid metrics, caret tables, kerning, and manifest hashes.
It is a separate focused command; the repository's JS validation does not run it.

Before wider adoption, refine spacing/kerning and optical balance, run extended
small-text reading trials, add weights and italics, expand language coverage, and
test Windows/macOS/Linux rasterization. Native editor cursor movement, selection,
syntax-token boundaries, terminal alignment, and font fallback still need testing.
Browser rendering and shaping tests alone do not establish those behaviors.

## Provenance and license

The letter skeletons and operator drawings were created for this project; no
third-party font outlines were copied or renamed. The source and generated fonts
use the repository's MIT license, included here as `LICENSE`. FontTools, Shapely,
Brotli, and HarfBuzz are build/validation tools, not sources for glyph artwork.

Author: [Santiago Molina](https://santi020k.com).
