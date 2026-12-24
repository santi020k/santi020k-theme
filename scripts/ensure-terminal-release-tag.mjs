import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')

const requireGitHubEnvironment = env => {
  if (!env.GITHUB_REPOSITORY || !env.GH_TOKEN) {
    throw new Error('GITHUB_REPOSITORY and GH_TOKEN are required to create Terminal release tags in GitHub Actions')
  }
}

const verifyExistingTags = ({ execute, tag, ref, head }) => {
  const remoteTags = new Map(
    execute('git', ['ls-remote', '--tags', 'origin', ref, `${ref}^{}`])
      .split('\n')
      .filter(Boolean)
      .map(line => {
        const [sha, name] = line.split(/\s+/u)

        return [name, sha]
      })
  )

  const remoteTarget = remoteTags.get(`${ref}^{}`) ?? remoteTags.get(ref)
  const localTag = execute('git', ['tag', '--list', tag])

  if (localTag && execute('git', ['rev-parse', `${ref}^{commit}`]) !== head) {
    throw new Error(`Local tag ${tag} does not point to the current release commit ${head}; release tags are immutable`)
  }

  if (remoteTarget && remoteTarget !== head) {
    throw new Error(
      `Remote tag ${tag} does not point to the current release commit ${head}; release tags are immutable`
    )
  }

  return { localTag, remoteTarget }
}

const createGitHubTag = ({ execute, env, tag, ref, head }) => {
  const endpoint = `repos/${env.GITHUB_REPOSITORY}/git`

  const tagObject = execute('gh', [
    'api',
    '--method',
    'POST',
    `${endpoint}/tags`,
    '-f',
    `tag=${tag}`,
    '-f',
    `message=${tag}`,
    '-f',
    `object=${head}`,
    '-f',
    'type=commit',
    '--jq',
    '.sha'
  ])

  if (!/^[\da-f]{40}(?:[\da-f]{24})?$/u.test(tagObject)) {
    throw new Error('GitHub did not return a valid annotated tag object SHA')
  }

  execute('gh', ['api', '--method', 'POST', `${endpoint}/refs`, '-f', `ref=${ref}`, '-f', `sha=${tagObject}`])
}

export const ensureTerminalReleaseTag = ({
  version = JSON.parse(readFileSync(resolve(root, 'packages/santi020k-terminal-theme/package.json'), 'utf8')).version,
  env = process.env,
  run = execFileSync,
  log = console.log
} = {}) => {
  const tag = `santi020k-terminal-v${version}`
  const ref = `refs/tags/${tag}`
  const ci = env.GITHUB_ACTIONS === 'true'

  const execute = (command, args) =>
    run(command, args, {
      cwd: root,
      encoding: 'utf8',
      env,
      stdio: ['ignore', 'pipe', 'pipe']
    }).trim()

  if (ci) requireGitHubEnvironment(env)

  const head = execute('git', ['rev-parse', 'HEAD'])
  const { localTag, remoteTarget } = verifyExistingTags({ execute, tag, ref, head })

  if (remoteTarget) {
    log(`${tag} already exists on origin`)

    return
  }

  if (ci) {
    createGitHubTag({ execute, env, tag, ref, head })
  } else {
    if (!localTag) execute('git', ['tag', '-a', tag, head, '-m', tag])

    execute('git', ['push', 'origin', ref])
  }

  log(`Published ${tag}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  ensureTerminalReleaseTag()
}
