/** @jest-environment node */
jest.mock('pg', () => {
  const query = jest.fn()
  return {
    Pool: jest.fn(() => ({ query })),
    __mockQuery: query,
  }
})

import pg from 'pg'
import { DELETE } from './route'

const mockQuery = pg.__mockQuery

describe('DELETE /api/addresses/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    console.error.mockRestore()
  })

  test('指定した id の住所を削除し、200 と削除された id を返す', async () => {
    mockQuery.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id: 'addr-1' }],
    })

    const req = new Request('http://localhost/api/addresses/addr-1', {
      method: 'DELETE',
    })
    const context = { params: Promise.resolve({ id: 'addr-1' }) }

    const res = await DELETE(req, context)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body).toEqual({ message: 'Address deleted', id: 'addr-1' })
    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('DELETE FROM public.addresses'),
      ['addr-1']
    )
  })

  test('id が空の場合は 400 を返す', async () => {
    const req = new Request('http://localhost/api/addresses/', {
      method: 'DELETE',
    })
    const context = { params: Promise.resolve({ id: '' }) }

    const res = await DELETE(req, context)
    const body = await res.json()

    expect(res.status).toBe(400)
    expect(body).toEqual({ error: 'id は必須です' })
    expect(mockQuery).not.toHaveBeenCalled()
  })

  test('対象が存在しない場合は 404 を返す', async () => {
    mockQuery.mockResolvedValueOnce({
      rowCount: 0,
      rows: [],
    })

    const req = new Request('http://localhost/api/addresses/not-found', {
      method: 'DELETE',
    })
    const context = { params: Promise.resolve({ id: 'not-found' }) }

    const res = await DELETE(req, context)
    const body = await res.json()

    expect(res.status).toBe(404)
    expect(body).toEqual({ error: '対象の住所が見つかりません' })
  })

  test('DB エラー時は 500 を返す', async () => {
    mockQuery.mockRejectedValueOnce(new Error('DB error'))

    const req = new Request('http://localhost/api/addresses/addr-1', {
      method: 'DELETE',
    })
    const context = { params: Promise.resolve({ id: 'addr-1' }) }

    const res = await DELETE(req, context)
    const body = await res.json()

    expect(res.status).toBe(500)
    expect(body).toEqual({ error: '住所の削除に失敗しました' })
  })
})