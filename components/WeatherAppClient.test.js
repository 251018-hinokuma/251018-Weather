import { render, screen, within } from '@testing-library/react'
import WeatherAppClient from './WeatherAppClient'
test('WeatherAppコンポーネントが正しくレンダリングされる',async () => {
    render(<WeatherAppClient />)
    const title = await screen.findByRole('heading', { name: '天気予報' })
    expect(title).toBeInTheDocument()
})
