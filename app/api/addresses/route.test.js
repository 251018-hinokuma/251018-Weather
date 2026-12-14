/** @jest-environment node */
jest.mock('pg', () => {
  const query = jest.fn()
  return {
    Pool: jest.fn(() => ({ query })),
    __mockQuery: query,
  }
})

import pg from 'pg'
import { GET, POST } from './route'

const mockQuery = pg.__mockQuery

const sampleUsers = [
  {
    id: 'e64b4a71-9879-4a35-ba4e-c5b105f67572',
    email: '251018@st.yoshida-g.ac.jp',
    password: 'a',
    name: 'テストユーザー1',
  },
  {
    id: '219acc4e-bacd-43bb-a769-c25c9250fc02',
    email: 'a251018@st.yoshida-g.ac.jp',
    password: 'a',
    name: 'テストユーザー2',
  },
]

describe('/api/addresses', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('userId で addresses を取得し、一覧を返す', async () => {
    const userId = sampleUsers[0].id
    const mockRows = [
      {
        id: 'addr-1',
        user_id: userId,
        address: '札幌',
        created_at: '2026-12-10T00:00:00.000Z',
      },
    ]
    mockQuery.mockResolvedValueOnce({ rows: mockRows })

    const req = new Request(
      `http://localhost/api/addresses?userId=${encodeURIComponent(userId)}`,
      { method: 'GET' }
    )

    const res = await GET(req)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body).toEqual(mockRows)
    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('SELECT id, user_id, address, created_at'),
      [userId]
    )
  })

  test('userId と text で address を追加し、作成されたデータを返す', async () => {
    mockQuery.mockResolvedValueOnce({ rowCount: 1 })

    const req = new Request('http://localhost/api/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: sampleUsers[0].id,
        text: '石狩',
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body).toEqual({
      id: expect.any(String),
      user_id: sampleUsers[0].id,
      address: '石狩',
      created_at: expect.any(String),
    })
    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO public.addresses'),
      [body.id, sampleUsers[0].id, '石狩', body.created_at]
    )
  })

  test('userId または text が欠けている場合は 400 を返す', async () => {
    const req = new Request('http://localhost/api/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: sampleUsers[0].id,
        text: '',
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(400)
    expect(body).toEqual({ error: 'userId と text は必須です' })
    expect(mockQuery).not.toHaveBeenCalled()
  })
})