import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene.js'
import { OfficeScene } from './scenes/OfficeScene.js'
import { SaveSystem } from './systems/SaveSystem.js'
import { MobileControls } from './ui/MobileControls.js'

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 480,
  height: 320,
  backgroundColor: '#1a2130',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false }
  },
  scene: [BootScene, OfficeScene]
})

window.game = game
window.mobileControls = new MobileControls()

const menu = document.querySelector('#menu')
const startButton = document.querySelector('#btn-start')
const newGameButton = document.querySelector('#btn-newgame')
let ready = false

const updateMenuLabel = () => {
  const save = SaveSystem.load()
  startButton.textContent = save ? 'Resume internship' : 'Start internship'
  newGameButton.hidden = !save
}

startButton.disabled = true
window.addEventListener('boot-ready', () => { ready = true; startButton.disabled = false })

function startGame(reset=false) {
  if (!ready) return
  if (reset) SaveSystem.clear()
  menu.hidden = true
  startButton.blur()
  game.scene.stop('Office')
  game.scene.start('Office')
}

startButton.addEventListener('click', () => startGame(false))
newGameButton.addEventListener('click', () => {
  if (confirm('Start a new game? Current progress will be erased.')) startGame(true)
})

window.addEventListener('cyberintern:menu', () => {
  updateMenuLabel()
  menu.hidden = false
  startButton.focus()
})

// prevent page scrolling during gameplay touches
document.addEventListener('touchmove', (e) => {
  if (e.target.closest('#screen')) e.preventDefault()
}, { passive: false })

updateMenuLabel()
