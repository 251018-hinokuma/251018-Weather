import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WeatherView from './WeatherView'
import { addressAPI, weatherAPI } from '@/lib/api'
import { deleteAddress } from '@/lib/address'

jest.mock('@/lib/api', () => ({
  addressAPI: jest.fn(),
  weatherAPI: jest.fn(),
}))

jest.mock('@/lib/address', () => ({
  deleteAddress: jest.fn(async () => ({ message: 'Address deleted' })),
}))

const mockAddress = { id: 'a', text: '札幌' }

const mockAddressResponse = [
  {
    geometry: {
      coordinates: [141.3544, 43.0618], // [経度, 緯度]
    },
  },
]

const mockWeatherResponse = {
  daily: {
    time: ['2026-12-01', '2026-12-02'],
    weather_code: [0, 61],
    temperature_2m_max: [6, 3],
    temperature_2m_min: [-1, -2],
  },
}

beforeEach(() => {
  jest.clearAllMocks()
  window.alert = jest.fn()
})

test('住所から座標と天気を取得し、日付・天気・最高/最低気温を表示する', async () => {
  addressAPI.mockResolvedValue(mockAddressResponse)
  weatherAPI.mockResolvedValue(mockWeatherResponse)

  render(<WeatherView address={mockAddress} reloadPage={jest.fn()} />)

  expect(screen.getByText('札幌の天気')).toBeInTheDocument()

  await waitFor(() => {
    expect(screen.getByText('日付:2026-12-01')).toBeInTheDocument()
  })

  expect(addressAPI).toHaveBeenCalledWith('札幌')
  expect(weatherAPI).toHaveBeenCalledWith([43.0618, 141.3544])

  expect(screen.getByText('天気:快晴')).toBeInTheDocument()
  expect(screen.getByText('最高気温:6')).toBeInTheDocument()
  expect(screen.getByText('最低気温:-1')).toBeInTheDocument()

  expect(screen.getByText('日付:2026-12-02')).toBeInTheDocument()
  expect(screen.getByText('天気:雨')).toBeInTheDocument()
  expect(screen.getByText('最高気温:3')).toBeInTheDocument()
  expect(screen.getByText('最低気温:-2')).toBeInTheDocument()
})

test('住所が見つからない場合は座標データが取得できませんでしたと表示される', async () => {
  addressAPI.mockResolvedValue([{ id: 'a', text: 'hfasdilhna hakjfe' }])

  render(
    <WeatherView
      address={{ id: 'a', text: 'hfasdilhna hakjfe' }}
      reloadPage={jest.fn()}
    />
  )

  await waitFor(() => {
    expect(screen.getByText('座標データが取得できませんでした')).toBeInTheDocument()
  })
})

test('削除ボタンをクリックすると deleteAddress と reloadPage が呼ばれる', async () => {
  addressAPI.mockResolvedValue(mockAddressResponse)
  weatherAPI.mockResolvedValue(mockWeatherResponse)
  const handleReload = jest.fn()
  const user = userEvent.setup()

  render(<WeatherView address={mockAddress} reloadPage={handleReload} />)

  await waitFor(() => {
    expect(screen.getByText('日付:2026-12-01')).toBeInTheDocument()
  })

  await user.click(screen.getByRole('button', { name: '札幌を削除' }))

  await waitFor(() => {
    expect(deleteAddress).toHaveBeenCalledWith('a')
    expect(handleReload).toHaveBeenCalledTimes(1)
  })
})

test('API がエラーを投げたら alert が呼ばれる', async () => {
  addressAPI.mockRejectedValue(new Error('取得失敗'))

  render(<WeatherView address={mockAddress} reloadPage={jest.fn()} />)

  await waitFor(() => {
    expect(window.alert).toHaveBeenCalled()
  })
})