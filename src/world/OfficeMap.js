const WORLD_WIDTH = 640
const WORLD_HEIGHT = 448
const WALL = 0x2b3242

// Draws the whole office with Phaser graphics (no external art) and records
// one static body per solid piece of furniture. Furniture depth uses its
// bottom edge so the player walks "behind" desks and counters.
export class OfficeMap {
  constructor(scene) {
    this.scene = scene
    this.solids = []
    this.createFloorTexture()
    this.drawRoom()
    this.drawFurniture()
  }

  createFloorTexture() {
    if (this.scene.textures.exists('floor-tile')) return
    const g = this.scene.make.graphics({ x: 0, y: 0 }, false)
    g.fillStyle(0xd6d0be, 1).fillRect(0, 0, 16, 16)
    g.fillStyle(0xcfc8b4, 1).fillRect(0, 0, 16, 1).fillRect(0, 0, 1, 16)
    g.fillStyle(0xdfd9c9, 1).fillRect(3, 5, 2, 1).fillRect(11, 11, 2, 1)
    g.fillStyle(0xc8c1ac, 1).fillRect(7, 9, 1, 1).fillRect(13, 3, 1, 1)
    g.generateTexture('floor-tile', 16, 16)
    g.destroy()
  }

  block(x, y, w, h) {
    const zone = this.scene.add.zone(x + w / 2, y + h / 2, w, h)
    this.scene.physics.add.existing(zone, true)
    this.solids.push(zone)
  }

  drawRoom() {
    const s = this.scene
    s.add
      .tileSprite(16, 32, WORLD_WIDTH - 32, WORLD_HEIGHT - 64, 'floor-tile')
      .setOrigin(0, 0)
      .setDepth(-100)

    const rugs = s.add.graphics().setDepth(-90)
    rugs.fillStyle(0x9aa3b8, 1).fillRect(48, 104, 96, 40)
    rugs.fillStyle(0x8a93a8, 1).fillRect(52, 108, 88, 32)
    rugs.fillStyle(0xc0a98a, 1).fillRect(40, 306, 176, 84)
    rugs.fillStyle(0xaf9779, 1).fillRect(46, 312, 164, 72)

    const g = s.add.graphics().setDepth(-50)

    // Walls
    g.fillStyle(WALL, 1)
    g.fillRect(0, 0, WORLD_WIDTH, 32)
    g.fillRect(0, 0, 16, WORLD_HEIGHT)
    g.fillRect(WORLD_WIDTH - 16, 0, 16, WORLD_HEIGHT)
    g.fillRect(0, WORLD_HEIGHT - 32, WORLD_WIDTH, 32)

    // Baseboards and inner wall edges
    g.fillStyle(0x3d475e, 1)
    g.fillRect(0, 29, WORLD_WIDTH, 3)
    g.fillRect(14, 32, 2, WORLD_HEIGHT - 64)
    g.fillRect(WORLD_WIDTH - 16, 32, 2, WORLD_HEIGHT - 64)
    g.fillRect(16, 414, WORLD_WIDTH - 32, 2)

    // Windows on the back wall
    for (const wx of [188, 292, 396, 500]) {
      g.fillStyle(0x1a2130, 1).fillRect(wx - 2, 5, 68, 22)
      g.fillStyle(0x7fa8c4, 1).fillRect(wx, 7, 64, 18)
      g.fillStyle(0xa2c4d9, 1).fillRect(wx, 7, 64, 4)
      g.fillStyle(0x1a2130, 1).fillRect(wx + 30, 7, 4, 18)
    }

    // Exit door at the bottom wall
    g.fillStyle(0x1a2130, 1).fillRect(294, 418, 52, 30)
    g.fillStyle(0x4f7f5a, 1).fillRect(298, 422, 44, 26)
    g.fillStyle(0x6faa7d, 1).fillRect(302, 426, 36, 18)
    g.fillStyle(0x1a2130, 1).fillRect(336, 432, 3, 3)

    // Door mat just inside the office
    g.fillStyle(0x2f5480, 0.5).fillRect(296, 396, 48, 16)
    g.lineStyle(1, 0x2f5480, 0.8).strokeRect(296, 396, 48, 16)
  }

  drawFurniture() {
    this.counter(40, 72, 112, 24)

    for (const [x, y] of [
      [240, 112],
      [328, 112],
      [240, 184],
      [328, 184]
    ]) {
      this.desk(x, y, 56, 22, true)
      this.chair(x + 20, y + 26)
    }

    this.desk(496, 104, 72, 24, true) // Sarah
    this.desk(512, 344, 72, 24, true) // Daniel
    this.desk(272, 256, 72, 24, true) // investigation terminal

    this.rack(592, 288, 28, 72)
    this.meetingTable(64, 330, 128, 40)

    // Meeting chairs: two behind the table, two in front, one per side.
    this.chair(86, 314)
    this.chair(130, 314)
    this.chair(86, 376)
    this.chair(130, 376)
    this.chair(46, 342)
    this.chair(196, 342)

    this.plant(22, 66)
    this.plant(600, 58)
    this.plant(28, 402)
    this.plant(600, 402)
  }

