import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WeatherAdd from './WeatherAdd'
import { addAddress } from '@/lib/address'

jest.mock('@/lib/address', () => ({
  addAddress: jest.fn(async () => ({ id: 'new-id', address: '函館' })),
}))

describe('WeatherAdd', () => {
  const reloadPage = jest.fn()
  const userObj = { id: 'e64b4a71-9879-4a35-ba4e-c5b105f67572' }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('住所を追加すると addAddress と reloadPage が呼ばれる', async () => {
    const user = userEvent.setup()
    render(<WeatherAdd user={userObj} reloadPage={reloadPage} />)

    const input = screen.getByPlaceholderText('住所を入力')
    const button = screen.getByRole('button', { name: '追加' })

    await user.type(input, '函館')
    await user.click(button)

    await waitFor(() => {
      expect(addAddress).toHaveBeenCalledWith('函館', userObj.id)
      expect(reloadPage).toHaveBeenCalledTimes(1)
    })
  })

  test('空の住所を追加しようとするとエラーが表示される', async () => {
    const user = userEvent.setup()
    render(<WeatherAdd user={userObj} reloadPage={reloadPage} />)

    const button = screen.getByRole('button', { name: '追加' })
    await user.click(button)

    expect(screen.getByText('住所を入力してください')).toBeInTheDocument()
    expect(addAddress).not.toHaveBeenCalled()
  })

  test('住所を追加した後、入力欄が空になる', async () => {
    const user = userEvent.setup()
    render(<WeatherAdd user={userObj} reloadPage={reloadPage} />)

    const input = screen.getByPlaceholderText('住所を入力')
    const button = screen.getByRole('button', { name: '追加' })

    await user.type(input, '函館')
    await user.click(button)

    await waitFor(() => {
      expect(input.value).toBe('')
    })
  })

  test('住所を追加した後、エラーメッセージが消える', async () => {
    const user = userEvent.setup()
    render(<WeatherAdd user={userObj} reloadPage={reloadPage} />)

    const button = screen.getByRole('button', { name: '追加' })
    await user.click(button)
    expect(screen.getByText('住所を入力してください')).toBeInTheDocument()

    const input = screen.getByPlaceholderText('住所を入力')
    await user.type(input, '函館')
    await user.click(button)

    await waitFor(() => {
      expect(screen.queryByText('住所を入力してください')).not.toBeInTheDocument()
    })
  })
})