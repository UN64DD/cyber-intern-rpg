// Advances a queue of lines through the DOM dialogue box. The scene decides
// when E means "advance" so a single keypress cannot both start and skip.
export class DialogueSystem {
  constructor(ui) {
    this.ui = ui
    this.name = ''
    this.lines = []
    this.onDone = null
    this.active = false
  }

  start(name, lines, onDone = null) {
    this.name = name
    this.lines = [...lines]
    this.onDone = onDone
    this.active = true
    this.ui.hidePrompt()
    this.ui.openDialogue(name, this.lines.shift())
  }

  advance() {
    if (!this.active) return
    if (this.lines.length > 0) {
      this.ui.setDialogueText(this.lines.shift())
      return
    }
    this.close()
  }

  close() {
    if (!this.active) return
    this.active = false
    this.ui.closeDialogue()
    const done = this.onDone
    this.onDone = null
    if (done) done()
  }
}
