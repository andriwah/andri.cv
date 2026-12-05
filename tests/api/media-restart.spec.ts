import { expect, test } from '@playwright/test'
import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { resolve } from 'node:path'
import sharp from 'sharp'

import { testOwner } from '../fixtures/auth-accounts'

const databaseUrlTest = process.env.DATABASE_URL_TEST
if (!databaseUrlTest) throw new Error('DATABASE_URL_TEST is required for media restart tests.')
const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const appPort = Number(new URL(baseUrl).port || '3000')
const appUrl = `http://127.0.0.1:${appPort + 10}`
const uploadRoot = resolve(
  process.env.UPLOAD_DIR_TEST ?? `${process.cwd()}/.tools/state/uploads/test`,
)

const startServer = async () => {
  let output = ''
  const child = spawn(
    'bun',
    [
      '--bun',
      'run',
      'dev',
      '--host',
      '127.0.0.1',
      '--port',
      String(appPort + 10),
      '--strictPort',
      '--bypass-lock',
    ],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        DATABASE_URL_DEV: databaseUrlTest,
        UPLOAD_DIR: uploadRoot,
        BETTER_AUTH_URL: appUrl,
        SITE_ORIGIN: appUrl,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )
  child.stdout.on('data', (chunk: Buffer) => {
    output = `${output}${chunk.toString('utf8')}`.slice(-3000)
  })
  child.stderr.on('data', (chunk: Buffer) => {
    output = `${output}${chunk.toString('utf8')}`.slice(-3000)
  })
  const closed = new Promise<number>((resolveClose) => {
    child.once('close', (code) => resolveClose(code ?? 1))
  })
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null) {
      const safeOutput = output.replace(/postgres(?:ql)?:\/\/[^\s"']+/g, '[database URL]')
      throw new Error(
        `Media restart server exited before becoming ready (code ${child.exitCode}): ${safeOutput}`,
      )
    }
    try {
      const response = await fetch(`${appUrl}/login`)
      if (response.ok) return { child, closed }
    } catch {}
    await new Promise((resolveWait) => setTimeout(resolveWait, 250))
  }
  child.kill('SIGTERM')
  await closed
  throw new Error('Media restart server did not become ready.')
}

const stopServer = async (child: ChildProcess, closed: Promise<number>) => {
  if (child.exitCode === null) child.kill('SIGTERM')
  await closed
}

test('uploaded files remain readable by the application after a server process restart', async ({
  playwright,
}) => {
  const image = await sharp({
    create: { width: 48, height: 32, channels: 3, background: { r: 82, g: 54, b: 99 } },
  })
    .png()
    .toBuffer()
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  let server: Awaited<ReturnType<typeof startServer>> | null = null
  let mediaId = ''
  try {
    server = await startServer()
    const signIn = await owner.post('/api/auth/sign-in/email', {
      data: { email: testOwner.email, password: testOwner.password },
      headers: { origin: appUrl, 'x-forwarded-for': '198.51.100.43' },
    })
    expect(signIn.status()).toBe(200)
    const uploaded = await owner.post('/api/admin/media', {
      multipart: {
        kind: 'project_image',
        file: { name: 'restart.png', mimeType: 'image/png', buffer: image },
      },
    })
    expect(uploaded.status()).toBe(201)
    const value: unknown = await uploaded.json()
    if (
      typeof value !== 'object' ||
      value === null ||
      !('id' in value) ||
      typeof value.id !== 'string'
    )
      throw new Error('Media upload did not return an identifier.')
    mediaId = value.id
    expect(Buffer.from(await (await owner.get(`/api/admin/media/${mediaId}`)).body())).toEqual(
      image,
    )
    await stopServer(server.child, server.closed)
    server = null

    server = await startServer()
    const afterRestart = await owner.get(`/api/admin/media/${mediaId}`)
    expect(afterRestart.status()).toBe(200)
    expect(Buffer.from(await afterRestart.body())).toEqual(image)
    expect((await owner.delete(`/api/admin/media/${mediaId}`)).status()).toBe(200)
    mediaId = ''
  } finally {
    if (server) await stopServer(server.child, server.closed)
    if (mediaId) await owner.delete(`/api/admin/media/${mediaId}`).catch(() => undefined)
    await owner.dispose()
  }
})
