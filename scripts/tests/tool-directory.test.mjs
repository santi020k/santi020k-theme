import { describe, expect, it } from 'vitest'

import { showTool } from '../../apps/website/src/utils/tool-directory.ts'

/** The few element methods showTool needs. */
const element = (key, slug, ...flags) => {
  const attributes = new Set(flags)

  return {
    attributes,
    dataset: { [key]: slug },
    hasAttribute: name => attributes.has(name),
    toggleAttribute: (name, on) => (on ? attributes.add(name) : attributes.delete(name))
  }
}

const createDirectory = () => {
  const panels = [
    element('toolPanel', 'vscode', 'data-active'),
    element('toolPanel', 'zed'),
    element('toolPanel', 'slack')
  ]
  const rows = [element('toolRow', 'vscode', 'data-active'), element('toolRow', 'zed'), element('toolRow', 'slack')]

  return { panels, rows, querySelectorAll: selector => (selector === '[data-tool-panel]' ? panels : rows) }
}

const describeState = elements => elements.map(({ attributes }) => [...attributes].join())

describe('Tool directory', () => {
  it('lights one row and keeps only the last preview under the new one', () => {
    const directory = createDirectory()

    showTool(directory, 'zed')

    expect(describeState(directory.panels)).toEqual(['data-leaving', 'data-active', ''])

    expect(describeState(directory.rows)).toEqual(['', 'data-active', ''])

    showTool(directory, 'slack')

    expect(describeState(directory.panels)).toEqual(['', 'data-leaving', 'data-active'])
  })

  it('ignores the current tool and names it does not know', () => {
    const directory = createDirectory()

    showTool(directory, 'vscode')

    showTool(directory, 'missing')

    expect(describeState(directory.panels)).toEqual(['data-active', '', ''])
  })
})
