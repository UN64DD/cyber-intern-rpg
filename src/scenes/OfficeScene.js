import Phaser from 'phaser'
import { Player } from '../entities/Player.js'
import { NPC } from '../entities/NPC.js'
import { OfficeMap } from '../world/OfficeMap.js'
import { DialogueSystem } from '../systems/DialogueSystem.js'
import { InteractionSystem } from '../systems/InteractionSystem.js'
import { GameState } from '../systems/gameState.js'
import { gameUI } from '../ui/GameUI.js'
import { ComputerUI } from '../ui/ComputerUI.js'
import { ChallengeUI } from '../ui/ChallengeUI.js'
import { PASSWORDS, NETWORK_LOGS, INCIDENT_CHOICES, FINAL_EXAM } from '../data/challenges.js'
import { getMissionById } from '../data/missions.js'

const WORLD_WIDTH = 640
const WORLD_HEIGHT = 448
const NPC_RADIUS = 44
const TERMINAL = { x: 308, y: 296, radius: 38 }
const TERMINAL_DESK = { x: 308, bottom: 280 }
const DESK_ART_BOTTOM = 47

export class OfficeScene extends Phaser.Scene {
  constructor() { super('Office') }

  create() {
    this.gs = new GameState()
    this.ui = gameUI
    this.overlay = null

    this.physics.world.setBounds(16, 32, WORLD_WIDTH - 32, WORLD_HEIGHT - 64)
    this.map = new OfficeMap(this)
    const start = this.gs.progress.player || { x: 316, y: 384 }
    this.player = new Player(this, start.x, start.y)

    this.pcJulia = this.add.sprite(TERMINAL_DESK.x, TERMINAL_DESK.bottom - DESK_ART_BOTTOM, 'julia-pc', 'julia-pc-0')
      .setOrigin(0.5, 0).setDepth(TERMINAL_DESK.bottom).setVisible(false)

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12)

    this.dialogue = new DialogueSystem(this.ui)
    this.interactions = new InteractionSystem()
    this.createNpcs()
    this.createMarkers()

    this.physics.add.collider(this.player.sprite, [...this.map.solids, ...this.npcs.map((npc) => npc.solid)])

    const emailAdapter = {
      get answeredCount() { return scene.gs.emailCount() },
      get score() { return scene.gs.emailScore() },
      isAnswered(id) { return scene.gs.emailAnswered(id) },
      get answers() { return scene.gs.m1().answers || {} },
      recordAnswer(id, correct) { return scene.gs.recordEmailAnswer(id, correct) }
    }
    const scene = this
    this.computer = new ComputerUI({
      quest: emailAdapter,
      onChange: () => { this.afterEmailProgress(); this.persist(); this.refreshHud() },
      onClose: () => this.endTerminal()
    })
    // wire close button added in DOM
    document.querySelector('#btn-close-computer')?.addEventListener('click', () => { if (this.computer.isOpen) this.computer.close(); else this.endTerminal() })

    this.challenge = new ChallengeUI({ onClose: () => this.endChallenge() })
    document.querySelector('#btn-close-challenge')?.addEventListener('click', () => { if (this.challenge.isOpen) this.challenge.close() })

    this.keys = {
      interact: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      escape: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    }
    this.input.keyboard.addCapture(['W','A','S','D','E','SPACE','ESC','UP','DOWN','LEFT','RIGHT'])

    this.ui.hideMenu(); this.ui.showHud(); this.ui.closeDialogue(); this.ui.hidePrompt(); this.ui.hidePause()
    this.ui.handlers.resume = () => this.closePause()
    this.ui.handlers.saveExit = () => this.saveExit()
    this.ui.handlers.save = () => { this.persist(); this.ui.toast('Progress saved.') }
    this.ui.handlers.reset = () => this.resetProgress()
    this.ui.handlers.menuOpen = () => { if (!this.overlay) this.openPause() }
    this.ui.handlers.setting = (k,v) => { this.gs.progress.settings[k]=v; this.persist() }
    this.ui.handlers.advanceDialogue = () => { if (this.dialogue.active) this.dialogue.advance() }

