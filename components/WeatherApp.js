'use client'

import { useEffect, useState } from 'react'

import { loadAddresses, saveAddresses } from '@/lib/storage'
import {addAddress,deleteAddress} from "@/lib/address"
import WeatherAdd from "@/components/WeatherAdd"
import WeatherList from "@/components/WeatherList"


export default function WeatherApp() {
  const [addresses, setAddresses] = useState(loadAddresses)

  useEffect(() => {
    saveAddresses(addresses)
  }, [addresses])

  function handleAdd(text) {
    setAddresses(addAddress(addresses, text))
  }


  function handleDelete(id) {
    setAddresses(deleteAddress(addresses, id))
  }


  return (
    <div>
      <h1>天気予報</h1>
      <WeatherAdd onAdd={handleAdd}/>
      <WeatherList  addresses={addresses} onDelete={handleDelete}/>
    </div>
  )
}
