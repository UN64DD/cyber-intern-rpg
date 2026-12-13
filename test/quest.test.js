import test from 'node:test'
import assert from 'node:assert/strict'
import { EMAILS, EMAIL_COUNT } from '../src/data/emails.js'
import { QuestSystem } from '../src/systems/QuestSystem.js'
import { SaveSystem } from '../src/systems/SaveSystem.js'

test('email data stays fictional and solvable', () => {
  assert.equal(EMAIL_COUNT, 3)
  assert.equal(EMAILS.filter((email) => email.verdict === 'phishing').length, 2)
  assert.equal(EMAILS.filter((email) => email.verdict === 'legitimate').length, 1)

  for (const email of EMAILS) {
    assert.ok(email.why.length > 20, `${email.id} needs an explanation`)
    assert.ok(email.clues.length >= 3, `${email.id} needs teaching clues`)

    const links = [email.link, ...email.body].filter(
      (line) => typeof line === 'string' && line.startsWith('http')
    )
    for (const link of links) {
      const host = new URL(link).hostname
      assert.ok(host.endsWith('.example'), `${link} must use a reserved domain`)
    }
  }
})

test('quest moves through its states', () => {
  const quest = new QuestSystem(null)
  assert.equal(quest.state, 'inactive')
  assert.equal(quest.investigationUnlocked, false)
  assert.equal(quest.score, 0)

  quest.begin()
  assert.equal(quest.state, 'active')
  assert.equal(quest.remainingCount, 3)

  assert.equal(quest.recordAnswer('it-password', true), true)
  assert.equal(quest.recordAnswer('hr-timesheets', true), true)
  assert.equal(quest.score, 2)
  assert.equal(quest.state, 'active')

  assert.equal(quest.recordAnswer('vendor-invoice', false), true)
  assert.equal(quest.state, 'report')
  assert.equal(quest.score, 2)

  quest.complete()
  assert.equal(quest.state, 'done')
})

test('answers are recorded once and unknown emails are ignored', () => {
  const quest = new QuestSystem(null)
  quest.begin()

  assert.equal(quest.recordAnswer('nope', true), false)
  assert.equal(quest.recordAnswer('hr-timesheets', true), true)
  assert.equal(quest.recordAnswer('hr-timesheets', false), false)
  assert.equal(quest.score, 1)
  assert.equal(quest.answeredCount, 1)
})

test('a corrupted save is normalised instead of trusted', () => {
  const quest = new QuestSystem({
    questState: 'active',
    answered: { 'hr-timesheets': true, ghost: true, 'it-password': 'yes' }
  })

  assert.equal(quest.answeredCount, 1)
  assert.equal(quest.score, 1)
  assert.equal(quest.remainingCount, 2)
  assert.equal(quest.isAnswered('ghost'), false)
})

test('a save missing the report step is pulled forward', () => {
  const answered = Object.fromEntries(EMAILS.map((email) => [email.id, true]))
  const quest = new QuestSystem({ questState: 'active', answered })

  assert.equal(quest.state, 'report')
  assert.equal(quest.score, 3)
})

test('save round trip keeps progress and survives broken storage', () => {
  const store = new Map()
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key)
  }

  assert.equal(SaveSystem.load(), null)

  SaveSystem.save({ questState: 'active', score: 1, answered: { 'hr-timesheets': true } })
  const loaded = SaveSystem.load()
  assert.equal(loaded.questState, 'active')
  assert.equal(loaded.answered['hr-timesheets'], true)

  store.set('cyber-intern-save.v1', '{not json')
  assert.equal(SaveSystem.load(), null)

  SaveSystem.clear()
  assert.equal(SaveSystem.load(), null)
})
