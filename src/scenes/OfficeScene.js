import Phaser from 'phaser'
import { Player } from '../entities/Player.js'
import { NPC } from '../entities/NPC.js'
import { OfficeMap } from '../world/OfficeMap.js'
import { DialogueSystem } from '../systems/DialogueSystem.js'
import { InteractionSystem } from '../systems/InteractionSystem.js'
import { QuestSystem } from '../systems/QuestSystem.js'
import { SaveSystem } from '../systems/SaveSystem.js'
import { gameUI, questCopy } from '../ui/GameUI.js'
import { ComputerUI } from '../ui/ComputerUI.js'

const WORLD_WIDTH = 640
const WORLD_HEIGHT = 448
const NPC_RADIUS = 44
const TERMINAL = { x: 308, y: 296, radius: 38 }

export class OfficeScene extends Phaser.Scene {
  constructor() {
    super('Office')
  }

  create() {
    this.quest = new QuestSystem(SaveSystem.load())
    this.ui = gameUI
    this.overlay = null

    this.physics.world.setBounds(16, 32, WORLD_WIDTH - 32, WORLD_HEIGHT - 64)
    this.map = new OfficeMap(this)
    this.player = new Player(this, 316, 384)

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12)

    this.dialogue = new DialogueSystem(this.ui)
    this.interactions = new InteractionSystem()
    this.createNpcs()

    this.physics.add.collider(this.player.sprite, [
      ...this.map.solids,
      ...this.npcs.map((npc) => npc.solid)
    ])

    this.computer = new ComputerUI({
      quest: this.quest,
      onChange: () => {
        this.persist()
        this.refreshHud()
      },
      onClose: () => {
        this.overlay = null
        this.refreshHud()
      }
    })

    this.keys = {
      interact: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      escape: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
    }
    this.input.keyboard.addCapture([
      'W',
      'A',
      'S',
      'D',
      'E',
      'SPACE',
      'ESC',
      'UP',
      'DOWN',
      'LEFT',
      'RIGHT'
    ])

