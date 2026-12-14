/** @jest-environment node */
import crypto from 'crypto'
import { GET, POST } from './route'

function signPayload(rawBody, secret) {
  return (
    'sha256=' +
    crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  )
}

describe('/api/webhook', () => {
  const originalSecret = process.env.WEBHOOK_SECRET

  beforeEach(() => {
    process.env.WEBHOOK_SECRET = 'test-webhook-secret'
    jest.spyOn(console, 'log').mockImplementation(() => {})
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    process.env.WEBHOOK_SECRET = originalSecret
    console.log.mockRestore()
    console.error.mockRestore()
  })

  test('GET でヘルスチェック応答を返す', async () => {
    const res = await GET()
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body).toEqual({ message: 'Webhook API is working!' })
  })

  test('有効な署名と push イベントで 200 を返す', async () => {
    const payload = {
      ref: 'refs/heads/main',
      repository: { full_name: 'example/weather-app' },
      pusher: { name: 'developer' },
    }
    const rawBody = JSON.stringify(payload)
    const signature = signPayload(rawBody, process.env.WEBHOOK_SECRET)

    const req = new Request('http://localhost/api/webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-signature-256': signature,
        'x-github-event': 'push',
      },
      body: rawBody,
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body).toEqual({
      message: 'Webhook received',
      event: 'push',
    })
  })

  test('署名ヘッダまたはシークレットがない場合は 401 を返す', async () => {
    const req = new Request('http://localhost/api/webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-github-event': 'push',
      },
      body: JSON.stringify({ hello: 'world' }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(401)
    expect(body).toEqual({ message: '認証情報がありません' })
  })

  test('署名が一致しない場合は 401 を返す', async () => {
    const rawBody = JSON.stringify({ hello: 'world' })
    const wrongSignature = signPayload(rawBody, 'different-secret')

    const req = new Request('http://localhost/api/webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-signature-256': wrongSignature,
        'x-github-event': 'ping',
      },
      body: rawBody,
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(401)
    expect(body).toEqual({ message: '署名が一致しません' })
  })

  test('署名長が異なる場合も 401 を返す', async () => {
    const req = new Request('http://localhost/api/webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-signature-256': 'sha256=short',
        'x-github-event': 'ping',
      },
      body: JSON.stringify({ hello: 'world' }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(401)
    expect(body).toEqual({ message: '署名が一致しません' })
  })

  test('不正な JSON ボディの場合は 500 を返す', async () => {
    const invalidJson = '{invalid-json'
    const signature = signPayload(invalidJson, process.env.WEBHOOK_SECRET)

    const req = new Request('http://localhost/api/webhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-signature-256': signature,
        'x-github-event': 'push',
      },
      body: invalidJson,
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(500)
    expect(body).toEqual({ message: 'Internal Server Error' })
  })
})