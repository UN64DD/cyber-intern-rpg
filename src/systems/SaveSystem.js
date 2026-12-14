import { loadSave as load, writeSave, clearSave as clear, createInitialProgress, normalizeSave, SAVE_KEY } from './saveManager.js'

const LEGACY_KEY = 'cyber-intern-save.v1'

export const SaveSystem = {
  load() {
    // preserve legacy raw return for old callers? no, old callers expect v1 shape.
    try {
      const rawV2 = localStorage.getItem(SAVE_KEY)
      if (rawV2) return normalizeSave(JSON.parse(rawV2))
      const raw = localStorage.getItem(LEGACY_KEY)
      if (!raw) return null
      const data = JSON.parse(raw)
      return data && data.v === 1 ? data : null
    } catch { return null }
  },

  loadProgress() { return load() },

  save(data) {
    if (data && ('questState' in data || ('answered' in data && !('level' in data)))) {
      try { localStorage.setItem(LEGACY_KEY, JSON.stringify({ v: 1, ...data })) } catch {}
      return
    }
    if (data && data.v === 2) { writeSave(data); return }
    const existing = load() || createInitialProgress()
    writeSave(normalizeSave({ ...existing, ...data, v: 2 }) || existing)
  },

  clear() { clear() }
}

export { createInitialProgress, normalizeSave, SAVE_KEY }
