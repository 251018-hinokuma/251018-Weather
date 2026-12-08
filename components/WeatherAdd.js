'use client'

import { useState } from 'react'
import { addAddress } from '@/lib/address'
export default function WeatherAdd({ user,reloadPage }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (trimmed === '') {
      setError('住所を入力してください')
      return
    }
    addAddress(trimmed,user?.id)
    await reloadPage()
    setText('')
  }

  function handleChange(e) {
    setText(e.target.value)
    setError('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" value={text} onChange={handleChange} placeholder="住所を入力" aria-label="住所" />
      <button type="submit">追加</button>
      {error && (
        <p role="alert" style={{ color: 'red' }}>
          {error}
        </p>
      )}
    </form>
  )
}
