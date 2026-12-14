import { createInitialProgress } from '../src/systems/saveManager.js'
import { acceptMission, claimMissionReward, isMissionObjectivesComplete, missionStatus, setMissionObjective } from '../src/systems/questManager.js'

function makeProgress() {
  const p = createInitialProgress()
  p.day = 1
  return p
}

export { makeProgress }
