import assert from 'node:assert/strict'
import { test } from 'node:test'

import { classifyAdvisories } from './check-audit.mjs'

const advisory = { ['module_name']: '@azure/msal-node', severity: 'high', url: 'https://github.com/advisories/GHSA-xcx6-jx8p-x3h5', findings: [{ version: '6.0.1' }] }
const report = value => ({ metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, [value?.severity ?? 'high']: value?.findings?.length ?? 1 } }, advisories: { entry: value } })

test('only the exact backported package version and advisory qualify', () => {
  assert.equal(classifyAdvisories(report(advisory))[0].patched, true)

  for (const change of [{ ['module_name']: 'another-package' }, { url: 'https://github.com/advisories/GHSA-other' }, { findings: [{ version: '6.0.2' }] }, { findings: [{ version: '6.0.1' }, { version: '5.0.0' }] }]) {
    assert.equal(classifyAdvisories(report({ ...advisory, ...change }))[0].blocking, true)
  }
})

test('malformed reports cannot pass the audit', () => {
  for (const value of [null, {}, { advisories: [] }, report(null), report({ ...advisory, findings: [] }), report({ ...advisory, severity: 'unknown' }), { ...report(advisory), advisories: {} }]) {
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

  value.advisories.backported = advisory

  value.metadata.vulnerabilities.high += 1

  const classified = classifyAdvisories(value)

  assert.equal(classified.length, 2)

  assert.equal(classified[0].blocking, true)

  assert.equal(classified[1].patched, true)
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

test('the original low threshold remains in force for all other advisories', () => {
  for (const severity of ['low', 'moderate', 'high', 'critical']) {
    assert.equal(classifyAdvisories(report({ ...advisory, severity, url: 'https://github.com/advisories/another' }))[0].blocking, true)
  }

  assert.equal(classifyAdvisories(report({ ...advisory, severity: 'info', url: 'https://github.com/advisories/another' }))[0].blocking, false)
})
