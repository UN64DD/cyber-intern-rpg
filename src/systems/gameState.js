import { createInitialProgress, normalizeSave, loadSave, writeSave, clearSave } from './saveManager.js'
import { getMissionById, MISSIONS } from '../data/missions.js'
import { acceptMission, canClaimReward, claimMissionReward, getActiveMissions, getCurrentMission, isMissionObjectivesComplete, missionStatus, setMissionObjective, syncChapter } from './questManager.js'
import { getRankForLevel, levelForXp, xpToNext } from './playerProgression.js'

export class GameState {
  constructor() {
    this.progress = loadSave() || createInitialProgress()
    this.progress.day = this.progress.day || 1
    syncChapter(this.progress)
    // ensure first mission is offered
    if (this.progress.completedMissionIds.length === 0 && this.progress.activeMissionIds.length === 0) {
      // leave as available; Sarah will offer.
    }
  }

  save(position) {
    if (position) this.progress.player = { x: position.x, y: position.y }
    writeSave(this.progress)
  }
  reset() { clearSave(); this.progress = createInitialProgress(); this.progress.day = 1 }

  // mission helpers
  status(id){ return missionStatus(this.progress, id) }
  mission(id){ return getMissionById(id) }
  currentMission(){ return getCurrentMission(this.progress) }
  activeMissions(){ return getActiveMissions(this.progress) }
  availableMissions(){ return MISSIONS.filter(m=>missionStatus(this.progress,m.id)==='available') }
  accept(id){ const r=acceptMission(this.progress,id); if(r.ok) this.save(); return r }
  setObjective(mid, oid, v=true){ setMissionObjective(this.progress,mid,oid,v); this.save(); }
  objectives(mid){ const m=getMissionById(mid); return m?isMissionObjectivesComplete(this.progress,m):{complete:false} }
  canClaim(id){ return canClaimReward(this.progress,id) }
  claim(id){ const r=claimMissionReward(this.progress,id); if(r.granted) { syncChapter(this.progress); this.save(); } return r }

  // m1 email bridge
  m1(){ return this.progress.missionState['m1_phishing'] || (this.progress.missionState['m1_phishing']={answers:{}}) }
  recordEmailAnswer(emailId, correct){ const st=this.m1(); st.answers = st.answers||{}; if (typeof st.answers[emailId]==='boolean') return false; st.answers[emailId]=!!correct; this.save(); return true }
  emailAnswered(id){ return typeof (this.m1().answers||{})[id] === 'boolean' }
  emailCount(){ return Object.keys(this.m1().answers||{}).length }
  emailScore(){ return Object.values(this.m1().answers||{}).filter(Boolean).length }
  allEmailsDone(){ return this.emailCount()>=3 }
  markReported(){ this.m1().reported = true; this.save() }
  isReported(){ return !!this.m1().reported }

  // generic mini-challenge record
  setChallengeResult(mid, key, value){ const st=this.progress.missionState[mid]||(this.progress.missionState[mid]={}); st[key]=value; this.save() }
  getChallenge(mid){ return this.progress.missionState[mid]||{} }

  // ui model
  hud(){
    const next=xpToNext(this.progress.xp, this.progress.level)
    const cur=this.currentMission()
    return { level:this.progress.level, rank:this.progress.rank, xp:this.progress.xp, credits:this.progress.credits,
      xpCurrent:next.current, xpNeeded:next.needed, maxed:next.maxed,
      chapter:this.progress.chapter,
      objective: cur ? this.objectiveText(cur) : 'Explore the office. Talk to your team.',
      missionTitle: cur ? cur.title : 'No active mission'
    }
  }
  objectiveText(mission){
    const st=this.progress.missionState[mission.id]||{}
    if (mission.id==='m1_phishing'){
      const n=Object.keys(st.answers||{}).length
      if (!this.progress.activeMissionIds.includes(mission.id) && !this.progress.completedMissionIds.includes(mission.id)) return mission.description
      if (n < 3) return `Investigate emails at the IT terminal (${3-n} left).`
      if (!st.reported) return 'Report back to Sarah.'
      return 'Mission complete.'
    }
    const objs=mission.objectives||[]
    const next=objs.find(o=>!(st.objectives||{})[o.id])
    return next?next.text:'Report back to ' + mission.npc + '.'
  }

  skills(){ return { ...this.progress.skills } }
}
