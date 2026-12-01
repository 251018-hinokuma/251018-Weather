import { json } from 'stream/consumers'
import { addressAPI,weatherAPI } from './api'
beforeEach(() => {
  global.fetch = jest.fn()
})

test('成功したら text だけの配列を返す（address）', async () => {
  fetch.mockResolvedValue({
    ok: true,
    json: async () => [
      {id:'a', text:'札幌'},
      {id:'b', text:'石狩'},
    ],
  })
  const addressURL = `https://example.com/address?q=${address}`;
  const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FTokyo&forecast_days=7`;
  const result = await addressAPI(json.text)

  expect(result).toEqual(['札幌', '石狩'])
  expect(fetch).toHaveBeenCalledWith(`${addressURL.replace('${json.text}', encodeURIComponent(json.text))}`)
})

test('サーバがエラーを返したら例外を投げる', async () => {
  fetch.mockResolvedValue({ ok: false, status: 500 })

  await expect(addressAPI()).rejects.toThrow('HTTP 500')
})

test('成功したら title だけの配列を返す（weather）', async () => {
  fetch.mockResolvedValue({
    ok: true,
    json: async () => [
      {id:'a', text:'札幌'},
      {id:'b', text:'石狩'},
    ],
  })
  const addressURL = process.env.ADDRESS_API_URL;
  const weatherURL = process.env.WEATHER_API_URL;
  const result_1 =await addressAPI(json.text)
  const result_2 = await weatherAPI([result_1[0].geometry.coordinates[1],result_1[0].geometry.coordinates[0]])

  expect(result_2).toEqual(['', ''])
  expect(fetch).toHaveBeenCalledWith(`${weatherURL.replace('${latitude}', coordinates[1]).replace('${longitude}', coordinates[0])}`)
})

test('サーバがエラーを返したら例外を投げる', async () => {
  fetch.mockResolvedValue({ ok: false, status: 500 })

  await expect(weatherAPI()).rejects.toThrow('HTTP 500')
})
