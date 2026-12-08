'use client'

import { useEffect, useState } from 'react'
import {addressAPI,weatherAPI} from "@/lib/api"
import { deleteAddress } from '@/lib/address'
import styles from "./WeatherView.module.css"
export default function WeatherView({ address,user,reloadPage }) {

   const [getAddress,setGetAddress]=useState("")
   const [getWeather,setGetWeather]=useState("")
   const [error, setError] = useState('')


   useEffect(() => {
  async function Weather() {
    try {
        setError('')
        
        console.log("address: " + address.text)
        const localaddress = await addressAPI(address.text)
        console.log("localaddress: " + localaddress)
      if (!Array.isArray(localaddress) || localaddress.length === 0) {
        setError(`住所が見つかりませんでした: ${address.text}`)
        throw new Error(`住所が見つかりませんでした: ${address.text}`)
      }

      const coords = localaddress[0]?.geometry?.coordinates
      if (!Array.isArray(coords) || coords.length < 2) {
        setError(`座標データが取得できませんでした: ${address.text}`)
        throw new Error('座標データが取得できませんでした')
      }

      // coords は [経度(0), 緯度(1)] -> weatherAPI には [緯度, 経度] の配列で渡す
      const localweather = await weatherAPI([coords[1], coords[0]])
      setGetAddress(localaddress)
      setGetWeather(localweather)
      console.log(localaddress) 
    } catch (err) {
      setGetWeather("")
      setError(err.message)
      alert(err)
    }
  }
  Weather()
}, [address?.id, address?.text])

const handleDelete = async (id) => {
  const result = await deleteAddress(id)
  if (result?.error) {
    console.error('削除エラー:', result.error)
    return
  }
  await reloadPage?.()
}
  return (
    <li>
        <p>{address.text}の天気</p>

        <div>
            {error ? (
                <p role="alert" style={{ color: 'red' }}>
                    {error}
                </p>
            ):(
              <span className={styles.local}>
                {getWeather?.daily?.time?.map((day,n)=>{
                    
                    return(
                        <div key={day} className={styles.info}>
                            <div>
                                <p>日付:{getWeather.daily.time[n]}</p>
                                <p>天気:{getWeather.daily.weather_code[n]===0 ? "快晴" 
                                    :getWeather.daily.weather_code[n]===1 ? "晴れ" 
                                    : getWeather.daily.weather_code[n]===2 ?"一部曇り" 
                                    : getWeather.daily.weather_code[n]===3 ?"曇り"
                                    : getWeather.daily.weather_code[n]===45 ||getWeather.daily.weather_code[n]===48 ?"霧"
                                    : getWeather.daily.weather_code[n]>=51 && getWeather.daily.weather_code[n]<=57 ?"霧雨"
                                    : (getWeather.daily.weather_code[n]>=61 && getWeather.daily.weather_code[n]<=67)|| (getWeather.daily.weather_code[n]>=80 && getWeather.daily.weather_code[n]<=82)?"雨"
                                    : getWeather.daily.weather_code[n]>=95 && getWeather.daily.weather_code[n]<=99 ?"雷雨"
                                    : (getWeather.daily.weather_code[n]>=71 && getWeather.daily.weather_code[n]<=77)|| (getWeather.daily.weather_code[n]>=85 || getWeather.daily.weather_code[n]<=86)?"雪"
                                    : (getWeather.daily.weather_code[n]>=61 && getWeather.daily.weather_code[n]<=67)|| (getWeather.daily.weather_code[n]>=80 && getWeather.daily.weather_code[n]<=82)?"雨"

                                    :"不明"}</p>

                                <p>最高気温:{getWeather.daily.temperature_2m_max[n]}</p> 
                                <p>最低気温:{getWeather.daily.temperature_2m_min[n]}</p>
                            </div>
                        </div>
                    )
                })}
                
            </span>
            )}
            
        </div>
        <button onClick={() => handleDelete(address.id)} aria-label={`${address.text}を削除`}>
        削除
      </button>
    </li>
  )
}