    this.ui.hideMenu()
    this.ui.showHud()
    this.ui.closeDialogue()
    this.ui.hidePrompt()
    this.ui.hidePause()
    this.ui.handlers.resume = () => this.closePause()
    this.ui.handlers.saveExit = () => this.saveExit()
    this.refreshHud()
  }

  createNpcs() {
    this.npcs = [
      new NPC(this, {
        key: 'npc-sarah',
        name: 'Sarah',
        x: 584,
        y: 112,
        colors: { hair: 0xc9a35a, skin: 0xd8a878, shirt: 0x2f5480, accent: 0xd9a441 }
      }),
      new NPC(this, {
        key: 'npc-daniel',
        name: 'Daniel',
        x: 536,
        y: 400,
        colors: { hair: 0x2b2b33, skin: 0xb97f5a, shirt: 0x3f6b5a, accent: 0x69b87a }
      }),
      new NPC(this, {
        key: 'npc-emily',
        name: 'Emily',
        x: 96,
        y: 72,
        colors: { hair: 0x8a4a2c, skin: 0xe0b48c, shirt: 0x7a3f5c, accent: 0xe8c07a }
      })
    ]

    const sarah = this.npcs[0]
    const daniel = this.npcs[1]
    const emily = this.npcs[2]

    this.interactions.add({
      x: sarah.x,
      y: sarah.y,
      radius: NPC_RADIUS,
      prompt: 'Talk to Sarah',
      kind: 'sarah'
    })
    this.interactions.add({
      x: daniel.x,
      y: daniel.y,
      radius: NPC_RADIUS,
      prompt: 'Talk to Daniel',
      kind: 'daniel'
    })
    this.interactions.add({
      x: emily.x,
      y: emily.y,
      radius: NPC_RADIUS,
      prompt: 'Talk to Emily',
      kind: 'emily'
    })
    this.interactions.add({
      x: TERMINAL.x,
      y: TERMINAL.y,
      radius: TERMINAL.radius,
      prompt: 'Investigate emails',
      kind: 'terminal'
    })
  }

  update() {
    const interact = Phaser.Input.Keyboard.JustDown(this.keys.interact)
    const advance = Phaser.Input.Keyboard.JustDown(this.keys.space)
    const escape = Phaser.Input.Keyboard.JustDown(this.keys.escape)

    if (this.overlay === 'computer') {
      if (escape) this.computer.close()
      return
    }

    if (this.dialogue.active) {
      if (interact || advance) this.dialogue.advance()
      return
    }

    if (this.overlay === 'pause') {
      if (escape) this.closePause()
      return
    }

    if (escape) {
      this.openPause()
      return
    }

    const target = this.interactions.nearest(
      this.player.sprite.x,
      this.player.feetY
    )

    if (target) {
      this.ui.showPrompt(target.prompt)
      if (interact) this.activate(target)
    } else {
      this.ui.hidePrompt()
    }

    this.player.update()
  }

  activate(target) {
    this.player.stop()
    this.ui.hidePrompt()

    if (target.kind === 'sarah') this.talkToSarah()
    else if (target.kind === 'daniel') this.talkToDaniel()
    else if (target.kind === 'emily') this.talkToEmily()
    else if (target.kind === 'terminal') this.useTerminal()
  }

  talkToSarah() {
    const quest = this.quest

    if (quest.state === 'inactive') {
      this.dialogue.start(
        'Sarah',
        [
          'There you are. Sarah, internship supervisor. Your first assignment just landed.',
          'Three emails were reported by employees this week. One is legitimate, two are phishing.',
          'Take them through the investigation terminal in the middle of the office. Sort each one, and read the explanation after every call.',
          'One rule to start: our real mail always ends in @northgate-sec.example. Anything longer or slightly off is a fake. Report back when all three are sorted.'
        ],
        () => {
          quest.begin()
          this.persist()
          this.refreshHud()
        }
      )
      return
    }

    if (quest.state === 'active') {
      const left = quest.remainingCount
      this.dialogue.start('Sarah', [
        `${left} email${left === 1 ? '' : 's'} still waiting on the terminal.`,
        'Check the sender domain first. Then ask: is it urgent, does it want data or a click, and did I expect this?'
      ])
      return
    }

    if (quest.state === 'report') {
      const bonus =
        quest.score === 3
          ? 'Clean sweep. Nothing got past you.'
          : quest.score === 0
            ? 'Ouch. All three got through. The clues were on screen, read them again next time.'
            : 'Good enough to keep the office safe, but one slipped past you.'
      this.dialogue.start(
        'Sarah',
        [
          'All three, already? Let me see.',
          `Score ${quest.score} / 3. ${bonus}`,
          'That closes your first assignment. Keep the habit: slow down, check the address, never trust a deadline.'
        ],
        () => {
          quest.complete()
          this.persist()
          this.refreshHud()
        }
      )
      return
    }

    this.dialogue.start('Sarah', [
      'Nothing new for you today.',
      'Keep an eye on your inbox. If your gut says rush, take a breath first.'
    ])
  }

  talkToDaniel() {
    this.dialogue.start('Daniel', [
      'Daniel. IT.',
      'Two rules: nobody here sends ZIP invoices, and nobody needs your password by email.',
      'If a mail asks you to install something, find me before you click it.'
    ])
  }

  talkToEmily() {
    this.dialogue.start('Emily', [
      'Emily, HR. Welcome aboard.',
      'Timesheets go through the intranet, never through a link in an email.',
      'If a message feels rushed, it usually is. Sarah can walk you through the rest.'
    ])
  }

  useTerminal() {
    if (!this.quest.investigationUnlocked) {
      this.dialogue.start('Terminal', [
        'The terminal is locked.',
        'Sarah has to assign the investigation before you can open an inbox.'
      ])
      return
    }

    this.overlay = 'computer'
    this.computer.open()
  }

  openPause() {
    this.player.stop()
    this.ui.hidePrompt()
    this.overlay = 'pause'
    const copy = questCopy(this.quest)
    this.ui.showPause(`${copy.title} - ${copy.detail}`)
  }

  closePause() {
    this.overlay = null
    this.ui.hidePause()
  }

  saveExit() {
    this.persist()
    this.closePause()
    this.ui.hidePrompt()
    this.ui.closeDialogue()
    this.ui.hideHud()
    window.dispatchEvent(new CustomEvent('cyberintern:menu'))
    this.scene.stop()
  }

  persist() {
    // Nothing worth remembering until Sarah hands over the assignment.
    if (this.quest.state === 'inactive') return
    SaveSystem.save(this.quest.toSave())
  }

  refreshHud() {
    const copy = questCopy(this.quest)
    this.ui.setQuest(copy.title, copy.detail)
  }
}
