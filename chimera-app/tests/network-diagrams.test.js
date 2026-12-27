import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { after, before, test } from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'

const servers = []
const urls = {}
const env = {
  ...process.env,
  SESSION_NAME: 'test',
  SESSION_SECRET: 'test-secret',
  AUTH0_DOMAIN: 'example.com',
  AUTH0_CLIENT_ID: 'test',
  AUTH0_CLIENT_SECRET: 'test',
  AUTH0_MANAGEMENT_API_IDENTIFIER: 'https://example.com',
  AUTH0_CALLBACK_URL: 'https://example.com/callback',
  SUPABASE_URL: 'http://127.0.0.1:9',
  SUPABASE_SECRET_KEY: 'test',
  SUPABASE_JWT_SECRET: 'test',
  SUPABASE_PUBLISHABLE_KEY: 'test',
}
delete env.COLLAB_JWT_SECRET

before(async () => {
  for (const mode of ['production', 'development']) {
    const listener = createServer().listen(0, '127.0.0.1')
    await once(listener, 'listening')
    const port = listener.address().port
    await new Promise((resolve) => listener.close(resolve))

    const server = spawn(process.execPath, ['server.js'], {
      env: {
        ...env,
        ...(mode === 'development' ? { COLLAB_JWT_SECRET: 'test-secret' } : {}),
        PORT: String(port),
        NODE_ENV: mode,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    servers.push(server)
    let output = ''
    server.stdout.on('data', (data) => (output += data))
    server.stderr.on('data', (data) => (output += data))
    urls[mode] = `http://127.0.0.1:${port}`
    for (let attempt = 0; attempt < 80; attempt++) {
      if (server.exitCode !== null) throw new Error(output)
      try {
        await fetch(`${urls[mode]}/login`)
        break
      } catch (error) {
        if (attempt === 79)
          throw new Error(`Server did not start: ${output}`, { cause: error })
        await sleep(250)
      }
    }
  }
})

after(async () => {
  await Promise.all(
    servers.map(async (server) => {
      if (server.exitCode !== null) return
      server.kill('SIGTERM')
      await once(server, 'exit')
    }),
  )
})

test('production hides the menu and blocks diagram routes', async () => {
  const login = await fetch(`${urls.production}/login`)
  assert.equal(login.status, 200)
  assert.doesNotMatch(await login.text(), /href="\/network-diagrams"/)

  for (const [path, method] of [
    ['/network-diagrams', 'GET'],
    ['/network-diagrams.data', 'GET'],
    ['/network-diagrams/123', 'GET'],
    ['/network-diagrams/123.data', 'GET'],
    ['/%6eetwork-diagrams/123', 'GET'],
    ['/network-diagrams/create', 'POST'],
    ['/network-diagrams/create.data', 'POST'],
    ['/network-diagrams/123/edit-title', 'POST'],
    ['/network-diagrams/123/delete', 'POST'],
    ['/api/collab-token', 'GET'],
    ['/api/collab-token.data', 'GET'],
  ]) {
    const response = await fetch(urls.production + path, {
      method,
      redirect: 'manual',
    })
    assert.equal(response.status, 404, `${method} ${path}`)
  }
})

test('development shows the menu and keeps diagram routes registered', async () => {
  const login = await fetch(`${urls.development}/login`)
  assert.match(await login.text(), /href="\/network-diagrams"/)
  for (const path of ['/network-diagrams', '/api/collab-token']) {
    const response = await fetch(urls.development + path, {
      redirect: 'manual',
    })
    assert.equal(response.status, 302, path)
  }
})
