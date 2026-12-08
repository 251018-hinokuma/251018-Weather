'use client'

import { useCallback, useEffect, useState } from 'react'

import { loadAddresses } from '@/lib/storage'

import WeatherAdd from "@/components/WeatherAdd"
import WeatherList from "@/components/WeatherList"




export default function WeatherApp({user}) {
  const [addresses, setAddresses] = useState([])
  const getaddresses=useCallback(async()=>{
    const data=await loadAddresses(user.id)
    setAddresses(data)
    },[user])
  useEffect(()=>{
    getaddresses()
  },[getaddresses])
  return (
    <div>
      <h1>天気予報</h1>
      <WeatherAdd user={user}/>
      <WeatherList  addresses={addresses} user={user} />
    </div>
  )
}
