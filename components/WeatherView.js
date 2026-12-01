'use client'

import { useEffect, useState } from 'react'
import {addressAPI,weatherAPI} from "@/lib/api"
import styles from "./WeatherView.module.css"
export default function WeatherView({ address, onDelete }) {

   const [getAddress,setGetAddress]=useState("")
   const [getWeather,setGetWeather]=useState("")


   useEffect(()=>{
    async function  Weather() {
        try{
            const localaddress=await addressAPI(address.text)
            const localweather=await weatherAPI([localaddress[0].geometry.coordinates[1],localaddress[0].geometry.coordinates[0]])
            setGetAddress(localaddress)
            setGetWeather(localweather)
        }catch(err){
            alert(err)
        }
    }
    Weather()
   },[address])
  return (
    <li>
        <p>{address.text}の天気</p>

        <div>
            <span className={styles.local}>
                {getWeather?.daily?.time?.map((day,n)=>{
                    
                    return(
                        <div key={day.id} className={styles.info}>
                            <div>
                                <p>日付:{getWeather.daily.time[n]}</p>
                                <p>天気:{getWeather.daily.weather_code[n]===0 ? "快晴" 
                                    :getWeather.daily.weather_code[n]===1 ? "晴れ" 
                                    : getWeather.daily.weather_code[n]===2 ?"一部曇り" 
                                    : getWeather.daily.weather_code[n]===3 ?"曇り"
                                    : getWeather.daily.weather_code[n]===45 ||getWeather.daily.weather_code[n]===48 ?"霧"
                                    : getWeather.daily.weather_code[n]>=51 && getWeather.daily.weather_code[n]<=57 ?"霧雨"
                                    : (getWeather.daily.weather_code[n]>=61 && getWeather.daily.weather_code[n]<=67)|| (getWeather.daily.weather_code[n]>=80 && getWeather.daily.weather_code[n]<=82)?"雨"
                                    : (getWeather.daily.weather_code[n]>=71 && getWeather.daily.weather_code[n]<=77)|| (getWeather.daily.weather_code[n]>=85 || getWeather.daily.weather_code[n]<=86)?"雪"
                                    : (getWeather.daily.weather_code[n]>=61 && getWeather.daily.weather_code[n]<=67)|| (getWeather.daily.weather_code[n]>=80 && getWeather.daily.weather_code[n]<=82)?"雨"
                                    : getWeather.daily.weather_code[n]>=95 && getWeather.daily.weather_code[n]<=99 ?"雷雨"
                                    :"不明"}</p>

                                <p>最高気温:{getWeather.daily.temperature_2m_max[n]}</p> 
                                <p>最低気温:{getWeather.daily.temperature_2m_min[n]}</p>
                            </div>
                        </div>
                    )
                })}
                
            </span>
        </div>
        <button onClick={() => onDelete(address.id)} aria-label={`${address.text}を削除`}>
        削除
      </button>
    </li>
  )
}
