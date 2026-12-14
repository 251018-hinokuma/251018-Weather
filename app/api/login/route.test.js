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

describe('POST /api/login', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    console.error.mockRestore()
  })

  test('メールアドレスとパスワードが一致すると 200 と user 情報を返す', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: sampleUsers[0].id,
          email: sampleUsers[0].email,
          name: sampleUsers[0].name,
          password: sampleUsers[0].password,
        },
      ],
    })

    const req = new Request('http://localhost/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: sampleUsers[0].email,
        password: sampleUsers[0].password,
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body).toEqual({
      user: {
        id: sampleUsers[0].id,
        email: sampleUsers[0].email,
        name: sampleUsers[0].name,
      },
    })
    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('FROM neon_auth."user"'),
      [sampleUsers[0].email]
    )
  })

  test('email または password が空の場合は 400 を返す', async () => {
    const req = new Request('http://localhost/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: sampleUsers[0].email,
        password: '',
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(400)
    expect(body).toEqual({ error: 'email と password は必須です' })
    expect(mockQuery).not.toHaveBeenCalled()
  })

  test('ユーザーが見つからない場合は 401 を返す', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] })

    const req = new Request('http://localhost/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'unknown@example.com',
        password: 'a',
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(401)
    expect(body).toEqual({
      error: 'メールアドレスまたはパスワードが正しくありません',
    })
  })

  test('パスワードが一致しない場合は 401 を返す', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: sampleUsers[0].id,
          email: sampleUsers[0].email,
          name: sampleUsers[0].name,
          password: sampleUsers[0].password,
        },
      ],
    })

    const req = new Request('http://localhost/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: sampleUsers[0].email,
        password: 'wrong-password',
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(401)
    expect(body).toEqual({
      error: 'メールアドレスまたはパスワードが正しくありません',
    })
  })

  test('DBエラーが発生した場合は 500 を返す', async () => {
    mockQuery.mockRejectedValueOnce(new Error('DB error'))

    const req = new Request('http://localhost/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: sampleUsers[0].email,
        password: sampleUsers[0].password,
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(500)
    expect(body).toEqual({ error: 'ログイン処理に失敗しました' })
  })
})