import { render, screen } from '@testing-library/react'
import WeatherAppClient from './WeatherAppClient'

jest.mock('@/lib/storage', () => ({
  loadAddresses: jest.fn(async () => []),
}))

test('WeatherAppコンポーネントが正しくレンダリングされる', async () => {
  render(<WeatherAppClient user={{ id: 'test-user-id', name: 'テストユーザー' }} />)
  const title = await screen.findByRole('heading', { name: '天気予報' })
  expect(title).toBeInTheDocument()
})