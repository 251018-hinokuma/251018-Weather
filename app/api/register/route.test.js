/** @jest-environment node */
jest.mock('pg', () => {
  const query = jest.fn()
  const release = jest.fn()
  const clientQuery = jest.fn()
  const connect = jest.fn(async () => ({ query: clientQuery, release }))
  return {
    Pool: jest.fn(() => ({ query, connect })),
    __mockQuery: query,
    __mockClientQuery: clientQuery,
    __mockRelease: release,
    __mockConnect: connect,
  }
})

import pg from 'pg'
import { POST } from './route'

const mockQuery = pg.__mockQuery
const mockClientQuery = pg.__mockClientQuery
const mockRelease = pg.__mockRelease

describe('POST /api/register', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    console.error.mockRestore()
  })

  test('新規ユーザーを登録し、201 と user 情報を返す', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] }) // 重複チェック
    mockClientQuery
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({}) // INSERT user
      .mockResolvedValueOnce({}) // INSERT account
      .mockResolvedValueOnce({}) // COMMIT

    const req = new Request('http://localhost/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'new@example.com',
        password: 'password123',
        name: '新規ユーザー',
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(201)
    expect(body).toEqual({
      user: {
        id: expect.any(String),
        email: 'new@example.com',
        name: '新規ユーザー',
      },
    })
    expect(mockClientQuery).toHaveBeenCalledWith('BEGIN')
    expect(mockClientQuery).toHaveBeenCalledWith('COMMIT')
    expect(mockRelease).toHaveBeenCalledTimes(1)
  })

  test('email, password, name のいずれかが欠けている場合は 400 を返す', async () => {
    const req = new Request('http://localhost/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'new@example.com',
        password: 'password123',
        name: '',
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(400)
    expect(body).toEqual({ error: 'email と passwordとname は必須です' })
    expect(mockRelease).toHaveBeenCalledTimes(1)
  })

  test('すでに登録済みのメールアドレスの場合は 409 を返す', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [{ id: 'existing-user-id' }],
    })

    const req = new Request('http://localhost/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'exists@example.com',
        password: 'password123',
        name: '既存ユーザー',
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(409)
    expect(body).toEqual({ error: 'このメールアドレスはすでに登録されています' })
    expect(mockRelease).toHaveBeenCalledTimes(1)
  })

  test('DBエラーが発生した場合は ROLLBACK して 500 を返す', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] })
    mockClientQuery
      .mockResolvedValueOnce({}) // BEGIN
      .mockRejectedValueOnce(new Error('DB insert error'))
      .mockResolvedValueOnce({}) // ROLLBACK

    const req = new Request('http://localhost/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'new@example.com',
        password: 'password123',
        name: '新規ユーザー',
      }),
    })

    const res = await POST(req)
    const body = await res.json()

    expect(res.status).toBe(500)
    expect(body).toEqual({ error: 'ユーザー登録に失敗しました' })
    expect(mockClientQuery).toHaveBeenCalledWith('ROLLBACK')
    expect(mockRelease).toHaveBeenCalledTimes(1)
  })
})