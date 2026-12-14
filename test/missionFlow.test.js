import test from 'node:test'
import assert from 'node:assert/strict'
import { createInitialProgress } from '../src/systems/saveManager.js'
import { acceptMission, canClaimReward, claimMissionReward, isMissionObjectivesComplete, missionStatus, setMissionObjective } from '../src/systems/questManager.js'

function p0(){ const p=createInitialProgress(); p.day=1; return p }

test('mission availability and claim-once', () => {
  const p = p0()
  assert.equal(missionStatus(p,'m1_phishing'), 'available')
  assert.equal(missionStatus(p,'m2_passwords'), 'locked')
  assert.equal(acceptMission(p,'m1_phishing').ok, true)
  assert.equal(acceptMission(p,'m1_phishing').already, true)
  // simulate m1 completion
  p.missionState.m1_phishing.answers = { a:true,b:true,c:true }
  p.missionState.m1_phishing.reported = true
  assert.equal(canClaimReward(p,'m1_phishing'), true)
  const r = claimMissionReward(p,'m1_phishing')
  assert.equal(r.granted, true)
  assert.equal(p.completedMissionIds.includes('m1_phishing'), true)
  assert.equal(canClaimReward(p,'m1_phishing'), false)
  const r2 = claimMissionReward(p,'m1_phishing')
  assert.equal(r2.granted, false)
  assert.equal(missionStatus(p,'m2_passwords'), 'available')
})
