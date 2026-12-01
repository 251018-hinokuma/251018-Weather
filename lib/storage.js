const ADDRESS_KEY = 'Addresses'

export function loadAddresses() {
  try {
    const saved = localStorage.getItem(ADDRESS_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function saveAddresses(addresses) {
  localStorage.setItem(ADDRESS_KEY, JSON.stringify(addresses))
}
