import Phaser from 'phaser'

// Every PNG in assets/sprites/office is bundled under its file name, so
// 'julia-walk-left' is both the texture key and the file name.
const office = import.meta.glob('../../assets/sprites/office/*.png', {
  eager: true,
  query: '?url',
  import: 'default'
})

// Frame layouts measured from the PNGs. Julia's standing sheets are 32x32
// cells; the walk sheets keep the same 32px figure inside 64px cells, so those
// frames are cropped to (16,15,32,33) - the whole figure, none of the padding.
const SHEETS = {
  julia: { count: 4, x: 0, y: 0, w: 32, h: 32, stride: 32 },
  'julia-idle': { count: 4, x: 0, y: 0, w: 32, h: 32, stride: 32 },
  'julia-drink': { count: 3, x: 0, y: 0, w: 32, h: 32, stride: 32 },
  'julia-pc': { count: 6, x: 0, y: 0, w: 64, h: 64, stride: 64 },
  'julia-walk-down': { count: 4, x: 16, y: 15, w: 32, h: 33, stride: 64 },
  'julia-walk-left': { count: 4, x: 16, y: 15, w: 32, h: 33, stride: 64 },
  'julia-walk-right': { count: 4, x: 16, y: 15, w: 32, h: 33, stride: 64 },
  'julia-walk-up': { count: 4, x: 16, y: 15, w: 32, h: 33, stride: 64 }
}

const DIRECTIONS = ['down', 'left', 'right', 'up']

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot')
  }

  preload() {
    for (const [path, url] of Object.entries(office)) {
      this.load.image(path.split('/').pop().replace(/\.png$/, ''), url)
    }
  }

  create() {
    for (const [key, sheet] of Object.entries(SHEETS)) {
      const texture = this.textures.get(key)
      for (let i = 0; i < sheet.count; i += 1) {
        texture.add(
          `${key}-${i}`,
          0,
          sheet.x + i * sheet.stride,
          sheet.y,
          sheet.w,
          sheet.h
        )
      }
    }

    // Animation keys stay 'walk-*' so Player and the scene need no changes.
    const animate = (key, texture, frameRate = 8, repeat = -1) => {
      if (this.anims.exists(key)) return
      const frames = []
      for (let i = 0; i < SHEETS[texture].count; i += 1) {
        frames.push({ key: texture, frame: `${texture}-${i}` })
      }
      this.anims.create({ key, frames, frameRate, repeat })
    }

    for (const direction of DIRECTIONS) {
      animate(`walk-${direction}`, `julia-walk-${direction}`)
    }
    animate('julia-idle', 'julia-idle', 4)
    animate('julia-drink', 'julia-drink', 6, 0)
    animate('julia-pc', 'julia-pc', 5)

    // main.js owns the DOM menu, so it needs to know the textures are ready.
    window.dispatchEvent(new CustomEvent('boot-ready'))
  }
}
