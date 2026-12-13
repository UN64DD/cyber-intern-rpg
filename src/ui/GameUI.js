import { EMAIL_COUNT } from '../data/emails.js'

// All overlay UI lives in the DOM so text stays crisp and the layout can
// respond to any screen size without drawing bitmap fonts.
export class GameUI {
  constructor() {
    this.el = {
      menu: document.querySelector('#menu'),
      hud: document.querySelector('#hud'),
      questTitle: document.querySelector('#quest-title'),
      questDetail: document.querySelector('#quest-detail'),
      prompt: document.querySelector('#prompt'),
      promptText: document.querySelector('#prompt-text'),
      dialogue: document.querySelector('#dialogue'),
      dialogueName: document.querySelector('#dialogue-name'),
      dialogueText: document.querySelector('#dialogue-text'),
      pause: document.querySelector('#pause'),
      pauseProgress: document.querySelector('#pause-progress')
    }
    this.promptValue = ''
    this.handlers = {}

    document
      .querySelector('#btn-resume')
      .addEventListener('click', () => this.handlers.resume?.())
    document
      .querySelector('#btn-menu')
      .addEventListener('click', () => this.handlers.saveExit?.())
  }

  hideMenu() {
    this.el.menu.hidden = true
  }

  showHud() {
    this.el.hud.hidden = false
  }

  hideHud() {
    this.el.hud.hidden = true
  }

  setQuest(title, detail) {
    this.el.questTitle.textContent = title
    this.el.questDetail.textContent = detail
  }

  showPrompt(text) {
    if (text === this.promptValue) return
    this.promptValue = text
    this.el.promptText.textContent = text
    this.el.prompt.hidden = false
  }

  hidePrompt() {
    if (!this.promptValue) return
    this.promptValue = ''
    this.el.prompt.hidden = true
  }

  openDialogue(name, text) {
    this.el.dialogueName.textContent = name
    this.el.dialogueText.textContent = text
    this.el.dialogue.hidden = false
  }

  setDialogueText(text) {
    this.el.dialogueText.textContent = text
  }

  closeDialogue() {
    this.el.dialogue.hidden = true
  }

  showPause(progress) {
    this.el.pauseProgress.textContent = progress
    this.el.pause.hidden = false
  }

  hidePause() {
    this.el.pause.hidden = true
  }
}

export const gameUI = new GameUI()

export function questCopy(quest) {
  switch (quest.state) {
    case 'active':
      return {
        title: 'Email investigation',
        detail:
          'Investigate the suspicious emails reported by the employees. ' +
          `${quest.remainingCount} of ${EMAIL_COUNT} left at the terminal.`
      }
    case 'report':
      return {
        title: 'Email investigation',
        detail: 'All three emails reviewed. Report back to Sarah.'
      }
    case 'done':
      return {
        title: 'Assignment complete',
        detail: `Phishing test score ${quest.score} / ${EMAIL_COUNT}. Sarah has nothing else for you today.`
      }
    default:
      return {
        title: 'Orientation',
        detail: 'Find Sarah, your internship supervisor, at her desk on the right.'
      }
  }
}
