import { getMissionById, MISSIONS } from '../data/missions.js'
import { applyMissionRewards } from './playerProgression.js'

export function isMissionAvailable(progress, mission) {
  if (progress.completedMissionIds.includes(mission.id) && !mission.repeatableDaily) return false
  if (progress.activeMissionIds.includes(mission.id)) return true
  const req = mission.requires || {}
  if ((req.level || 1) > progress.level) return false
  for (const id of req.missions || []) if (!progress.completedMissionIds.includes(id)) return false
  for (const [skill, val] of Object.entries(req.skills || {})) {
    if ((progress.skills[skill] || 0) < val) return false
  }
  // daily repeatable: allow once per "day" - simple: only when not completedToday flag
  if (mission.repeatableDaily) {
    const st = progress.missionState[mission.id]
    if (st?.completedDay === progress.day) return false
  }
  return true
}

export function getAvailableMissions(progress) {
  return MISSIONS.filter((m) => isMissionAvailable(progress, m))
}

export function getActiveMissions(progress) {
  return progress.activeMissionIds.map(getMissionById).filter(Boolean)
}

export function getCurrentMission(progress) {
  // prefer main active, else side
  const active = getActiveMissions(progress)
  return active.find((m) => m.type === 'main') || active[0] || null
}

export function acceptMission(progress, missionId) {
  const mission = getMissionById(missionId)
  if (!mission) return { ok: false, reason: 'not-found' }
  if (progress.activeMissionIds.includes(missionId)) return { ok: true, already: true }
  if (progress.completedMissionIds.includes(missionId) && !mission.repeatableDaily) return { ok: false, reason: 'completed' }
  if (!isMissionAvailable(progress, mission)) return { ok: false, reason: 'locked' }
  progress.activeMissionIds.push(missionId)
  const base = { started: true }
  // init state
  if (missionId === 'm1_phishing') progress.missionState[missionId] = { ...(progress.missionState[missionId]||{}), answers: progress.missionState[missionId]?.answers||{} }
  else progress.missionState[missionId] = { ...(progress.missionState[missionId]||{}), objectives: {} }
  return { ok: true, ...base }
}

export function setMissionObjective(progress, missionId, objectiveId, value = true) {
  const st = progress.missionState[missionId] || (progress.missionState[missionId] = { objectives: {} })
  st.objectives = st.objectives || {}
  st.objectives[objectiveId] = value
}

export function isMissionObjectivesComplete(progress, mission) {
  const st = progress.missionState[mission.id] || {}
  if (mission.id === 'm1_phishing') {
    const answers = st.answers || {}
    const count = Object.keys(answers).length
    return { review: count >= 3, reported: !!st.reported, complete: count >= 3 && !!st.reported }
  }
  const objs = mission.objectives || []
  const done = objs.every((o) => st.objectives?.[o.id])
  return { ...Object.fromEntries(objs.map(o=>[o.id, !!st.objectives?.[o.id]])), complete: done }
}

export function canClaimReward(progress, missionId) {
  const mission = getMissionById(missionId)
  if (!mission) return false
  if (!progress.activeMissionIds.includes(missionId) && !(mission.repeatableDaily && progress.missionState[missionId]?.complete)) return false
  const status = isMissionObjectivesComplete(progress, mission)
  if (!status.complete) return false
  if (mission.repeatableDaily) return progress.missionState[missionId]?.completedDay !== progress.day
  return !progress.completedMissionIds.includes(missionId)
}

export function claimMissionReward(progress, missionId) {
  const mission = getMissionById(missionId)
  if (!mission) return { granted: false }
  if (!canClaimReward(progress, missionId)) return { granted: false, reason: 'not-eligible' }
  // mark complete
  if (mission.repeatableDaily) {
    const st = progress.missionState[missionId] || (progress.missionState[missionId]={})
    st.completedDay = progress.day
    st.objectives = {}
    st.complete = false
    progress.activeMissionIds = progress.activeMissionIds.filter((id) => id !== missionId)
    const before = progress.level
    progress.xp += mission.rewards?.xp || 0
    progress.credits += mission.rewards?.credits || 0
    for (const [k,v] of Object.entries(mission.rewards?.skills||{})) if (typeof progress.skills[k]==='number') progress.skills[k]+=v
    const { levelForXp, getRankForLevel } = requireCompat()
    progress.level = levelForXp(progress.xp)
    progress.rank = getRankForLevel(progress.level).title
    return { granted: true, leveledUp: progress.level > before, levelsGained: progress.level - before, repeatable: true }
  }
  const result = applyMissionRewards(progress, mission)
  if (result.granted) {
    progress.activeMissionIds = progress.activeMissionIds.filter((id) => id !== missionId)
    // advance chapter
    if (mission.chapter >= progress.chapter && mission.type === 'main') {
      const { chapterForProgress } = requireChapter()
      progress.chapter = Math.max(progress.chapter, chapterForProgress(progress))
    }
  }
  return result
}

function requireCompat(){ // avoid circular in ESM by lazy import pattern not needed; inline simple
  const thresholds=[0,100,250,450,700,1000,1400,1900,2500,3200];
  return { levelForXp:(xp)=>{let l=1;thresholds.forEach((t,i)=>{if(xp>=t)l=i+1});return l;}, getRankForLevel:(l)=>({title:['','New Intern','Junior Intern','IT Assistant','Security Trainee','Junior Analyst','Security Analyst','Incident Responder','Security Specialist','Senior Analyst','Cybersecurity Professional'][l]||'Cybersecurity Professional'}) }
}
function requireChapter(){ return { chapterForProgress:(p)=>{
  if (p.completedMissionIds.includes('m5_evaluation')) return 5;
  if (p.completedMissionIds.includes('m4_incident')) return 5;
  if (p.completedMissionIds.includes('m3_network')) return 4;
  if (p.completedMissionIds.includes('m2_passwords')) return 3;
  if (p.completedMissionIds.includes('m1_phishing')) return 2;
  return 1;
}} }

export function chapterForProgress(p){
  if (p.completedMissionIds.includes('m5_evaluation')) return 5;
  if (p.completedMissionIds.includes('m4_incident')) return 5;
  if (p.completedMissionIds.includes('m3_network')) return 4;
  if (p.completedMissionIds.includes('m2_passwords')) return 3;
  if (p.completedMissionIds.includes('m1_phishing')) return 2;
  return 1;
}

export function syncChapter(progress) {
  progress.chapter = Math.max(progress.chapter || 1, chapterForProgress(progress))
  return progress.chapter
}

export function missionStatus(progress, missionId) {
  const mission = getMissionById(missionId)
  if (!mission) return 'unknown'
  if (progress.completedMissionIds.includes(missionId)) return 'completed'
  if (progress.activeMissionIds.includes(missionId)) {
    const s = isMissionObjectivesComplete(progress, mission)
    return s.complete ? 'ready' : 'active'
  }
  if (isMissionAvailable(progress, mission)) return 'available'
  return 'locked'
}
