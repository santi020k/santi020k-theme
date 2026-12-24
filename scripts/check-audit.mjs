import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const severities = ['info', 'low', 'moderate', 'high', 'critical']

const classifyAdvisory = advisory => {
  if (
    !advisory ||
    typeof advisory !== 'object' ||
    !severities.includes(advisory.severity) ||
    typeof advisory.module_name !== 'string' ||
    typeof advisory.url !== 'string' ||
    !Array.isArray(advisory.findings) ||
    !advisory.findings.length
  )
    throw new Error('Invalid dependency advisory')

  return {
    url: advisory.url,
    module: advisory.module_name,
    severity: advisory.severity,
    blocking: advisory.severity !== 'info'
  }
}

const validateReport = report => {
  if (
    !report ||
    typeof report !== 'object' ||
    !report.advisories ||
    typeof report.advisories !== 'object' ||
    Array.isArray(report.advisories) ||
    !report.metadata?.vulnerabilities
  )
    throw new Error('Invalid dependency audit report')
}

export const classifyAdvisories = report => {
  validateReport(report)

  const advisories = Object.values(report.advisories).map(classifyAdvisory)

  for (const severity of severities) {
    const count = report.metadata.vulnerabilities[severity]
    // Registry totals count affected-version findings, not unique advisory IDs.
    const findings = Object.values(report.advisories)
      .filter(advisory => advisory.severity === severity)
      .reduce((total, advisory) => total + advisory.findings.length, 0)

    if (!Number.isInteger(count) || count < 0 || count !== findings)
      throw new Error('Incomplete dependency audit report')
  }

  return advisories
}

export const runAudit = (pnpm, run = spawnSync) => {
  // The package manager path can point to a JavaScript file or a standalone executable.
  const [command, ...args] = /\.[cm]?js$/iu.test(pnpm) ? [process.execPath, pnpm] : [pnpm]
  const audit = run(command, [...args, 'audit', '--json'], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 })

  if (audit.error || ![0, 1].includes(audit.status) || !audit.stdout?.trim())
    throw new Error('Dependency audit did not complete successfully', { cause: audit.error })

  const advisories = classifyAdvisories(JSON.parse(audit.stdout))

  if (audit.status !== Number(advisories.length > 0))
    throw new Error('Dependency audit exit status does not match its report')

  return advisories
}

const check = () => {
  if (!process.env.npm_execpath) throw new Error('Run the audit through pnpm')

  const advisories = runAudit(process.env.npm_execpath)

  for (const advisory of advisories) {
    process.stdout.write(`${advisory.module}: ${advisory.severity} ${advisory.url}\n`)
  }

  if (advisories.some(advisory => advisory.blocking)) process.exitCode = 1
  else process.stdout.write('No low-or-higher dependency advisories.\n')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) check()
