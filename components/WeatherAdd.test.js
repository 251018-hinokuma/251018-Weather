import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WeatherAdd from './WeatherAdd'

const onAdd = jest.fn()
test('住所を追加する', async () => {
    const addresses = [
        { id: 'a', text: '札幌' },
        { id: 'b', text: '石狩' },
    ]

    render(<WeatherAdd addresses={addresses} onAdd={onAdd}/>)

    const input = screen.getByPlaceholderText('住所を入力')
    const button = screen.getByRole('button', { name: '追加' })

    await userEvent.type(input, '函館')
    await userEvent.click(button)

    expect(onAdd).toHaveBeenCalledWith('函館')
})
test ('空の住所を追加しようとするとエラーが表示される', async () => {
    render(<WeatherAdd addresses={[]} onAdd={onAdd} />)
    const button = screen.getByRole('button', { name: '追加' })
    await userEvent.click(button)

    const errorMessage = screen.getByText('住所を入力してください')
    expect(errorMessage).toBeInTheDocument()
})

test('住所を追加した後、入力欄が空になる', async () => {
    render(<WeatherAdd addresses={[]} onAdd={onAdd} />)
    const input = screen.getByPlaceholderText('住所を入力')
    const button = screen.getByRole('button', { name: '追加' })

    await userEvent.type(input, '函館')
    await userEvent.click(button)

    expect(input.value).toBe('')
})
test('住所を追加した後、エラーメッセージが消える', async () => {
    render(<WeatherAdd addresses={[]} onAdd={onAdd} />)
    const input = screen.getByPlaceholderText('住所を入力')
    const button = screen.getByRole('button', { name: '追加' })

    await userEvent.type(input, '函館')
    await userEvent.click(button)

    expect(screen.queryByText('住所を入力してください')).not.toBeInTheDocument()
})

