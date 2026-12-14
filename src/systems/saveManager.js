import { getRankForLevel, SKILL_KEYS } from './playerProgression.js'

export const SAVE_KEY = 'cyber-intern-save.v2'
const LEGACY_KEY = 'cyber-intern-save.v1'

export function createInitialProgress() {
  return {
    v: 2,
    player: { x: 316, y: 384 },
    level: 1,
    xp: 0,
    credits: 0,
    rank: getRankForLevel(1).title,
    skills: Object.fromEntries(SKILL_KEYS.map((k) => [k, 0])),
    completedMissionIds: [],
    activeMissionIds: [],
    missionState: {}, // missionId -> state
    chapter: 1,
    inventory: [],
    settings: { music: true, sfx: true },
    day: 1
  }
}

function migrateV1(v1) {
  const p = createInitialProgress()
  const answered = v1?.answered && typeof v1.answered === 'object' ? v1.answered : {}
  const answeredCount = Object.keys(answered).length
  if (answeredCount > 0) {
    p.activeMissionIds = ['m1_phishing']
    p.missionState['m1_phishing'] = { answers: { ...answered }, reported: v1.questState === 'done' }
  }
  if (v1?.questState === 'done') {
    p.completedMissionIds = ['m1_phishing']
    p.activeMissionIds = []
    p.xp = 100
    p.credits = 50
    p.level = 2
    p.rank = getRankForLevel(2).title
    p.skills.technicalKnowledge = 10
    p.skills.threatDetection = 30
    p.chapter = 2
    p.inventory = ['Phishing Badge']
  } else if (v1?.questState === 'report') {
    p.missionState['m1_phishing'] = { answers: { ...answered }, reported: false, readyToReport: true }
  }
  return p
}

export function normalizeSave(raw) {
  if (!raw || typeof raw !== 'object') return null
  if (raw.v === 1 || (!raw.v && raw.questState)) return migrateV1(raw)
  if (raw.v !== 2) return null
  const base = createInitialProgress()
  const p = { ...base, ...raw }
  p.v = 2
  p.player = {
    x: typeof raw.player?.x === 'number' ? raw.player.x : base.player.x,
    y: typeof raw.player?.y === 'number' ? raw.player.y : base.player.y
  }
  p.level = typeof raw.level === 'number' ? Math.min(10, Math.max(1, Math.floor(raw.level))) : 1
  p.xp = typeof raw.xp === 'number' && raw.xp >= 0 ? raw.xp : 0
  p.credits = typeof raw.credits === 'number' && raw.credits >= 0 ? raw.credits : 0
  p.rank = getRankForLevel(p.level).title
  p.skills = { ...base.skills }
  for (const k of SKILL_KEYS) if (typeof raw.skills?.[k] === 'number' && raw.skills[k] >= 0) p.skills[k] = raw.skills[k]
  p.completedMissionIds = Array.isArray(raw.completedMissionIds) ? raw.completedMissionIds.filter((x) => typeof x === 'string') : []
  p.activeMissionIds = Array.isArray(raw.activeMissionIds) ? raw.activeMissionIds.filter((x) => typeof x === 'string') : []
  p.missionState = raw.missionState && typeof raw.missionState === 'object' ? { ...raw.missionState } : {}
  p.chapter = typeof raw.chapter === 'number' ? Math.min(5, Math.max(1, Math.floor(raw.chapter))) : 1
  p.inventory = Array.isArray(raw.inventory) ? raw.inventory.filter((x) => typeof x === 'string') : []
  p.settings = { ...base.settings, ...(raw.settings && typeof raw.settings === 'object' ? raw.settings : {}) }
  p.day = typeof raw.day === 'number' && raw.day > 0 ? Math.floor(raw.day) : 1
  const xpLevel = Math.max(p.level, levelForXpSafe(p.xp))
  p.level = xpLevel
  p.rank = getRankForLevel(p.level).title
  return p
}

function levelForXpSafe(xp) {
  const thresholds = [0,100,250,450,700,1000,1400,1900,2500,3200]
  let level = 1
  thresholds.forEach((t,i)=>{ if (xp>=t) level=i+1 })
  return level
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (raw) return normalizeSave(JSON.parse(raw))
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) return normalizeSave(JSON.parse(legacy))
    return null
  } catch {
    return null
  }
}

export function writeSave(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...progress, v: 2 }))
  } catch { /* storage blocked/full */ }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(LEGACY_KEY) } catch {}
}
