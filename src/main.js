import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene.js'
import { OfficeScene } from './scenes/OfficeScene.js'
import { SaveSystem } from './systems/SaveSystem.js'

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

const menu = document.querySelector('#menu')
const startButton = document.querySelector('#btn-start')

// Debug handle: lets devtools and the smoke test inspect scenes.
window.game = game

let ready = false

const updateMenuLabel = () => {
  startButton.textContent = SaveSystem.load()
    ? 'Resume internship'
    : 'Start internship'
}

startButton.disabled = true

window.addEventListener('boot-ready', () => {
  ready = true
  startButton.disabled = false
})

startButton.addEventListener('click', () => {
  if (!ready) return
  menu.hidden = true
  startButton.blur()
  if (game.scene.isActive('Office')) return
  game.scene.start('Office')
})

window.addEventListener('cyberintern:menu', () => {
  updateMenuLabel()
  menu.hidden = false
  startButton.focus()
})

updateMenuLabel()
