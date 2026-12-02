import { render, screen, within } from '@testing-library/react'
import WeatherApp from './WeatherApp'
test('WeatherAppコンポーネントが正しくレンダリングされる', () => {
    render(<WeatherApp />)
    const title = screen.getByRole('heading', { name: '天気予報' })
    expect(title).toBeInTheDocument()
})

test('WeatherAddコンポーネントが正しくレンダリングされる', () => {
    render(<WeatherApp />)
    const input = screen.getByPlaceholderText('住所を入力')
    const button = screen.getByRole('button', { name: '追加' })
    expect(input).toBeInTheDocument()
    expect(button).toBeInTheDocument()
})

test('WeatherListコンポーネントが正しくレンダリングされる', () => {
    render(<WeatherApp />)
    const list = screen.getByText('確認したい住所がありません')
    expect(list).toBeInTheDocument()
})