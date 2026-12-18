import { globSync, readFileSync, writeFileSync } from 'node:fs'

const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
// Changesets uses the highest version in a linked group as its starting point.
// This group is only needed to take the original 0.x–4.x packages to 5.0.0.
const launchGroup = ['santi020k-theme', 'santi020k-*-theme', '@santi020k/theme*']
const isLaunchGroup = group =>
  group.length === launchGroup.length && launchGroup.every(pattern => group.includes(pattern))

export const checkThemeVersions = (packages, config, releases = []) => {
  const planned = new Map(releases.map(({ name, newVersion }) => [name, newVersion]))
  const versions = packages.map(({ name, version }) => [name, planned.get(name) ?? version])
  const majors = new Set(versions.map(([, version]) => version.split('.')[0]))

  if (majors.size !== 1) {
    throw new Error(
      'Theme packages must share a major version. Found ' +
        versions.map(([name, version]) => name + '@' + version).join(', ')
    )
  }

  if (config.linked.some(isLaunchGroup) && versions.some(([, version]) => version !== '5.0.0')) {
    throw new Error('Every theme and shared library must reach 5.0.0 before removing the launch group.')
  }

  return config.linked.filter(group => !isLaunchGroup(group))
}

if (import.meta.main) {
  const path = '.changeset/config.json'
  const config = readJson(path)
  const packages = globSync('packages/*/package.json').map(readJson)
  const finalize = process.argv[2] === '--finalize'
  const plan = process.argv[2] && !finalize ? readJson(process.argv[2]).releases : []
  const linked = checkThemeVersions(packages, config, plan)

  if (finalize && linked.length !== config.linked.length) {
    // The generated version PR carries this change, so the next patch is independent.
    writeFileSync(path, JSON.stringify({ ...config, linked }, null, 2) + '\n')
  }

  console.log('Verified the shared major version for ' + packages.length + ' theme packages.')
}
