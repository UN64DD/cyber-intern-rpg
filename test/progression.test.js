import test from 'node:test'
import assert from 'node:assert/strict'
import { getRankForLevel, xpForLevel, applyMissionRewards } from '../src/systems/playerProgression.js'
import { createInitialProgress } from '../src/systems/saveManager.js'

test('xp and rank progression matches table', () => {
  assert.equal(xpForLevel(1), 0)
  assert.equal(xpForLevel(2), 100)
  assert.equal(xpForLevel(10), 3200)
  assert.equal(getRankForLevel(1).title, 'New Intern')
  assert.equal(getRankForLevel(5).title, 'Junior Analyst')
  assert.equal(getRankForLevel(10).title, 'Cybersecurity Professional')
})

test('applyMissionRewards grants xp/credits/skills once and levels up', () => {
  const p = createInitialProgress()
  const mission = { id: 'm1', rewards: { xp: 100, credits: 50, skills: { technicalKnowledge: 20 } } }
  const r1 = applyMissionRewards(p, mission)
  assert.equal(r1.granted, true)
  assert.equal(p.level, 2)
  assert.equal(p.xp, 100)
  assert.equal(p.credits, 50)
  assert.equal(p.skills.technicalKnowledge, 20)
  const r2 = applyMissionRewards(p, mission)
  assert.equal(r2.granted, false)
  assert.equal(p.xp, 100)
})
