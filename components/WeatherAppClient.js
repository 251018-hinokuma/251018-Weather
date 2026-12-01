'use client'

import dynamic from 'next/dynamic'

const WeatherApp = dynamic(() => import('./WeatherApp'), {
  ssr: false,
  loading: () => <p>読み込み中…</p>,
})

export default WeatherApp
