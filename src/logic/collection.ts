const STORAGE_KEY = 'devclass_rpg_discovered_v1'

export function loadDiscovered(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function registerDiscovered(className: string): string[] {
  const current = loadDiscovered()
  if (current.includes(className)) return current
  const updated = [...current, className]
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Ignorar errores de cuota en modo privado
  }
  return updated
}