    // show mobile controls on touch-capable devices
    if (window.mobileControls && ('ontouchstart' in window || navigator.maxTouchPoints > 0)) {
      window.mobileControls.show()
      window.mobileControls.actionBtn.textContent = 'Interact'
    }

    this.refreshHud()
    this.showIntroIfNeeded()
  }

  createNpcs() {
    this.npcs = [
      new NPC(this, { key: 'worker1', name: 'Sarah', x: 584, y: 168 }),
      new NPC(this, { key: 'worker2', name: 'Daniel', x: 536, y: 400 }),
      new NPC(this, { key: 'worker4', name: 'Emily', x: 200, y: 200 })
    ]
    const [sarah, daniel, emily] = this.npcs
    this.npcByName = { Sarah: sarah, Daniel: daniel, Emily: emily }

    this.interactions.add({ x: sarah.x, y: sarah.y, radius: NPC_RADIUS, prompt: 'Talk to Sarah', kind: 'sarah' })
    this.interactions.add({ x: daniel.x, y: daniel.y, radius: NPC_RADIUS, prompt: 'Talk to Daniel', kind: 'daniel' })
    this.interactions.add({ x: emily.x, y: emily.y, radius: NPC_RADIUS, prompt: 'Talk to Emily', kind: 'emily' })
    this.interactions.add({ x: TERMINAL.x, y: TERMINAL.y, radius: TERMINAL.radius, prompt: 'Use IT terminal', kind: 'terminal' })
    this.interactions.add({ x: 88, y: 136, radius: 34, prompt: 'Grab a coffee', kind: 'coffee' })
  }

  createMarkers() {
    this.markerTexts = {}
    for (const npc of this.npcs) {
      const label = this.add.text(npc.x, npc.y - 78, npc.name, { fontSize: '8px', fontFamily: 'monospace', color: '#f6f1e2', backgroundColor: '#171c27', padding: { x: 3, y: 1 } })
        .setOrigin(0.5).setDepth(500).setVisible(false)
      const mark = this.add.text(npc.x, npc.y - 92, '!', { fontSize: '12px', fontFamily: 'monospace', color: '#f4d35e', stroke: '#000', strokeThickness: 2 })
        .setOrigin(0.5).setDepth(501).setVisible(false)
      this.tweens.add({ targets: mark, y: mark.y - 4, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
      this.markerTexts[npc.name] = { label, mark }
    }
    this.termMark = this.add.text(TERMINAL.x, TERMINAL.y - 40, '!', { fontSize: '12px', fontFamily: 'monospace', color: '#f4d35e', stroke: '#000', strokeThickness: 2 })
      .setOrigin(0.5).setDepth(501).setVisible(false)
    this.tweens.add({ targets: this.termMark, y: this.termMark.y - 4, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' })

    this.arrow = this.add.text(0, 0, '?', { fontSize: '10px', fontFamily: 'monospace', color: '#6ee7a0', stroke:'#000', strokeThickness:2 })
      .setOrigin(0.5).setDepth(600).setVisible(false)
  }

  update() {
    const interact = Phaser.Input.Keyboard.JustDown(this.keys.interact) || (window.mobileControls?.consumeAction() ?? false)
    const advance = Phaser.Input.Keyboard.JustDown(this.keys.space)
    const escape = Phaser.Input.Keyboard.JustDown(this.keys.escape) || (window.mobileControls?.consumeMenu() ?? false)

    if (this.overlay === 'computer') { if (escape) { if (this.computer.isOpen) this.computer.close(); else this.endTerminal() } return }
    if (this.overlay === 'challenge') { if (escape) { if (this.challenge.isOpen) this.challenge.close(); else this.endChallenge() } return }
    if (this.dialogue.active) { if (interact || advance) this.dialogue.advance(); return }
    if (this.overlay === 'pause') { if (escape) this.closePause(); return }
    if (escape) { this.openPause(); return }

    const target = this.interactions.nearest(this.player.sprite.x, this.player.feetY)
    this.updateNameLabels(target)
    if (target) {
      this.ui.showPrompt(target.prompt, window.mobileControls?.enabled ? 'Tap' : 'E')
      if (interact) this.activate(target)
    } else {
      this.ui.hidePrompt()
    }
    this.player.update()
    this.updateArrow()
  }

  updateNameLabels(target) {
    for (const [name, obj] of Object.entries(this.markerTexts)) {
      const npc = this.npcByName[name]
      const near = target && Math.abs(target.x - npc.x) < 2 && Math.abs(target.y - npc.y) < 2
      obj.label.setVisible(!!near)
    }
  }

  updateArrow() {
    const mission = this.gs.currentMission()
    if (!mission) { this.arrow.setVisible(false); return }
    const pos = this.targetPositionForMission(mission)
    if (!pos) { this.arrow.setVisible(false); return }
    const px = this.player.sprite.x; const py = this.player.feetY
    const dx = pos.x - px; const dy = pos.y - py
    const dist = Math.hypot(dx,dy)
    if (dist < 50) { this.arrow.setVisible(false); return }
    const len = Math.min(44, dist)
    const nx = dx/dist; const ny = dy/dist
    this.arrow.setPosition(px + nx*len, py - 18 + ny*len)
    this.arrow.setRotation(Math.atan2(dy, dx) + Math.PI/2)
    this.arrow.setVisible(true)
  }

  targetPositionForMission(mission) {
    if (mission.id === 'm1_phishing') {
      const st = this.gs.m1(); const n = Object.keys(st.answers||{}).length
      if (n < 3) return { x: TERMINAL.x, y: TERMINAL.y }
      return { x: this.npcByName.Sarah.x, y: this.npcByName.Sarah.y }
    }
    const map = { sarah: this.npcByName.Sarah, daniel: this.npcByName.Daniel, emily: this.npcByName.Emily, terminal: {x:TERMINAL.x,y:TERMINAL.y}, coffee:{x:88,y:136} }
    const who = map[mission.location]
    return who ? { x: who.x, y: who.y } : null
  }

  refreshHud() {
    const hud = this.gs.hud()
    this.ui.setQuest(hud.missionTitle, hud.objective)
    this.ui.setHud(this.gs.progress)
    this.updateMissionMarkers()
  }

  updateMissionMarkers() {
    const active = new Set()
    const available = new Set()
    for (const m of this.gs.activeMissions()) active.add(m.npc === 'Sarah' ? 'Sarah' : m.npc === 'Daniel' ? 'Daniel' : m.npc === 'Emily' ? 'Emily' : m.npc)
    for (const m of this.gs.availableMissions()) available.add(m.npc)

    for (const [name, obj] of Object.entries(this.markerTexts)) {
      const hasActive = this.gs.activeMissions().some(m => m.npc === name || (m.id==='m1_phishing' && name==='Sarah' && Object.keys(this.gs.m1().answers||{}).length>=3 && !this.gs.m1().reported))
      const hasAvail = this.gs.availableMissions().some(m => m.npc === name)
      obj.mark.setVisible(hasActive || hasAvail)
      obj.mark.setColor(hasActive ? '#6ee7a0' : '#f4d35e')
      obj.mark.setText(hasActive ? '!' : '?')
    }
    // terminal marker
    const m1 = this.gs.progress.activeMissionIds.includes('m1_phishing')
    const m1st = this.gs.m1()
    const needTerminal = m1 && Object.keys(m1st.answers||{}).length < 3
    this.termMark.setVisible(!!needTerminal)
  }

  activate(target) {
    this.player.stop(); this.ui.hidePrompt()
    if (target.kind === 'sarah') this.talkToSarah()
    else if (target.kind === 'daniel') this.talkToDaniel()
    else if (target.kind === 'emily') this.talkToEmily()
    else if (target.kind === 'terminal') this.useTerminal()
    else if (target.kind === 'coffee') this.handleCoffee()
  }

  // ---- mission helpers ----
  offerOrAdvanceMission(npcName) {
    // priority: ready-to-claim active mission for this NPC, then active mission, then available mission
    const active = this.gs.activeMissions().find(m => m.npc === npcName)
    if (active) return this.handleActiveMission(active)
    const avail = this.gs.availableMissions().find(m => m.npc === npcName)
    if (avail) return this.offerMission(avail)
    return null
  }

  offerMission(mission) {
    const req = []
    if (mission.requires?.level > 1) req.push(`Level ${mission.requires.level}`)
    for (const [s,v] of Object.entries(mission.requires?.skills||{})) req.push(`${s} ${v}`)
    const reqText = req.length ? ` Requires: ${req.join(', ')}.` : ''
    this.dialogue.start(mission.npc, [
      `${mission.title}: ${mission.description}`,
      `Reward: ${mission.rewards.xp} XP, ${mission.rewards.credits} credits.${reqText}`,
      'Accept this assignment? (Press E/Space to accept.)'
    ], () => {
      const r = this.gs.accept(mission.id)
      if (r.ok) { this.ui.toast(`Mission accepted: ${mission.title}`); this.persist(); this.refreshHud(); this.onMissionAccepted(mission) }
      else this.ui.toast('Mission not available yet.')
    })
    return true
  }

  onMissionAccepted(mission) {
    // for m1, Sarah dialogue already gave instructions; for others give quick pointer
    if (mission.id === 'm1_phishing') {
      this.dialogue.start('Sarah', ['Use the IT terminal in the middle of the office. Check sender domains, urgency, links, and attachments. Report back when done.'])
    }
  }

  handleActiveMission(mission) {
    if (mission.id === 'm1_phishing') return this.handleM1Sarah()
    const status = this.gs.objectives(mission.id)
    if (status.complete) {
      return this.completeMissionDialogue(mission)
    }
    // not complete - launch challenge if at right NPC and not started objective
    if (mission.id === 'm2_passwords') return this.startPasswordAudit()
    if (mission.id === 'm3_network') return this.startNetworkInvestigation()
    if (mission.id === 'm4_incident') return this.startIncidentResponse()
    if (mission.id === 'm5_evaluation') return this.startFinalExam()
    if (mission.id === 's_side_policy') return this.startPolicySide()
    return false
  }

  completeMissionDialogue(mission) {
    this.dialogue.start(mission.npc, [`You completed "${mission.title}". Claiming your reward...`], () => {
      const r = this.gs.claim(mission.id)
      if (r.granted) {
        this.showReward(mission, r)
        this.persist(); this.refreshHud()
      } else {
        this.ui.toast('Reward already claimed.')
      }
    })
    return true
  }

  showReward(mission, result) {
    this.ui.toast(`+${mission.rewards.xp} XP +${mission.rewards.credits} credits`)
    if (result.leveledUp) this.ui.levelUpToast(`Level up! Lv ${this.gs.progress.level} - ${this.gs.progress.rank}`)
  }

  // ---- Sarah / M1 ----
  talkToSarah() {
    // active m1 special flow
    if (this.gs.progress.activeMissionIds.includes('m1_phishing') || this.gs.availableMissions().some(m=>m.id==='m1_phishing')) {
      const statusId = this.gs.status('m1_phishing')
      if (statusId === 'available') {
        this.dialogue.start('Sarah', [
          'There you are. I\'m Sarah, internship supervisor. Your first assignment just landed.',
          'Three emails were reported by employees this week. One is legitimate, two are phishing.',
          'Take them through the investigation terminal in the middle of the office. Sort each one and read the explanation.',
          'Rule one: real Northgate mail ends in @northgate-sec.example. Report back when all three are sorted.'
        ], () => { this.gs.accept('m1_phishing'); this.ui.toast('Mission accepted: Suspicious Email'); this.persist(); this.refreshHud() })
        return
      }
      if (statusId === 'active') return this.handleM1Sarah()
    }
    // other missions for Sarah
    const handled = this.offerOrAdvanceMission('Sarah')
    if (handled) return
    // fallback chatter
    if (this.gs.progress.completedMissionIds.includes('m5_evaluation')) {
      this.dialogue.start('Sarah', ['Internship complete. Keep those habits: verify sender, slow down, follow incident process.'])
    } else {
      this.dialogue.start('Sarah', ['Check your mission tracker. I\'ll have more work as you level up.'])
    }
  }

  handleM1Sarah() {
    const st = this.gs.m1(); const n = Object.keys(st.answers||{}).length
    if (n < 3) {
      this.dialogue.start('Sarah', [`${3-n} email${3-n===1?'':'s'} still waiting on the terminal.`, 'Check the sender domain first. Then ask: is it urgent, does it want data or a click, and did I expect this?'])
      return true
    }
    if (!st.reported) {
      const score = this.gs.emailScore()
      const bonus = score===3 ? 'Clean sweep.' : score===0 ? 'All three got through - review the clues next time.' : 'Good enough, but one slipped past you.'
      this.dialogue.start('Sarah', [
        'All three, already? Let me see.',
        `Score ${score} / 3. ${bonus}`,
        'That closes your first assignment.'
      ], () => {
        this.gs.markReported(); this.gs.setObjective('m1_phishing','review',true); this.gs.setObjective('m1_phishing','report',true)
        // complete mission
        this.gs.progress.missionState['m1_phishing'].objectives = { review:true, report:true }
        const r = this.gs.claim('m1_phishing')
        if (r.granted) { this.showReward(getMissionById('m1_phishing'), r) }
        this.persist(); this.refreshHud()
      })
      return true
    }
    return false
  }

  afterEmailProgress() {
    const n = this.gs.emailCount()
    if (n >= 3) {
      this.gs.setObjective('m1_phishing','review',true)
      this.ui.toast('All emails reviewed. Report to Sarah.')
      this.refreshHud()
    }
  }

  // ---- Daniel ----
  talkToDaniel() {
    const handled = this.offerOrAdvanceMission('Daniel')
    if (handled) return
    this.dialogue.start('Daniel', ['Daniel, IT. Two rules: nobody here sends ZIP invoices, and nobody needs your password by email.', 'If a mail asks you to install something, find me before you click it.'])
  }

  startPasswordAudit() {
    if (this.gs.getChallenge('m2_passwords').done) { this.completeMissionDialogue(getMissionById('m2_passwords')); return true }
    this.dialogue.start('Daniel', ['Let\'s audit four passwords. Tell me which are strong enough.', 'Long passphrases beat short clever substitutions.'], () => {
      this.overlay = 'challenge'; this.player.stop(); this.ui.hidePrompt()
      const questions = PASSWORDS.map(p => ({
        id: p.id,
        prompt: `Is this password strong?  "${p.value}"`,
        options: [
          { id:'strong', text:'Strong', correct: p.strong===true, why: p.why },
          { id:'weak', text:'Weak', correct: p.strong===false, why: p.why }
        ]
      }))
      this.challenge.open({
        title: 'Password Audit',
        questions,
        passScore: 3,
        successText: 'Good audit. Long, unique passphrases win.',
        failText: 'Review the explanations and try again.',
        onComplete: (state) => {
          if (state.score >= 3) {
            this.gs.setChallengeResult('m2_passwords','done',true)
            this.gs.setObjective('m2_passwords','audit',true)
            this.gs.setObjective('m2_passwords','report',true)
            this.persist(); this.refreshHud()
          }
        }
      })
    })
    return true
  }

  // ---- Emily ----
  talkToEmily() {
    const handled = this.offerOrAdvanceMission('Emily')
    if (handled) return
    this.dialogue.start('Emily', ['Emily, HR. Welcome aboard.', 'Timesheets go through the intranet, never through a link in an email.', 'If a message feels rushed, it usually is.'])
  }

  startNetworkInvestigation() {
    if (this.gs.getChallenge('m3_network').done) { this.completeMissionDialogue(getMissionById('m3_network')); return true }
    this.dialogue.start('Emily', ['We captured a few simplified network log lines.', 'Mark which ones look suspicious.'], () => {
      this.overlay = 'challenge'; this.player.stop(); this.ui.hidePrompt()
      const questions = NETWORK_LOGS.map(n => ({
        id:n.id,
        prompt:'Is this log suspicious?',
        body:n.text,
        options:[
          { id:'sus', text:'Suspicious', correct: n.suspicious===true, why:n.why },
          { id:'ok', text:'Normal', correct: n.suspicious===false, why:n.why }
        ]
      }))
      this.challenge.open({ title:'Network Investigation', questions, passScore:3, successText:'You spotted the bad traffic.', failText:'Check the explanations and retry.', onComplete:(state)=>{
        if (state.score>=3) { this.gs.setChallengeResult('m3_network','done',true); this.gs.setObjective('m3_network','analyze',true); this.gs.setObjective('m3_network','report',true); this.persist(); this.refreshHud() }
      }})
    })
    return true
  }

  startIncidentResponse() {
    if (this.gs.getChallenge('m4_incident').done) { this.completeMissionDialogue(getMissionById('m4_incident')); return true }
    this.dialogue.start('Sarah', ['Simulated incident: ransomware reported on a workstation.', 'Choose the best response at each step.'], () => {
      this.overlay='challenge'; this.player.stop(); this.ui.hidePrompt()
      this.challenge.open({ title:'Incident Response', questions: INCIDENT_CHOICES, passScore:2, successText:'Solid incident response.', failText:'Review IR basics and retry.', onComplete:(state)=>{
        if (state.score>=2) { this.gs.setChallengeResult('m4_incident','done',true); this.gs.setObjective('m4_incident','respond',true); this.gs.setObjective('m4_incident','report',true); this.persist(); this.refreshHud() }
      }})
    })
    return true
  }

  startFinalExam() {
    if (this.gs.getChallenge('m5_evaluation').done) { this.completeMissionDialogue(getMissionById('m5_evaluation')); return true }
    this.dialogue.start('Sarah', ['Final evaluation. This mixes everything you learned.', 'Take a breath and answer carefully.'], () => {
      this.overlay='challenge'; this.player.stop(); this.ui.hidePrompt()
      this.challenge.open({ title:'Internship Evaluation', questions: FINAL_EXAM, passScore:2, successText:'You passed the internship evaluation.', failText:'Not quite. Review and try again.', onComplete:(state)=>{
        if (state.score>=2) { this.gs.setChallengeResult('m5_evaluation','done',true); this.gs.setObjective('m5_evaluation','exam',true); this.gs.setObjective('m5_evaluation','report',true); this.persist(); this.refreshHud() }
      }})
    })
    return true
  }

  startPolicySide() {
    if (this.gs.getChallenge('s_side_policy').done) { this.completeMissionDialogue(getMissionById('s_side_policy')); return true }
    this.dialogue.start('Emily', ['Quick policy check: a vendor asks for employee payroll by email. What do you do?'], () => {
      this.overlay='challenge'; this.player.stop(); this.ui.hidePrompt()
      this.challenge.open({ title:'Policy Check', questions:[{ id:'p1', prompt:'Vendor asks for payroll data by email. Best action?', options:[
        {id:'a', text:'Verify through official channel before sharing anything', correct:true, why:'Always verify sensitive requests out-of-band.'},
        {id:'b', text:'Send it, they sound official', correct:false, why:'Never send sensitive data based on an email alone.'}
      ]}], passScore:1, successText:'Correct. Verify before sharing sensitive data.', failText:'Try again.', onComplete:(state)=>{
        if (state.score>=1) { this.gs.setChallengeResult('s_side_policy','done',true); this.gs.setObjective('s_side_policy','check',true); this.persist(); this.refreshHud() }
      }})
    })
    return true
  }

  handleCoffee() {
    this.player.drink()
    const m = getMissionById('s_daily_coffee')
    const status = this.gs.status('s_daily_coffee')
    if (status === 'available') {
      this.dialogue.start('Coffee Corner', ['Security tip: lock your screen when you step away.', 'Take this as a quick daily security hygiene check?'], () => {
        this.gs.accept('s_daily_coffee'); this.gs.setObjective('s_daily_coffee','check',true); this.gs.progress.missionState['s_daily_coffee'].complete = true
        const r = this.gs.claim('s_daily_coffee')
        if (r.granted || r.repeatable) { this.ui.toast(`+${m.rewards.xp} XP Security hygiene done.`) }
        this.persist(); this.refreshHud()
      })
      return
    }
    if (status === 'active') {
      this.gs.setObjective('s_daily_coffee','check',true); this.gs.progress.missionState['s_daily_coffee'].complete = true
      const r = this.gs.claim('s_daily_coffee')
      this.ui.toast(r.granted || r.repeatable ? `+${m.rewards.xp} XP Security hygiene done.` : 'Already done today.')
      this.persist(); this.refreshHud(); return
    }
    this.dialogue.start('Coffee Corner', ['Quick break. Security tip: never reuse passwords across systems.'])
  }

  useTerminal() {
    const m1Status = this.gs.status('m1_phishing')
    const canUse = m1Status === 'active' || (m1Status === 'available' && false)
    if (m1Status === 'available') {
      this.dialogue.start('Terminal', ['Talk to Sarah first to receive your assignment.']); return
    }
    if (!this.gs.progress.activeMissionIds.includes('m1_phishing') && !this.gs.progress.completedMissionIds.includes('m1_phishing') && m1Status !== 'active') {
      // allow reviewing? no.
      if (m1Status === 'locked') { this.dialogue.start('Terminal', ['The terminal is idle.']); return }
    }
    if (m1Status === 'completed') { this.dialogue.start('Terminal', ['Email investigation complete. No new inbox items.']); return }
    this.overlay = 'computer'
    this.player.sprite.setVisible(false)
    this.pcJulia.setVisible(true)
    this.pcJulia.anims.play('julia-pc')
    this.time.delayedCall(600, () => { if (this.overlay === 'computer') this.computer.open() })
  }

  endTerminal() { this.overlay=null; this.pcJulia.setVisible(false); this.player.sprite.setVisible(true); this.player.stop(); this.persist(); this.refreshHud() }
  endChallenge() { this.overlay=null; this.player.stop(); this.persist(); this.refreshHud(); if (this.challenge.state?.done && this.challenge.state.score >= (this.challenge.state.passScore??1)) this.ui.toast('Challenge complete. Report back if needed.') }

  openPause() { this.player.stop(); this.ui.hidePrompt(); this.overlay='pause'; this.ui.renderMenu(this.gs.progress); this.ui.showTab('profile'); this.ui.showPause() }
  closePause() { this.overlay=null; this.ui.hidePause() }

  saveExit() {
    this.persist(); this.closePause(); this.ui.hidePrompt(); this.ui.closeDialogue(); this.ui.hideHud(); window.mobileControls?.hide()
    window.dispatchEvent(new CustomEvent('cyberintern:menu'))
    this.scene.stop()
  }

  resetProgress() {
    if (!confirm('Reset all progress? This cannot be undone.')) return
    this.gs.reset(); this.persist(); this.saveExit()
  }

  persist() { this.gs.save({ x: this.player.sprite.x, y: this.player.sprite.y }) }

  showIntroIfNeeded() {
    if (this.gs.progress.completedMissionIds.length===0 && this.gs.progress.activeMissionIds.length===0) {
      this.ui.toast('New objective: talk to Sarah.')
    }
  }
}
