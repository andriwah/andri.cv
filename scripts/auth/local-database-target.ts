const localDatabaseHosts = new Set(['localhost', '127.0.0.1', '::1'])

export const requireLocalDatabaseUrl = (
  value: string | undefined,
  databaseName: 'andri_dev' | 'andri_test',
): URL => {
  if (!value) throw new Error(`DATABASE_URL for ${databaseName} is required.`)

  let databaseUrl: URL
  try {
    databaseUrl = new URL(value)
  } catch {
    throw new Error(`Database target must be local ${databaseName} on port 5432.`)
  }

  const hostname = databaseUrl.hostname.replace(/^\[|\]$/g, '').toLowerCase()
  const hasLocalHost = localDatabaseHosts.has(hostname)
  const hasPostgresProtocol = ['postgres:', 'postgresql:'].includes(databaseUrl.protocol)
  const hasLocalPort = databaseUrl.port === '' || databaseUrl.port === '5432'
  const hasExpectedDatabase = databaseUrl.pathname === `/${databaseName}`
  const hasNoExtraOptions = !databaseUrl.search && !databaseUrl.hash

  if (
    !hasPostgresProtocol ||
    !hasLocalHost ||
    !hasLocalPort ||
    !hasExpectedDatabase ||
    !hasNoExtraOptions
  ) {
    throw new Error(`Database target must be local ${databaseName} on port 5432.`)
  }

  return databaseUrl
}
