/** @jest-environment node */
if (typeof global.Request === 'undefined') {
  global.Request = class Request {
    constructor(url, init = {}) {
      this.url = url
      this.method = init.method || 'GET'
      this.headers = new Map(Object.entries(init.headers || {}))
      this.body = init.body
    }
    async json() {
      return JSON.parse(this.body || '{}')
    }
    async text() {
      return this.body || ''
    }
  }
}

jest.mock('pg', () => {
  const query = jest.fn()
  return {
    Pool: jest.fn(() => ({ query })),
    __mockQuery: query,
  }
})

const pg = require('pg')
const { DELETE } = require('./route')
const mockQuery = pg.__mockQuery

describe('DELETE /api/addresses/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    console.error.mockRestore()
  })

  test('指定したidを削除し、200と削除されたidを返す', async () => {
    mockQuery.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id: 'a' }],
    })

    const req = new Request('http://localhost/api/addresses/a', {
      method: 'DELETE',
    })
    const context = { params: Promise.resolve({ id: 'a' }) }

    const res = await DELETE(req, context)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body).toEqual({ message: 'Address deleted', id: 'a' })
  })

  test('id がない場合は 400 を返す', async () => {
    const req = new Request('http://localhost/api/addresses/', {
      method: 'DELETE',
    })
    const context = { params: Promise.resolve({ id: '' }) }

    const res = await DELETE(req, context)
    const body = await res.json()

    expect(res.status).toBe(400)
    expect(body).toEqual({ error: 'id は必須です' })
  })

  test('対象が存在しない場合は 404 を返す', async () => {
    mockQuery.mockResolvedValueOnce({
      rowCount: 0,
      rows: [],
    })

    const req = new Request('http://localhost/api/addresses/unknown', {
      method: 'DELETE',
    })
    const context = { params: Promise.resolve({ id: 'unknown' }) }

    const res = await DELETE(req, context)
    const body = await res.json()

    expect(res.status).toBe(404)
    expect(body).toEqual({ error: '対象の住所が見つかりません' })
  })

  test('DBエラー時は 500 を返す', async () => {
    mockQuery.mockRejectedValueOnce(new Error('DB error'))

    const req = new Request('http://localhost/api/addresses/a', {
      method: 'DELETE',
    })
    const context = { params: Promise.resolve({ id: 'a' }) }

    const res = await DELETE(req, context)
    const body = await res.json()

    expect(res.status).toBe(500)
    expect(body).toEqual({ error: '住所の削除に失敗しました' })
  })
})