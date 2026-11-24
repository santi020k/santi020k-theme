# Santi020k type family

An original, editable 0.2.0 type-design prototype by Santiago Molina. The three
Regular upright faces share redrawn humanist forms with flat terminals and
modest stroke contrast:

- **Santi020k Display:** balanced wide capitals, open bowls, and stronger strokes for headings.
- **Santi020k Text:** a double-storey `a`, open counters, and restrained spacing for reading.
- **Santi020k Mono:** a 620-unit grid with dedicated narrow and wide letterforms,
  slashed zero, distinct `I`, `l`, and `1`, and optional programming ligatures.

This is an initial drawing and spacing study, not a production-qualified typeface.
Existing website typography stays unchanged. Review the specimen before adopting
these fonts in a product. There are no bold, italic, variable, or hinted masters yet.

## Drawing revision

Revision 0.2 redraws the alphabet rather than just changing its weight: broader
bowls, balanced capitals, a double-storey `a`, flat terminals, and corrected
baseline/cap alignment. Proportional zero is open; Mono retains its slash. Mono
has dedicated forms for narrow and wide letters instead of squeezing the Text
drawings into a grid. Operators are more compact, quotes are directional, and
additional kerning pairs improve heading rhythm. These are optical refinements;
the specimen is still intended for evaluation before production adoption.

## Try the fonts

Open `specimen.html` in a browser, or serve this folder:

```sh
python3 -m http.server 8768 --bind 127.0.0.1 --directory artwork/type-family
```

Visit `http://127.0.0.1:8768/specimen.html`. The specimen works offline, offers light
and dark appearances, and allows editing code and toggling ligatures. Text is not
saved or transmitted. CSS declares only the provided Regular weight.

The `fonts/` directory contains installable TrueType files and WOFF2 web fonts.
Open a `.ttf` in your operating system's font manager to install it. For websites,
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

All three faces cover 157 code points: printable ASCII, Spanish letters and
punctuation, selected accented Latin letters, nonbreaking space, en/em dashes,
ellipsis, and typographic quote code points. Directional quotation marks have
their own drawings. This is not full Latin Extended or Unicode coverage.
HarfBuzz normalizes supported decomposed Spanish sequences to their precomposed
forms; arbitrary standalone combining marks are not supported.

Display and Text have optional `fi` and `fl` ligatures under `liga` and a small
initial `kern` table. Mono has nine substitutions under `calt`:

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

Edit `sources/glyphs.py` for letter skeletons and `build.py` for stroke weights,
spacing, accent composition, kerning, and operator drawings. The builder unions
flat-ended strokes with slightly lighter horizontals and full square dots, writes
TrueType contours and OpenType features, and produces all six
font binaries plus `manifest.json` and the generated `sources/*.fea` files. Do not
edit generated files by hand. Build dependencies are pinned; no font source is
fetched at build time. Rebuilding twice in the same environment produces identical
font hashes. Tool/platform changes may require regenerating and reviewing outputs.

Validation uses actual HarfBuzz shaping for enabled and disabled features, checks
TTF/WOFF2 parity, character coverage, Spanish normalization, visible outlines,
vertical bounds, names, grid metrics, caret tables, kerning, and manifest hashes.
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
