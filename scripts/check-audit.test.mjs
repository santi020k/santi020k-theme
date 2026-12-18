import assert from 'node:assert/strict'
import { test } from 'node:test'

import { classifyAdvisories, runAudit } from './check-audit.mjs'

const advisory = {
  ['module_name']: '@azure/msal-node',
  severity: 'high',
  url: 'https://github.com/advisories/GHSA-xcx6-jx8p-x3h5',
  findings: [{ version: '6.0.1' }]
}
const report = value => ({
  metadata: {
    vulnerabilities: {
      info: 0,
      low: 0,
      moderate: 0,
      high: 0,
      critical: 0,
      [value?.severity ?? 'high']: value?.findings?.length ?? 1
    }
  },
  advisories: { entry: value }
})

test('a return of the former MSAL advisory blocks publication', () => {
  assert.equal(classifyAdvisories(report(advisory))[0].blocking, true)
})

test('malformed reports cannot pass the audit', () => {
  for (const value of [
    null,
    {},
    { advisories: [] },
    report(null),
    report({ ...advisory, findings: [] }),
    report({ ...advisory, severity: 'unknown' }),
    { ...report(advisory), advisories: {} }
  ]) {
    assert.throws(() => classifyAdvisories(value))
  }
})

test('severity totals count version findings, not advisory IDs or dependency paths', () => {
  const multipleVersions = {
    ...advisory,
    ['module_name']: 'ws',
    url: 'https://github.com/advisories/GHSA-37g9-w4hg-h9qr',
    findings: [
      { version: '8.22.0', paths: ['first>ws', 'second>ws'] },
      { version: '8.21.0', paths: ['third>ws'] }
    ]
  }

  const value = report(multipleVersions)

  value.advisories.msal = advisory

  value.metadata.vulnerabilities.high += 1

  const classified = classifyAdvisories(value)

  assert.equal(classified.length, 2)

  assert.equal(classified[0].blocking, true)

  assert.equal(classified[1].blocking, true)
})

test('missing, invalid, and mismatched severity totals still fail closed', () => {
  for (const count of [undefined, null, -1, 0, 2, 1.5, '1']) {
    const value = report(advisory)

    value.metadata.vulnerabilities.high = count

    assert.throws(() => classifyAdvisories(value), /Incomplete dependency audit report/u)
  }

  const value = report({ ...advisory, findings: [{ version: '6.0.1' }, { version: '5.0.0' }] })

  value.advisories.entry.findings.pop()

  assert.throws(() => classifyAdvisories(value), /Incomplete dependency audit report/u)
})

test('all advisories at low severity or above block publication', () => {
  for (const severity of ['low', 'moderate', 'high', 'critical']) {
    assert.equal(
      classifyAdvisories(report({ ...advisory, severity, url: 'https://github.com/advisories/another' }))[0].blocking,
      true
    )
  }

  assert.equal(
    classifyAdvisories(report({ ...advisory, severity: 'info', url: 'https://github.com/advisories/another' }))[0]
      .blocking,
    false
  )
})

test('the audit invokes standalone pnpm directly and JavaScript entry points through Node', () => {
  const commands = [
    ['/tools with spaces/pnpm', '/tools with spaces/pnpm'],
    ['C:/Tools/pnpm.exe', 'C:/Tools/pnpm.exe'],
    ['/tools/pnpm.cjs', process.execPath, '/tools/pnpm.cjs'],
    ['/tools/pnpm.js', process.execPath, '/tools/pnpm.js'],
    ['/tools/pnpm.mjs', process.execPath, '/tools/pnpm.mjs']
  ]

  for (const [entry, ...expected] of commands) {
    const result = runAudit(entry, (command, args) => {
      assert.deepEqual([command, ...args], [...expected, 'audit', '--json'])

      return { status: 1, stdout: JSON.stringify(report(advisory)) }
    })

    assert.equal(result[0].blocking, true)
  }
})

test('an empty audit with zero findings passes', () => {
  const clean = {
    advisories: {},
    metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0 } }
  }

  assert.deepEqual(
    runAudit('/tools/pnpm', () => ({ status: 0, stdout: JSON.stringify(clean) })),
    []
  )
})

test('an audit failure or an inconsistent exit status cannot pass', () => {
  const stdout = JSON.stringify(report(advisory))

  const failures = [
    { status: 1, stdout: '' },
    { status: 1, stdout: 'invalid' },
    { status: 2, stdout },
    { status: 0, stdout },
    { status: 1, stdout, error: new Error('spawn failed') }
  ]

  for (const failure of failures) assert.throws(() => runAudit('/tools/pnpm', () => failure))
})
