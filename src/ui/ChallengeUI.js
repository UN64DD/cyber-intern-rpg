export class ChallengeUI {
  constructor({ onClose }) {
    this.root = document.querySelector('#challenge')
    this.title = document.querySelector('#challenge-title')
    this.progress = document.querySelector('#challenge-progress')
    this.view = document.querySelector('#challenge-view')
    this.closeBtn = document.querySelector('#btn-close-challenge')
    this.onClose = onClose
    this.isOpen = false
    this.state = null
    this.view.addEventListener('click', (e) => this.onClick(e))
    this.closeBtn.addEventListener('click', () => this.close())
  }

  open(config) {
    this.state = { ...config, index: 0, answers: {}, score: 0, done: false }
    this.isOpen = true
    this.root.hidden = false
    this.render()
  }
  close() {
    if (!this.isOpen) return
    this.isOpen = false
    this.root.hidden = true
    this.view.replaceChildren()
    const cb = this.onClose; this.onClose = cb; // keep
    cb?.(this.state)
  }

  onClick(e) {
    const btn = e.target.closest('button')
    if (!btn) return
    if (btn.dataset.choice) this.choose(btn.dataset.choice)
    else if (btn.dataset.next) { this.state.index += 1; this.render() }
    else if (btn.dataset.finish) { this.finish() }
    else if (btn.dataset.close) this.close()
  }

  choose(choiceId) {
    const q = this.state.questions[this.state.index]
    if (this.state.answers[q.id]) return
    const opt = (q.options || []).find(o=>o.id===choiceId)
    const correct = !!opt?.correct
    this.state.answers[q.id] = { choiceId, correct }
    if (correct) this.state.score += 1
    this.render()
  }

  finish() {
    this.state.done = true
    this.state.onComplete?.(this.state)
    this.render()
  }

  render() {
    const s = this.state
    this.title.textContent = s.title
    const qs = s.questions
    const q = qs[this.state.index]
    this.progress.textContent = `${Math.min(this.state.index+1, qs.length)} / ${qs.length}`

    if (!q) {
      const pass = s.score >= (s.passScore ?? Math.ceil(qs.length*0.7))
      this.view.innerHTML = `
        <div class="summary">
          <h2>${pass ? 'Mission complete' : 'Try again'}</h2>
          <p class="summary-score">Score ${s.score} / ${qs.length}</p>
          <p class="summary-text">${pass ? (s.successText||'Good work.') : (s.failText||'Review the clues and try again.')}</p>
          <div class="feedback-actions">
            ${pass ? '<button class="btn btn-primary" type="button" data-close>Continue</button>' : '<button class="btn btn-primary" type="button" data-close>Close</button>'}
          </div>
        </div>`
      return
    }

    const ans = s.answers[q.id]
    this.view.innerHTML = `
      <p class="terminal-question">${q.prompt}</p>
      ${q.body ? `<div class="email-body"><p>${q.body}</p></div>` : ''}
      <div class="challenge-options">
        ${(q.options||[]).map(o=>{
          const picked = ans?.choiceId===o.id
          const cls = !ans ? '' : (o.correct ? 'opt-correct' : (picked ? 'opt-wrong':''))
          return `<button class="btn challenge-option ${cls}" type="button" data-choice="${o.id}" ${ans?'disabled':''}>${o.text}</button>`
        }).join('')}
      </div>
      ${ans ? `<div class="feedback ${ans.correct?'feedback-correct':'feedback-wrong'}">
          <p class="feedback-verdict">${ans.correct?'Correct':'Not quite'}</p>
          <p class="feedback-text">${(q.options.find(o=>o.id===ans.choiceId)||{}).why || q.why || ''}</p>
          <div class="feedback-actions">
            ${this.state.index < qs.length-1 ? '<button class="btn" type="button" data-next>Next</button>' : '<button class="btn btn-primary" type="button" data-finish>Finish</button>'}
          </div>
        </div>` : ''}
    `
  }
}
