/** Point the home directory at one tool: its row stays lit and its preview covers the last one. */
export const showTool = (directory: Element, slug: string): void => {
  const panels = [...directory.querySelectorAll<HTMLElement>('[data-tool-panel]')]
  const next = panels.find(panel => panel.dataset.toolPanel === slug)

  if (!next || next.hasAttribute('data-active')) return

  for (const panel of panels) {
    // The last preview stays underneath while the new one covers it.
    panel.toggleAttribute('data-leaving', panel.hasAttribute('data-active'))

    panel.toggleAttribute('data-active', panel === next)
  }

  for (const row of directory.querySelectorAll<HTMLElement>('[data-tool-row]')) {
    row.toggleAttribute('data-active', row.dataset.toolRow === slug)
  }
}
