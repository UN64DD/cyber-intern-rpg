import { EMAIL_COUNT } from '../data/emails.js'
import { MISSIONS, CHAPTERS } from '../data/missions.js'
import { RANKS, xpToNext, getRankForLevel } from '../systems/playerProgression.js'

export class GameUI {
  constructor() {
    this.el = {
      menu: document.querySelector('#menu'),
      hud: document.querySelector('#hud'),
      questTitle: document.querySelector('#quest-title'),
      questDetail: document.querySelector('#quest-detail'),
      prompt: document.querySelector('#prompt'),
      promptText: document.querySelector('#prompt-text'),
      promptKey: document.querySelector('#prompt-key'),
      dialogue: document.querySelector('#dialogue'),
      dialogueName: document.querySelector('#dialogue-name'),
      dialogueText: document.querySelector('#dialogue-text'),
      pause: document.querySelector('#pause'),
      hudRank: document.querySelector('#hud-rank'),
      hudLevel: document.querySelector('#hud-level'),
      hudXp: document.querySelector('#hud-xp'),
      hudCredits: document.querySelector('#hud-credits'),
      xpFill: document.querySelector('#xp-fill'),
      toast: document.querySelector('#mission-toast'),
      levelToast: document.querySelector('#levelup-toast'),
      menuOpen: document.querySelector('#btn-menu-open')
    }
    this.promptValue = ''
    this.handlers = {}

    document.querySelector('#btn-resume').addEventListener('click', () => this.handlers.resume?.())
    document.querySelector('#btn-menu').addEventListener('click', () => this.handlers.saveExit?.())
    document.querySelector('#btn-save').addEventListener('click', () => this.handlers.save?.())
    document.querySelector('#btn-reset').addEventListener('click', () => this.handlers.reset?.())
    this.el.menuOpen.addEventListener('click', () => this.handlers.menuOpen?.())

    document.querySelectorAll('.tab').forEach((btn) => {
      btn.addEventListener('click', () => this.showTab(btn.dataset.tab))
    })

    // allow tapping dialogue to advance on mobile
    this.el.dialogue.addEventListener('pointerdown', (e) => { e.preventDefault(); this.handlers.advanceDialogue?.() })
  }

  hideMenu() { this.el.menu.hidden = true }
  showHud() { this.el.hud.hidden = false }
  hideHud() { this.el.hud.hidden = true }

  setQuest(title, detail) {
    this.el.questTitle.textContent = title
    this.el.questDetail.textContent = detail
  }

  setHud(progress) {
    const next = xpToNext(progress.xp, progress.level)
    this.el.hudRank.textContent = progress.rank
    this.el.hudLevel.textContent = `Lv ${progress.level}`
    this.el.hudXp.textContent = `${progress.xp} XP`
    this.el.hudCredits.textContent = `${progress.credits} cr`
    const pct = next.maxed ? 100 : Math.max(0, Math.min(100, (next.current / next.needed) * 100))
    this.el.xpFill.style.width = pct + '%'
  }

  showPrompt(text, key='E') {
    if (text === this.promptValue) return
    this.promptValue = text
    this.el.promptText.textContent = text
    this.el.promptKey.textContent = key
    this.el.prompt.hidden = false
  }
  hidePrompt() { if (!this.promptValue) return; this.promptValue=''; this.el.prompt.hidden = true }

  openDialogue(name, text) { this.el.dialogueName.textContent = name; this.el.dialogueText.textContent = text; this.el.dialogue.hidden = false }
  setDialogueText(text) { this.el.dialogueText.textContent = text }
  closeDialogue() { this.el.dialogue.hidden = true }

  showPause() { this.el.pause.hidden = false }
  hidePause() { this.el.pause.hidden = true }

