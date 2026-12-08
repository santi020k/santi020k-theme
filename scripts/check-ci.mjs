import { execFileSync } from 'node:child_process'

import { planScope, selectValidationTasks } from './ci-scope.mjs'

const plan = planScope({
  base: process.env.CI_BASE_SHA,
  head: process.env.CI_HEAD_SHA || 'HEAD',
  comparison: process.env.CI_COMPARISON || undefined,
  full: process.argv.includes('--full'),
})

const tasks = selectValidationTasks(plan)

if (process.argv.includes('--plan')) {
  process.stdout.write(`${JSON.stringify({ ...plan, tasks })}\n`)
} else {
  console.log(`CI scope: ${plan.mode}; workspaces: ${plan.workspaces.join(', ')}; reason: ${plan.reason}`)

  for (const args of tasks) {
    console.log(`CI task: pnpm ${args.join(' ')}`)

    execFileSync('pnpm', args, { stdio: 'inherit' })
  }
}
