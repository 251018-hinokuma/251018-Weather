
import { loadAddresses } from './storage'

describe('loadAddresses', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    global.fetch = jest.fn() // Jest の場合は jest.fn()
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  test('user_idでaddressesを取得し、整形して返す', async () => {
    const userId = 'e64b4a71-9879-4a35-ba4e-c5b105f67572'
    const mockRows = [
      {
        id: '1',
        user_id: userId,
        address: '札幌',
        created_at: '2026-12-10T00:00:00.000Z',
      },
    ]

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockRows,
    })

    const result = await loadAddresses(userId)

    expect(global.fetch).toHaveBeenCalledWith(
      `/api/addresses?userId=${encodeURIComponent(userId)}`,
      { cache: 'no-store' }
    )
    expect(result).toEqual([
      {
        id: '1',
        text: '札幌',
        user: userId,
        created_at: '2026-12-10T00:00:00.000Z',
      },
    ])
  })

  test('存在しないとき（空配列が返る場合）は [] を返す', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    })

    const result = await loadAddresses('non-existent-id')

    expect(result).toEqual([])
  })

  test('HTTPエラーや通信エラーのときは [] を返す', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    })

    const result = await loadAddresses('e64b4a71-9879-4a35-ba4e-c5b105f67572')

    expect(result).toEqual([])
  })
})