export async function addressAPI(address) {
       const addressURL = process.env.NEXT_PUBLIC_ADDRESS_API_URL;
       console.log("addressURL: " + addressURL)
       if (!addressURL) throw new Error('ADDRESS_API_URL is not set')
    const res=await fetch(`${addressURL }q=${encodeURIComponent(address)}`)
       console.log("res: " + res)
    if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
    }
    
    const data = await res.json()
    return data
    
}

export async function weatherAPI(coordinates) {
    const weatherURL = process.env.NEXT_PUBLIC_WEATHER_API_URL;
    if (!weatherURL) throw new Error('WEATHER_API_URL is not set')
    const res=await fetch(`${weatherURL }latitude=${coordinates[0]}&longitude=${coordinates[1]}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FTokyo&forecast_days=7`)
    if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
    }
    const data = await res.json()
    return data
}