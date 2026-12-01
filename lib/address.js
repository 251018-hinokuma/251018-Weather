export function createAddress(text){
     return { id: crypto.randomUUID(), text }
}

export function addAddress(addresses,text){
    return [...addresses,createAddress(text)]
}

export function deleteAddress(addresses,id){
    return addresses.filter((address) => address.id !== id)
}