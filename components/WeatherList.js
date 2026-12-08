'use client'

import { useState } from 'react'
import WeatherView from "@/components/WeatherView"
import styles from "./WeatherList.module.css"
export default function WeatherList({addresses,user,reloadPage}){
    if (addresses.length === 0) {
        return <p>確認したい住所がありません</p>
    }

    return(
        <div>
            {addresses.map((address)=>{
                return(
                    <div key={address.id} className={styles.info}>
                        <WeatherView address={address} user={user} reloadPage={reloadPage} />
                    </div>
                )
            })}
        </div>
    )
}