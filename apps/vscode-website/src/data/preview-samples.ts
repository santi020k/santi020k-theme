/** The files in the VS Code preview. Shiki colors them with the published themes at build time. */
export const previewSamples = [
  {
    value: 'ts',
    label: 'TypeScript',
    lang: 'ts',
    filename: 'load-theme.ts',
    code: `import { readFile } from 'node:fs/promises'

// Every theme file has the same shape.
interface Theme {
  name: string
  contrast: number
}

export async function load(path: string) {
  const theme: Theme = JSON.parse(await readFile(path, 'utf8'))

  return theme.contrast >= 4.5 ? theme : null
}`
  },
  {
    value: 'react',
    label: 'React',
    lang: 'tsx',
    filename: 'Swatch.tsx',
    code: `import { useState } from 'react'

// Press a color to keep it.
export function Swatch({ name, hex }: SwatchProps) {
  const [presses, setPresses] = useState(0)
  const kept = presses % 2 === 1

  return (
    <button title={hex} onClick={() => setPresses(presses + 1)}>
      {kept ? 'Kept' : name}
    </button>
  )
}`
  },
  {
    value: 'js',
    label: 'JavaScript',
    lang: 'js',
    filename: 'themes.js',
    code: `import { access } from 'node:fs/promises'

// Load both appearances at once.
const modes = ['dark', 'light']

export async function loadThemes(root) {
  const files = modes.map(mode => \`\${root}/\${mode}.json\`)

  await Promise.all(files.map(file => access(file)))

  return { files, count: files.length, limit: 12 }
}`
  },
  {
    value: 'rust',
    label: 'Rust',
    lang: 'rust',
    filename: 'mode.rs',
    code: `/// The appearance an editor follows.
#[derive(Clone, Copy)]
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
  {
    value: 'go',
    label: 'Go',
    lang: 'go',
    filename: 'main.go',
    code: `package main

import "fmt"

// Mode is one appearance of the theme.
type Mode struct {
	Name     string
	Contrast float64
}

func main() {
	modes := []Mode{{"dark", 11.0}, {"light", 11.3}}
	fmt.Println(len(modes), modes[0].Name)
}`
  },
  {
    value: 'java',
    label: 'Java',
    lang: 'java',
    filename: 'Mode.java',
    code: `import java.util.List;

/** One appearance of the theme. */
public record Mode(String name, double contrast) {
  private static final double MINIMUM = 4.5;

  public boolean isReadable() {
    return contrast >= MINIMUM;
  }

  public static List<Mode> all() {
    return List.of(new Mode("dark", 11.0));
  }
}`
  },
  {
    value: 'cpp',
    label: 'C++',
    lang: 'cpp',
    filename: 'contrast.cpp',
    code: `#include <algorithm>
#include <iostream>

// The ratio between two luminance values.
double contrast(double a, double b) {
  const auto [dark, light] = std::minmax(a, b);
  return (light + 0.05) / (dark + 0.05);
}

int main() {
  std::cout << "Ratio " << contrast(1.0, 0.0);
  return 0;
}`
  },
  {
    value: 'elixir',
    label: 'Elixir',
    lang: 'elixir',
    filename: 'mode.ex',
    code: `defmodule Theme.Mode do
  @moduledoc "One appearance of the theme."

  @minimum 4.5

  # Text has to stay readable.
  def readable?(%{contrast: ratio}) do
    ratio >= @minimum
  end

  def canvas(:dark), do: "#141414"
  def canvas(:light), do: "#fafafa"
end`
  },
  {
    value: 'prisma',
    label: 'Prisma',
    lang: 'prisma',
    filename: 'schema.prisma',
    code: `// One saved palette for each person.
model Palette {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  accent    String   @default("#c5aefa")
  mode      Mode     @default(DARK)
  createdAt DateTime @default(now())
}

enum Mode {
  DARK
  LIGHT
}`
  },
  {
    value: 'tailwind',
    label: 'Tailwind CSS',
    lang: 'html',
    filename: 'swatch.html',
    code: `<!-- A color and its value. -->
<article class="grid gap-4 border p-6">
  <div class="h-32 bg-violet-300"></div>
  <h2 class="text-2xl font-semibold">
    Keyword
  </h2>
  <button type="button" class="underline">
    Copy #c5aefa
  </button>
</article>`
  },
  {
    value: 'json',
    label: 'JSON',
    lang: 'json',
    filename: 'settings.json',
    code: `{
  "workbench.colorTheme": "santi020k dark",
  "window.autoDetectColorScheme": true,
  "editor.fontSize": 14,
  "editor.lineHeight": 1.55,
  "editor.fontLigatures": true,
  "editor.rulers": [80, 120],
  "editor.semanticHighlighting.enabled": true,
  "files.exclude": { "**/dist": true }
}`
  }
] as const

export type PreviewSample = (typeof previewSamples)[number]
