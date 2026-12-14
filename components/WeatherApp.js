'use client'

import { useCallback, useEffect, useState } from 'react'

import { loadAddresses } from '@/lib/storage'

import WeatherAdd from '@/components/WeatherAdd'
import WeatherList from '@/components/WeatherList'

export default function WeatherApp({ user }) {
  const [addresses, setAddresses] = useState([])
  const [reload, setReload] = useState(0)

  const reloadPage = useCallback(() => {
    setReload((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let active = true

    loadAddresses(user?.id).then((data) => {
      if (active) {
        setAddresses(data)
      }
    })

    return () => {
      active = false
    }
  }, [user?.id, reload])

  return (
    <div>
      <h1>天気予報</h1>
      <WeatherAdd user={user} reloadPage={reloadPage} />
      <WeatherList addresses={addresses} user={user} reloadPage={reloadPage} />
    </div>
  )
}