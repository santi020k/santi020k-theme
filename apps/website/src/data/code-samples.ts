/** The files shown in the editor previews. One language per tool, colored by the published themes. */
export interface CodeSample {
  filename: string
  lang: 'kotlin' | 'lua' | 'rust' | 'swift' | 'ts'
  code: string
}

/** Every palette role appears within the first ten lines, so the headline can point at it. */
export const homeSample: CodeSample = {
  filename: 'readable.ts',
  lang: 'ts',
  code: `import { canvas, contrast } from './palette'

type Mode = 'dark' | 'light'

// Text has to stay readable on both.
function isReadable(ink: string, mode: Mode) {
  return contrast(ink, canvas[mode]) >= 4.5
}

isReadable('#888888', 'sepia')`
}

export const editorSamples = {
  neovim: {
    filename: 'init.lua',
    lang: 'lua',
    code: `-- Light by day, dark by night.
local hour = os.date("*t").hour
local day = hour > 7 and hour < 19

local function apply(mode)
  vim.o.background = mode
  vim.cmd.colorscheme("santi020k")
end

vim.o.termguicolors = true
apply(day and "light" or "dark")`
  },
  zed: {
    filename: 'mode.rs',
    lang: 'rust',
    code: `/// The appearance an editor follows.
enum Mode { Dark, Light }

impl Mode {
    fn canvas(&self) -> &'static str {
        match self {
            Mode::Dark => "#141414",
            Mode::Light => "#fafafa",
        }
    }
}

const MIN_CONTRAST: f64 = 4.5;`
  },
  jetbrains: {
    filename: 'Mode.kt',
    lang: 'kotlin',
    code: `// One palette, two appearances.
enum class Mode(val canvas: String) {
    Dark("#141414"),
    Light("#fafafa");

    fun other(): Mode =
        if (this == Dark) Light else Dark
}

const val MIN_CONTRAST = 4.5

fun main() = println(Mode.Dark.other())`
  },
  xcode: {
    filename: 'Swatch.swift',
    lang: 'swift',
    code: `import SwiftUI

/// A named color from the palette.
struct Swatch: View {
    let name: String
    var size = 48.0

    var body: some View {
        Text(name)
            .frame(width: size, height: size)
    }
}

#Preview { Swatch(name: "Keyword") }`
  }
} as const satisfies Record<string, CodeSample>

export type EditorSlug = keyof typeof editorSamples

export const isEditorSlug = (slug: string): slug is EditorSlug => Object.hasOwn(editorSamples, slug)
