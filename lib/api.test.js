import { addressAPI, weatherAPI } from './api'

const ADDRESS_TEMPLATE =
  'https://example.com/address?'
const WEATHER_TEMPLATE =
  'https://api.open-meteo.com/v1/forecast?'

beforeEach(() => {
  global.fetch = jest.fn()
  process.env.NEXT_PUBLIC_ADDRESS_API_URL = ADDRESS_TEMPLATE
  process.env.NEXT_PUBLIC_WEATHER_API_URL = WEATHER_TEMPLATE
})

test('成功したら住所検索レスポンスを返す（address）', async () => {
  const mockResponse = [
    { geometry: { coordinates: [141.3544, 43.0618] }, properties: { title: '札幌' } },
  ]
  fetch.mockResolvedValue({
    ok: true,
    json: async () => mockResponse,
  })

  const result = await addressAPI('札幌')

  expect(result).toEqual(mockResponse)
  expect(fetch).toHaveBeenCalledWith(
    `https://example.com/address?q=${encodeURIComponent('札幌')}`
  )
})

test('住所APIがエラーを返したら例外を投げる', async () => {
  fetch.mockResolvedValue({ ok: false, status: 500 })

  await expect(addressAPI('札幌')).rejects.toThrow('HTTP 500')
})

test('住所座標から天気APIを呼び出しレスポンスを返す（weather）', async () => {
  const addressResponse = [
    { geometry: { coordinates: [141.3544, 43.0618] } },
  ]
  const weatherResponse = {
    daily: {
      time: ['2026-12-01'],
      weather_code: [1],
      temperature_2m_max: [5],
      temperature_2m_min: [-2],
    },
  }

  fetch
    .mockResolvedValueOnce({
      ok: true,
      json: async () => addressResponse,
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => weatherResponse,
    })

  const addrResult = await addressAPI('札幌')
  const [lon, lat] = addrResult[0].geometry.coordinates
  const weatherResult = await weatherAPI([lat, lon])

  expect(weatherResult).toEqual(weatherResponse)
  expect(fetch).toHaveBeenNthCalledWith(
    2,
    'https://api.open-meteo.com/v1/forecast?latitude=43.0618&longitude=141.3544&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FTokyo&forecast_days=7'
  )
})

test('天気APIがエラーを返したら例外を投げる', async () => {
  fetch.mockResolvedValue({ ok: false, status: 500 })

  await expect(weatherAPI([43.0618, 141.3544])).rejects.toThrow('HTTP 500')
})

test('環境変数が設定されていない場合は例外を投げる', async () => {
  delete process.env.NEXT_PUBLIC_ADDRESS_API_URL
  await expect(addressAPI('札幌')).rejects.toThrow('ADDRESS_API_URL is not set')
})

test('環境変数が設定されていない場合は例外を投げる', async () => {
  delete process.env.NEXT_PUBLIC_WEATHER_API_URL
  await expect(weatherAPI([43.0618, 141.3544])).rejects.toThrow('WEATHER_API_URL is not set')
})