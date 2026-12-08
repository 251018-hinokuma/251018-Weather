

export async function loadAddresses(userId) {
  try {
    const response = await fetch(`/api/addresses?userId=${encodeURIComponent(userId)}`,{ cache: "no-store" })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    const  rows  = await response.json()
    return rows.map((row) => ({
      id: row.id,
      text: row.address,
      user: row.user_id,
      created_at: row.created_at,
    }));
  } catch {
    return []
  }
}


