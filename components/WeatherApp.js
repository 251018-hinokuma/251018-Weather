'use client'

import { useCallback, useEffect, useState } from 'react'

import { loadAddresses } from '@/lib/storage'

import WeatherAdd from "@/components/WeatherAdd"
import WeatherList from "@/components/WeatherList"




export default function WeatherApp({user}) {
  const [addresses, setAddresses] = useState([])
  const [reload,setReload]=useState(0)
  const reloadPage=(()=>{
    setReload((prev) => prev + 1)
  })

  const getaddresses=useCallback(async()=>{
    const data=await loadAddresses(user.id)
    setAddresses(data)
    },[user])

  useEffect(()=>{
    getaddresses()
  },[getaddresses,reload])
  return (
    <div>
      <h1>天気予報</h1>
      <WeatherAdd user={user} reloadPage={reloadPage}/>
      <WeatherList  addresses={addresses} user={user} reloadPage={reloadPage}/>
    </div>
  )
}
