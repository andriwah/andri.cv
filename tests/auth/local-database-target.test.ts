import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'

import { requireLocalDatabaseUrl } from '../../scripts/auth/local-database-target'

const verifyLocalDatabaseTarget = (): void => {
  const target = requireLocalDatabaseUrl(
    'postgresql://portfolio@127.0.0.1:5432/andri_dev',
    'andri_dev',
  )
  assert.equal(target.hostname, '127.0.0.1')
  assert.equal(target.pathname, '/andri_dev')

  const remoteProvision = spawnSync(
    'bun',
    ['--env-file=.env.local', 'run', 'scripts/auth/provision-owner.ts'],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      timeout: 5_000,
      env: {
        ...process.env,
        DATABASE_URL_DEV: 'postgresql://portfolio@db.example.invalid:5432/andri_dev',
      },
    },
  )
  const remoteProvisionOutput = `${remoteProvision.stdout}${remoteProvision.stderr}`
  assert.equal(remoteProvision.status, 1)
  assert.match(remoteProvisionOutput, /Owner provisioning failed\./)
  assert.equal(remoteProvisionOutput.includes('db.example.invalid'), false)

  const explicitTestTarget = spawnSync(
    'bun',
    [
      '--env-file=.env.local',
      '-e',
      'process.stdout.write(new URL(process.env.DATABASE_URL_DEV ?? "").pathname)',
    ],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: {
        ...process.env,
        DATABASE_URL_DEV: 'postgresql://probe@127.0.0.1:5432/andri_test',
      },
    },
  )
  assert.equal(explicitTestTarget.status, 0)
  assert.equal(explicitTestTarget.stdout, '/andri_test')

  const invalidTargets = [
    'postgresql://portfolio@remote.example.invalid:5432/andri_dev',
    'postgresql://portfolio@127.0.0.1:5433/andri_dev',
    'postgresql://portfolio@127.0.0.1:5432/andri_test',
  ]

  for (const invalidTarget of invalidTargets) {
    assert.throws(
      () => requireLocalDatabaseUrl(invalidTarget, 'andri_dev'),
      /Database target must be local andri_dev on port 5432\./,
    )
  }

  process.stdout.write(
    'Local database target checks passed, including remote provisioning rejection.\n',
  )
}

verifyLocalDatabaseTarget()
