import { readdirSync, readFileSync } from 'node:fs'

import { expect, it as test } from 'vitest'
import { parse } from 'yaml'

const root = new URL('../../', import.meta.url)
const deploy = parse(readFileSync(new URL('quality.yml', root), 'utf8')).deploy

test('deploys changes to every external consolidated website build input', () => {
  const turbo = JSON.parse(readFileSync(new URL('turbo.json', root), 'utf8'))
  const paths = deploy.targets.website.inputs
  const websites = readdirSync(new URL('apps/', root)).filter(name => name.endsWith('-website'))

  const inputs = turbo.tasks['@santi020k/santi020k-theme-website#build'].inputs
    .filter(input => input.startsWith('$TURBO_ROOT$/'))
    .map(input => input.replace('$TURBO_ROOT$/', '').replace(/\/\*\*$/u, ''))
    .flatMap(input =>
      input.startsWith('apps/*-website/')
        ? websites.map(name => input.replace('apps/*-website/', `apps/${name}/`))
        : [input]
    )
    // The website package itself is the target's package.
    .filter(input => !input.startsWith('apps/website/'))

  const missing = inputs.filter(input => !paths.some(path => input === path || input.startsWith(`${path}/`)))

  expect(missing).toEqual([])
})

test('deploys each legacy redirect project from its own directory only', () => {
  const projects = readdirSync(new URL('cloudflare/legacy-pages/', root))
  const legacy = Object.values(deploy.targets).filter(target => !target.package)

  expect(legacy.map(target => target.inputs).sort()).toEqual(
    projects.map(project => [`cloudflare/legacy-pages/${project}`]).sort()
  )

  for (const target of legacy) {
    const [directory] = target.inputs

    expect(target.build).toBe(false)

    expect(target.steps).toEqual([
      {
        command: 'wrangler',
        args: ['pages', 'deploy', directory, `--project-name=${directory.split('/').at(-1)}`, '--branch=main']
      }
    ])
  }
})
