import Phaser from 'phaser'
import sheetUrl from '../../assets/sprites/player/adventurer.png?url'
import atlasUrl from '../../assets/sprites/player/adventurer.json?url'

// Frame layout of the existing adventurer atlas: four 4-frame rows.
const DIRECTIONS = [
  ['walk-down', 0],
  ['walk-left', 4],
  ['walk-right', 8],
  ['walk-up', 12]
]

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot')
  }

  preload() {
    this.load.atlas('player', sheetUrl, atlasUrl)
  }

  create() {
    for (const [key, start] of DIRECTIONS) {
      if (this.anims.exists(key)) continue
      this.anims.create({
        key,
        frames: [0, 1, 2, 3].map((step) => ({
          key: 'player',
          frame: `adventurer_${start + step}`
        })),
        frameRate: 8,
        repeat: -1
      })
    }

    // main.js owns the DOM menu, so it needs to know the texture is ready.
    window.dispatchEvent(new CustomEvent('boot-ready'))
  }
}
