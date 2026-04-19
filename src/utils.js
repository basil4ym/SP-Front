export function getBase(baseUrl) {
  return baseUrl.trim().replace(/\/+$/, '')
}

export async function apiFetch(baseUrl, path, opts = {}) {
  const res = await fetch(getBase(baseUrl) + path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  const text = await res.text()
  let json = null
  try { json = text ? JSON.parse(text) : null } catch { json = { raw: text } }
  if (!res.ok) throw new Error(json?.error || 'HTTP ' + res.status)
  return json
}

export function levelClass(level = '') {
  const l = level.toUpperCase()
  if (l === 'GOOD')    return 'good'
  if (l === 'WARNING') return 'warning'
  if (l === 'DANGER')  return 'danger'
  return ''
}

export function co2ColorClass(ppm) {
  if (ppm == null)  return ''
  if (ppm <= 1000)  return 'good'
  if (ppm <= 5000)  return 'warning'
  return 'danger'
}

export function timeAgo(ms) {
  const diff = Math.round((Date.now() - ms) / 1000)
  if (diff < 60)   return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  return new Date(ms).toLocaleTimeString()
}
