import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Home from './page'
import { loginUser, registerUser } from '@/lib/address'

jest.mock('@/lib/address', () => ({
  loginUser: jest.fn(),
  registerUser: jest.fn(),
}))

jest.mock('@/components/WeatherAppClient', () => {
  return function MockWeatherAppClient({ user }) {
    return <div data-testid="weather-app-client">WeatherAppClient: {user?.name}</div>
  }
})

describe('Home ページ', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    window.alert = jest.fn()
  })

  test('ログアウト状態だとログイン画面が出る', () => {
    render(<Home />)
    expect(screen.getAllByText('ログイン').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('button', { name: 'ログイン' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '登録' })).toBeInTheDocument()
  })

  test('ログインに成功するとログイン状態になり天気画面が表示される', async () => {
    const user = userEvent.setup()
    loginUser.mockResolvedValueOnce({
      user: { id: '1', name: 'テスト太郎', email: '251018@st.yoshida-g.ac.jp' },
    })

    render(<Home />)

    const emailInputs = screen.getAllByLabelText(/メールアドレス/i)
    const passwordInputs = screen.getAllByLabelText(/パスワード/i)

    await user.type(emailInputs[0], '251018@st.yoshida-g.ac.jp')
    await user.type(passwordInputs[0], 'a')
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    await waitFor(() => {
      expect(screen.getByText('Weatherアプリ')).toBeInTheDocument()
    })

    expect(loginUser).toHaveBeenCalledWith('251018@st.yoshida-g.ac.jp', 'a')
    expect(screen.getByText('テスト太郎')).toBeInTheDocument()
    expect(screen.getByTestId('weather-app-client')).toBeInTheDocument()
  })

  test('新規ユーザー登録ができる', async () => {
    const user = userEvent.setup()
    registerUser.mockResolvedValueOnce({
      user: { id: '2', name: '新規ユーザー', email: 'new@example.com' },
    })

    render(<Home />)

    await user.type(screen.getByLabelText(/ネーム/i), '新規ユーザー')
    const emailInputs = screen.getAllByLabelText(/メールアドレス/i)
    const passwordInputs = screen.getAllByLabelText(/パスワード/i)

    await user.type(emailInputs[1], 'new@example.com')
    await user.type(passwordInputs[1], 'secret123')
    await user.click(screen.getByRole('button', { name: '登録' }))

    await waitFor(() => {
      expect(registerUser).toHaveBeenCalledWith('new@example.com', 'secret123', '新規ユーザー')
      expect(window.alert).toHaveBeenCalledWith('登録しました')
    })
  })

  test('ログアウトを押すとログアウト状態に戻る', async () => {
    const user = userEvent.setup()
    loginUser.mockResolvedValueOnce({
      user: { id: '1', name: 'テスト太郎', email: '251018@st.yoshida-g.ac.jp' },
    })

    render(<Home />)

    const emailInputs = screen.getAllByLabelText(/メールアドレス/i)
    const passwordInputs = screen.getAllByLabelText(/パスワード/i)

    await user.type(emailInputs[0], '251018@st.yoshida-g.ac.jp')
    await user.type(passwordInputs[0], 'a')
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'ログアウト' })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'ログアウト' }))

    expect(screen.getAllByText('ログイン').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByText('Weatherアプリ')).not.toBeInTheDocument()
  })
})