  counter(x, y, w, h) {
    const g = this.scene.add.graphics().setDepth(y + h)
    g.fillStyle(0x4a3324, 1).fillRect(x + 2, y + h - 5, w - 4, 5)
    g.fillStyle(0x7a5a3f, 1).fillRect(x, y, w, h)
    g.fillStyle(0x9c7856, 1).fillRect(x, y, w, 4)
    g.fillStyle(0x624427, 1).fillRect(x, y + h - 3, w, 3)
    g.fillStyle(0x8a6a4c, 1).fillRect(x + 6, y + 8, w - 12, h - 14)
    this.block(x, y, w, h)
  }

  desk(x, y, w, h, withMonitor = false) {
    const g = this.scene.add.graphics().setDepth(y + h)
    g.fillStyle(0x4d3524, 1).fillRect(x + 2, y + h - 5, w - 4, 5)
    g.fillStyle(0x8a5f3d, 1).fillRect(x, y, w, h)
    g.fillStyle(0xa87a52, 1).fillRect(x, y, w, 4)
    g.fillStyle(0x6b462c, 1).fillRect(x, y + h - 3, w, 3)

    if (withMonitor) {
      const cx = Math.round(x + w / 2)
      const top = y - 10
      g.fillStyle(0x141a25, 1).fillRect(cx - 10, top, 20, 15)
      g.fillStyle(0x6f9db8, 1).fillRect(cx - 8, top + 2, 16, 10)
      g.fillStyle(0x8fb6cf, 1).fillRect(cx - 8, top + 2, 16, 3)
      g.fillStyle(0x141a25, 1).fillRect(cx - 3, top + 15, 6, 2)
    }

    this.block(x, y, w, h)
  }

  chair(x, y) {
    const g = this.scene.add.graphics().setDepth(y)
    g.fillStyle(0x1d2330, 1).fillRect(x + 4, y + 10, 8, 3)
    g.fillStyle(0x39445c, 1).fillRect(x + 2, y + 3, 12, 8)
    g.fillStyle(0x4a5875, 1).fillRect(x + 2, y + 3, 12, 2)
    g.fillStyle(0x2b3242, 1).fillRect(x + 1, y, 14, 4)
  }

  meetingTable(x, y, w, h) {
    const g = this.scene.add.graphics().setDepth(y + h)
    g.fillStyle(0x4d3524, 1).fillRect(x + 2, y + h - 5, w - 4, 5)
    g.fillStyle(0x7f583b, 1).fillRect(x, y, w, h)
    g.fillStyle(0x9d714d, 1).fillRect(x, y, w, 4)
    g.fillStyle(0x6b462c, 1).fillRect(x, y + h - 3, w, 3)
    g.fillStyle(0xf2ecdc, 1).fillRect(x + 28, y + 12, 16, 12)
    g.fillStyle(0xf2ecdc, 1).fillRect(x + 74, y + 16, 14, 10)
    g.fillStyle(0x3f5f86, 1).fillRect(x + 52, y + 14, 5, 5)
    g.fillStyle(0x8a3f3f, 1).fillRect(x + 98, y + 10, 5, 5)
    this.block(x, y, w, h)
  }

  rack(x, y, w, h) {
    const g = this.scene.add.graphics().setDepth(y + h)
    g.fillStyle(0x1b2230, 1).fillRect(x, y, w, h)
    g.fillStyle(0x2b3446, 1).fillRect(x + 2, y + 2, w - 4, h - 4)
    for (let i = 0; i < 5; i += 1) {
      const rowY = y + 6 + i * 12
      g.fillStyle(0x121821, 1).fillRect(x + 4, rowY, w - 8, 8)
      g.fillStyle(0x69b87a, 1).fillRect(x + 6, rowY + 3, 2, 2)
      g.fillStyle(i % 2 === 0 ? 0x69b87a : 0xd9a441, 1)
        .fillRect(x + w - 8, rowY + 3, 2, 2)
    }
    this.block(x, y, w, h)
  }

  plant(x, y) {
    const g = this.scene.add.graphics().setDepth(y)
    g.fillStyle(0x7a4f34, 1).fillRect(x + 2, y - 9, 12, 9)
    g.fillStyle(0x96653f, 1).fillRect(x + 2, y - 9, 12, 2)
    g.fillStyle(0x2f6b3f, 1).fillRect(x, y - 20, 8, 12)
    g.fillStyle(0x3f8a4f, 1).fillRect(x + 8, y - 18, 8, 10)
    g.fillStyle(0x4ba05c, 1).fillRect(x + 4, y - 24, 8, 10)
    g.fillStyle(0x59b06a, 1).fillRect(x + 5, y - 23, 3, 4)
  }
}
