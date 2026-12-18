import { globSync, readFileSync } from 'node:fs'

const readJson = path => JSON.parse(readFileSync(path, 'utf8'))

// Every theme and both shared libraries share one major version. Each can still ship its own
// minor and patch releases. `releases` is the plan from `quality release status --format json`.
export const checkThemeVersions = (packages, releases = []) => {
  const planned = new Map(releases.map(({ name, next }) => [name, next]))
  const versions = packages.map(({ name, version }) => [name, planned.get(name) ?? version])
  const majors = new Set(versions.map(([, version]) => version.split('.')[0]))

  if (majors.size !== 1) {
    throw new Error(
      'Theme packages must share a major version. Found ' +
        versions.map(([name, version]) => name + '@' + version).join(', ')
    )
  }
}

if (import.meta.main) {
  const packages = globSync('packages/*/package.json').map(readJson)
  const plan = process.argv[2] ? readJson(process.argv[2]).releases : []

  checkThemeVersions(packages, plan)

  console.log('Verified the shared major version for ' + packages.length + ' theme packages.')
}
