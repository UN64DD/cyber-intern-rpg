// Touch joystick -> {x,y} vector (-1..1). No external deps.
export class MobileControls {
  constructor() {
    this.root = document.querySelector('#mobile-controls')
    this.base = document.querySelector('#joystick-base')
    this.knob = document.querySelector('#joystick-knob')
    this.actionBtn = document.querySelector('#btn-action')
    this.menuBtn = document.querySelector('#btn-pause-mobile')
    this.vector = { x: 0, y: 0 }
    this.activeId = null
    this.actionPressed = false
    this.menuPressed = false
    this.enabled = false

    this.onPointerDown = this.onPointerDown.bind(this)
    this.onPointerMove = this.onPointerMove.bind(this)
    this.onPointerUp = this.onPointerUp.bind(this)
    this.base.addEventListener('pointerdown', this.onPointerDown)
    window.addEventListener('pointermove', this.onPointerMove)
    window.addEventListener('pointerup', this.onPointerUp)
    window.addEventListener('pointercancel', this.onPointerUp)

    const press = (name, val) => (e) => { e.preventDefault(); this[name] = val }
    this.actionBtn.addEventListener('pointerdown', press('actionPressed', true))
    this.actionBtn.addEventListener('pointerup', press('actionPressed', false))
    this.actionBtn.addEventListener('pointercancel', press('actionPressed', false))
    this.actionBtn.addEventListener('pointerleave', press('actionPressed', false))
    this.menuBtn.addEventListener('pointerdown', (e)=>{ e.preventDefault(); this.menuPressed = true })
    this.menuBtn.addEventListener('pointerup', ()=>{ this.menuPressed = false })
    this.menuBtn.addEventListener('pointercancel', ()=>{ this.menuPressed = false })
  }

  show() { this.root.hidden = false; this.enabled = true }
  hide() { this.root.hidden = true; this.enabled = false; this.reset() }
  reset() { this.vector.x=0; this.vector.y=0; this.activeId=null; this.knob.style.transform='translate(0px,0px)'; this.actionPressed=false }

  consumeAction() { if (!this.actionPressed) return false; this.actionPressed = false; return true }
  consumeMenu() { if (!this.menuPressed) return false; this.menuPressed = false; return true }

  onPointerDown(e) {
    if (this.activeId !== null) return
    e.preventDefault()
    this.activeId = e.pointerId
    this.base.setPointerCapture?.(e.pointerId)
    this.updateFromEvent(e)
  }
  onPointerMove(e) {
    if (e.pointerId !== this.activeId) return
    this.updateFromEvent(e)
  }
  onPointerUp(e) {
    if (e.pointerId !== this.activeId && e.type !== 'pointercancel') return
    if (this.activeId !== null && e.pointerId !== this.activeId) return
    this.reset()
  }

  updateFromEvent(e) {
    const rect = this.base.getBoundingClientRect()
    const cx = rect.left + rect.width/2
    const cy = rect.top + rect.height/2
    const dx = e.clientX - cx
    const dy = e.clientY - cy
    const max = rect.width * 0.32
    const dist = Math.hypot(dx,dy)
    const clamped = dist > max ? max / dist : 1
    const nx = dx * clamped
    const ny = dy * clamped
    this.knob.style.transform = `translate(${nx}px, ${ny}px)`
    // deadzone
    const dead = max * 0.18
    this.vector.x = dist < dead ? 0 : nx / max
    this.vector.y = dist < dead ? 0 : ny / max
  }
}
