import { EMAILS, EMAIL_COUNT, VERDICT_LABEL } from '../data/emails.js'

const bodyHtml = (email) =>
  email.body
    .map((paragraph) =>
      paragraph === email.link
        ? `<p><span class="email-link">${paragraph}</span></p>`
        : `<p>${paragraph}</p>`
    )
    .join('')

const metaHtml = (email) => `
  <dl class="email-meta">
    <div><dt>From</dt><dd>${email.from}</dd></div>
    <div><dt>Subject</dt><dd>${email.subject}</dd></div>
    <div><dt>Received</dt><dd>${email.received}</dd></div>
  </dl>
`

const feedbackHtml = (email, correct) => `
  <div class="feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}">
    <p class="feedback-verdict">
      ${correct ? 'Correct' : 'Not quite'} - this email is
      ${VERDICT_LABEL[email.verdict]}.
    </p>
    <p class="feedback-text">${email.why}</p>
    <ul class="feedback-signals">
      ${email.clues.map((clue) => `<li>${clue}</li>`).join('')}
    </ul>
    <div class="feedback-actions">
      <button class="btn" type="button" data-next>
        ${EMAIL_COUNT > 1 ? 'Next email' : 'Finish'}
      </button>
    </div>
  </div>
`

const summaryHtml = (quest) => {
  const score = quest.score
  const verdict =
    score === EMAIL_COUNT
      ? 'Clean run. Nothing got past you.'
      : score === 0
        ? 'Everything got through. Sarah will want to review these with you.'
        : 'Good enough to keep the office safe, but one slipped past you.'

  return `
    <div class="summary">
      <h2>Inbox cleared</h2>
      <p class="summary-score">Score ${score} / ${EMAIL_COUNT}</p>
      <p class="summary-text">
        ${verdict} Report back to Sarah at her desk to close the assignment.
      </p>
      <div class="feedback-actions">
        <button class="btn btn-primary" type="button" data-close>
          Close terminal
        </button>
      </div>
    </div>
  `
}

export class ComputerUI {
  constructor({ quest, onChange, onClose }) {
    this.quest = quest
    this.onChange = onChange
    this.onClose = onClose
    this.root = document.querySelector('#computer')
    this.view = document.querySelector('#computer-view')
    this.counter = document.querySelector('#email-counter')
    this.score = document.querySelector('#email-score')
    this.isOpen = false
    this.current = null
    this.answeredThisSession = new Set(Object.keys(this.quest.answers || {}))

    this.view.addEventListener('click', (event) => this.handleClick(event))
  }

  open() {
    const next = EMAILS.find((email) => !this.quest.isAnswered(email.id))
    this.current = next ?? null
    this.isOpen = true
    this.root.hidden = false
    this.render()
  }

  close() {
    if (!this.isOpen) return
    this.isOpen = false
    this.root.hidden = true
    this.view.replaceChildren()
    this.onClose?.()
  }

  handleClick(event) {
    const target = event.target.closest('button')
    if (!target) return

    if (target.dataset.verdict) {
      const email = this.current
      if (!email || this.quest.isAnswered(email.id) || this.answeredThisSession.has(email.id)) return
      const correct = email.verdict === target.dataset.verdict
      this.answeredThisSession.add(email.id)
      this.quest.recordAnswer(email.id, correct)
      this.onChange?.()
      this.render()
      return
    }

    if (target.hasAttribute('data-next')) {
      this.current = EMAILS.find((email) => !this.quest.isAnswered(email.id)) ?? null
      this.render()
      return
    }

    if (target.hasAttribute('data-close')) {
      this.close()
    }
  }

  render() {
    this.counter.textContent = `${this.quest.answeredCount} / ${EMAIL_COUNT} reviewed`
    this.score.textContent = `Score ${this.quest.score} / ${EMAIL_COUNT}`

    if (!this.current) {
      this.view.innerHTML = summaryHtml(this.quest)
      return
    }

    const email = this.current
    const answered = this.quest.isAnswered(email.id)
    const index = EMAILS.indexOf(email) + 1

    this.view.innerHTML = `
      <p class="terminal-question">Email ${index} of ${EMAIL_COUNT} - phishing or legitimate?</p>
      ${metaHtml(email)}
      <div class="email-body">${bodyHtml(email)}</div>
      ${
        email.attachment
          ? `<p class="email-attachment">
               <span class="attachment-label">Attachment</span>
               <span class="attachment-file">${email.attachment}</span>
             </p>`
          : ''
      }
      ${
        answered
          ? feedbackHtml(email, this.quest.answers[email.id])
          : `<div class="email-actions">
               <button class="btn" type="button" data-verdict="legitimate">
                 Mark as legitimate
               </button>
               <button class="btn btn-primary" type="button" data-verdict="phishing">
                 Report as phishing
               </button>
             </div>`
      }
    `
  }
}