  showTab(name) {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === name))
    document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `tab-${name}` })
  }

  toast(msg, ms=2200) {
    this.el.toast.textContent = msg
    this.el.toast.hidden = false
    clearTimeout(this._toastT)
    this._toastT = setTimeout(()=>{ this.el.toast.hidden = true }, ms)
  }
  levelUpToast(msg) {
    this.el.levelToast.textContent = msg
    this.el.levelToast.hidden = false
    clearTimeout(this._lt)
    this._lt = setTimeout(()=>{ this.el.levelToast.hidden = true }, 2600)
  }

  renderMenu(progress) {
    const next = xpToNext(progress.xp, progress.level)
    const pct = next.maxed ? 100 : Math.max(0, Math.min(100, (next.current / next.needed) * 100))
    document.querySelector('#tab-profile').innerHTML = `
      <div class="panel-block">
        <p><strong>${progress.rank}</strong> (Level ${progress.level})</p>
        <p>XP: ${progress.xp} ${next.maxed ? '(MAX)' : `/ ${progress.xp + (next.needed-next.current) + 0}`}</p>
        <div class="xp-bar xp-bar-lg"><div class="xp-fill" style="width:${pct}%"></div></div>
        <p class="muted">${next.maxed ? 'Max rank reached.' : `${next.needed - next.current} XP to next level.`}</p>
        <p>Credits: ${progress.credits}</p>
        <p>Chapter: ${progress.chapter} / 5 - ${CHAPTERS[progress.chapter-1]?.name || ''}</p>
      </div>`
    // missions
    const rows = MISSIONS.map((m)=>{
      const done = progress.completedMissionIds.includes(m.id)
      const active = progress.activeMissionIds.includes(m.id)
      const status = done ? 'Completed' : active ? 'Active' : 'Locked/Available'
      return `<li class="mission-row ${done?'done':''} ${active?'active':''}">
        <div><strong>${m.title}</strong> <span class="tag">${m.type}</span></div>
        <div class="muted">${m.description}</div>
        <div class="muted">Reward: ${m.rewards.xp} XP, ${m.rewards.credits} cr ${status==='Completed'?'| ':''}${active?'| ':''}</div>
      </li>`
    }).join('')
    document.querySelector('#tab-missions').innerHTML = `<ul class="mission-list">${rows}</ul>`

    const skills = progress.skills || {}
    const skillNames = { technicalKnowledge:'Technical Knowledge', threatDetection:'Threat Detection', problemSolving:'Problem Solving', networkAnalysis:'Network Analysis' }
    document.querySelector('#tab-skills').innerHTML = `<div class="panel-block">${
      Object.entries(skillNames).map(([k,label])=>{
        const v = skills[k]||0
        const pct = Math.min(100, v)
        return `<div class="skill-row"><div class="skill-label"><span>${label}</span><span>${v}</span></div>
          <div class="xp-bar"><div class="xp-fill" style="width:${pct}%"></div></div></div>`
      }).join('')
    }</div>`

    const inv = progress.inventory || []
    document.querySelector('#tab-inventory').innerHTML = inv.length
      ? `<ul class="mission-list">${inv.map(i=>`<li class="mission-row"><strong>${i}</strong></li>`).join('')}</ul>`
      : `<p class="muted">No items yet. Complete missions to earn badges and equipment.</p>`

    document.querySelector('#tab-settings').innerHTML = `
      <div class="panel-block">
        <p class="muted">Settings are saved automatically.</p>
        <label class="setting-row"><span>Sound effects (when available)</span><input type="checkbox" id="set-sfx" ${progress.settings?.sfx!==false?'checked':''}></label>
        <p class="muted">Desktop: WASD/Arrows move, E/Space interact, Esc menu. Mobile: joystick + action button.</p>
      </div>`
    document.querySelector('#set-sfx')?.addEventListener('change', (e)=>{ this.handlers.setting?.('sfx', e.target.checked) })
  }
}

export const gameUI = new GameUI()

export function questCopy(quest) {
  // legacy compat for old code paths
  switch (quest.state) {
    case 'active':
      return { title: 'Email investigation', detail: `Investigate the suspicious emails reported by the employees. ${quest.remainingCount} of ${EMAIL_COUNT} left at the terminal.` }
    case 'report':
      return { title: 'Email investigation', detail: 'All three emails reviewed. Report back to Sarah.' }
    case 'done':
      return { title: 'Assignment complete', detail: `Phishing test score ${quest.score} / ${EMAIL_COUNT}.` }
    default:
      return { title: 'Orientation', detail: 'Find Sarah, your internship supervisor, at her desk on the right.' }
  }
}
