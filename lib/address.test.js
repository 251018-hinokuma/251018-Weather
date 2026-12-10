
import { addAddress, deleteAddress, loginUser, registerUser } from '@/lib/address'

const sampleAddresses = [
  { id: 'a', text: '札幌', user_id: 'e64b4a71-9879-4a35-ba4e-c5b105f67572' },
  { id: 'b', text: '石狩', user_id: 'e64b4a71-9879-4a35-ba4e-c5b105f67572' },
]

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

describe('lib/address APIクライアント', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    global.fetch = jest.fn() // Jest の場合は jest.fn()
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  describe('addAddress', () => {
    test('住所追加のPOSTリクエストを送り、作成された住所を返す', async () => {
      const created = {
        id: 'new-id',
        user_id: sampleUsers[0].id,
        address: '室蘭',
        created_at: '2026-12-10T00:00:00.000Z',
      }

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => created,
      })

      const result = await addAddress('室蘭', sampleUsers[0].id)

      expect(global.fetch).toHaveBeenCalledTimes(1)
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/addresses',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
      )
      expect(result).toEqual(created)
    })
  })

  describe('deleteAddress', () => {
    test('指定したidでDELETEリクエストを送り、結果を返す', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        text: async () => JSON.stringify({ message: 'Address deleted', id: 'a' }),
      })

      const result = await deleteAddress('a')

      expect(global.fetch).toHaveBeenCalledWith('/api/addresses/a', {
        method: 'DELETE',
      })
      expect(result).toEqual({ message: 'Address deleted', id: 'a' })
    })
  })

  describe('loginUser', () => {
    test('ログイン成功時にuser情報を返す', async () => {
      const mockUser = { id: sampleUsers[0].id, email: sampleUsers[0].email }
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ user: mockUser }),
      })

      const result = await loginUser(sampleUsers[0].email, sampleUsers[0].password)

      expect(result.user).toEqual(mockUser)
    })

    test('ログイン失敗時にerrorを返す', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'メールアドレスまたはパスワードが正しくありません' }),
      })

      const result = await loginUser('a@a', 'wrong')

      expect(result.error).toBeDefined()
    })
  })

  describe('registerUser', () => {
    test('登録成功時にuser情報を返す', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          user: { id: 'created-user', email: 'aa@aa', name: '山田太郎' },
        }),
      })

      const result = await registerUser('aa@aa', 'a', '山田太郎')

      expect(result.user.email).toBe('aa@aa')
    })

    test('既に登録されているemailの場合はエラーを返す', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'このメールアドレスはすでに登録されています' }),
      })

      const result = await registerUser(sampleUsers[0].email, sampleUsers[0].password, sampleUsers[0].name)

      expect(result.error).toBeDefined()
    })
  })
})