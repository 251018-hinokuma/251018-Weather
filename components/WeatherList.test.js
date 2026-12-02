import { render, screen, within } from '@testing-library/react'
import WeatherList from './WeatherList'
test('複数のアドレスを並べる', async () => {
    const addresses = [
        { id: 'a', text: '札幌' },
        { id: 'b', text: '石狩' },
    ]
    
    render(<WeatherList addresses={addresses} />)

    const items = screen.getAllByText(/の天気/)
    expect(within(items[0]).getByText(/札幌の天気/)).toBeInTheDocument()
    expect(within(items[1]).getByText(/石狩の天気/)).toBeInTheDocument()
})

test('アドレスがない場合確認したい住所がありませんと表示', async () => {
    const addresses = []
    render(<WeatherList addresses={addresses} />)

    const message = screen.getByText('確認したい住所がありません')
    expect(message).toBeInTheDocument()
})