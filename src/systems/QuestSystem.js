import { EMAILS } from '../data/emails.js'

export const QUEST_STATES = ['inactive', 'active', 'report', 'done']

// Pure progression state: no DOM, no Phaser, so it can be unit tested.
export class QuestSystem {
  constructor(save) {
    this.state = QUEST_STATES.includes(save?.questState)
      ? save.questState
      : 'inactive'
    this.answers = {}

    const raw = save?.answered
    if (raw && typeof raw === 'object') {
      for (const email of EMAILS) {
        if (typeof raw[email.id] === 'boolean') {
          this.answers[email.id] = raw[email.id]
        }
      }
    }

    const answered = Object.keys(this.answers).length
    if (answered > 0 && this.state === 'inactive') this.state = 'active'
    if (answered === EMAILS.length && this.state === 'active') {
      this.state = 'report'
    }
  }

  get answeredCount() {
    return Object.keys(this.answers).length
  }

  get remainingCount() {
    return EMAILS.length - this.answeredCount
  }

  get score() {
    return Object.values(this.answers).filter(Boolean).length
  }

  get investigationUnlocked() {
    return this.state !== 'inactive'
  }

  isAnswered(id) {
    return typeof this.answers[id] === 'boolean'
  }

  begin() {
    if (this.state === 'inactive') this.state = 'active'
  }

  // Records one classification. Repeat submissions are ignored so a player
  // cannot re-answer an email to farm score.
  recordAnswer(id, correct) {
    if (!EMAILS.some((email) => email.id === id)) return false
    if (this.isAnswered(id)) return false
    this.answers[id] = Boolean(correct)
    if (this.answeredCount === EMAILS.length && this.state === 'active') {
      this.state = 'report'
    }
    return true
  }

  complete() {
    if (this.state === 'report') this.state = 'done'
  }

  toSave() {
    return {
      questState: this.state,
      score: this.score,
      answered: { ...this.answers }
    }
  }
}
