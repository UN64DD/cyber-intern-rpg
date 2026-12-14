export const RANKS = [
  { level: 1, title: 'New Intern', xp: 0 },
  { level: 2, title: 'Junior Intern', xp: 100 },
  { level: 3, title: 'IT Assistant', xp: 250 },
  { level: 4, title: 'Security Trainee', xp: 450 },
  { level: 5, title: 'Junior Analyst', xp: 700 },
  { level: 6, title: 'Security Analyst', xp: 1000 },
  { level: 7, title: 'Incident Responder', xp: 1400 },
  { level: 8, title: 'Security Specialist', xp: 1900 },
  { level: 9, title: 'Senior Analyst', xp: 2500 },
  { level: 10, title: 'Cybersecurity Professional', xp: 3200 }
]

export const SKILL_KEYS = [
  'technicalKnowledge',
  'threatDetection',
  'problemSolving',
  'networkAnalysis'
]

export function xpForLevel(level) {
  const row = RANKS.find((r) => r.level === level)
  return row ? row.xp : RANKS[RANKS.length - 1].xp
}

export function getRankForLevel(level) {
  let current = RANKS[0]
  for (const row of RANKS) if (level >= row.level) current = row
  return current
}

export function levelForXp(xp) {
  let level = 1
  for (const row of RANKS) if (xp >= row.xp) level = row.level
  return level
}

export function xpToNext(xp, level) {
  const next = RANKS.find((r) => r.level === level + 1)
  if (!next) return { current: xp - xpForLevel(level), needed: 0, maxed: true }
  const base = xpForLevel(level)
  return { current: xp - base, needed: next.xp - base, maxed: false }
}

export function applyMissionRewards(progress, mission) {
  if (progress.completedMissionIds.includes(mission.id)) {
    return { granted: false, leveledUp: false, levelsGained: 0 }
  }
  const before = progress.level
  progress.completedMissionIds.push(mission.id)
  progress.xp += mission.rewards?.xp || 0
  progress.credits += mission.rewards?.credits || 0
  const skillRewards = mission.rewards?.skills || {}
  for (const [k, v] of Object.entries(skillRewards)) {
    if (typeof progress.skills[k] === 'number') progress.skills[k] += v
  }
  for (const item of mission.rewards?.items || []) {
    if (!progress.inventory.includes(item)) progress.inventory.push(item)
  }
  progress.level = levelForXp(progress.xp)
  progress.rank = getRankForLevel(progress.level).title
  return { granted: true, leveledUp: progress.level > before, levelsGained: progress.level - before }
}
