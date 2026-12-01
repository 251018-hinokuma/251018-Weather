export async function addressAPI(address) {
       const addressURL = process.env.NEXT_PUBLIC_ADDRESS_API_URL;
       if (!addressURL) throw new Error('ADDRESS_API_URL is not set')
    const res=await fetch(`${addressURL .replace('${address}', encodeURIComponent(address))}`)
    if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
    }
    
    const data = await res.json()
    return data
    
}

export async function weatherAPI(coordinates) {
    const weatherURL = process.env.NEXT_PUBLIC_WEATHER_API_URL;
    if (!weatherURL) throw new Error('WEATHER_API_URL is not set')
    const res=await fetch(`${weatherURL .replace('${latitude}', coordinates[1]).replace('${longitude}', coordinates[0])}`)
    if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
    }
    const data = await res.json()
    return data
}