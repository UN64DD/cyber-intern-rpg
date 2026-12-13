const SAVE_KEY = 'cyber-intern-save.v1'

// Thin, throw-safe wrapper: a broken or blocked localStorage must never
// take the game down, it only costs the player their save.
export const SaveSystem = {
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY)
      if (!raw) return null
      const data = JSON.parse(raw)
      return data && data.v === 1 ? data : null
    } catch {
      return null
    }
  },

  save(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, ...data }))
    } catch {
      // Storage full or disabled - progress stays in memory for this session.
    }
  },

  clear() {
    try {
      localStorage.removeItem(SAVE_KEY)
    } catch {
      // Nothing to clean up.
    }
  }
}
