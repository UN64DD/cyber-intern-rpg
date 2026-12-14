const WORLD_WIDTH = 640
const WORLD_HEIGHT = 448
const WALL = 0x2b3242

// Distance from each PNG's top edge to the bottom row of visible pixels. The
// pack leaves transparent padding around its art, so every sprite is placed by
// its visible bottom edge and sorted by that same edge: the player walks behind
// desks and partitions, in front of anything lower on screen.
const ART_BOTTOM = {
  'coffee-maker': 50,
  'water-cooler': 30,
  printer: 31,
  'desk-pc': 47,
  'writing-table': 48,
  cabinet: 48,
  partition: 64,
  plant: 31,
  chair: 16
}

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

  // cx is the sprite's horizontal centre, bottom is the last row of its art.
  art(key, cx, bottom) {
    return this.scene.add
      .image(cx, bottom - ART_BOTTOM[key], key)
      .setOrigin(0.5, 0)
      .setDepth(bottom)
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
    this.kitchenette()
    this.cubicles()
    this.meetingArea()
    this.art('cabinet', 592, 360)
    this.block(580, 318, 25, 42)

    for (const [x, y] of [
      [22, 66],
      [600, 58],
      [28, 402],
      [600, 402]
    ]) {
      this.art('plant', x, y)
    }
  }

  kitchenette() {
    this.art('coffee-maker', 64, 120)
    this.block(33, 78, 62, 42)

    this.art('water-cooler', 112, 120)
    this.block(103, 94, 15, 26)

    this.art('printer', 160, 120)
    this.block(130, 92, 60, 28)
  }

  cubicles() {
    // Partition wall behind the desks
    for (const cx of [240, 304, 368]) {
      this.art('partition', cx, 144)
    }
    this.block(208, 96, 192, 48)

    for (const [x, y] of [
      [268, 144],
      [356, 144],
      [268, 216],
      [356, 216]
    ]) {
      this.desk(x, y)
      this.art('chair', x - 26, y + 22)
    }

    // IT workstation used by the terminal interaction
    this.desk(308, 280)
  }

  desk(cx, bottom) {
    this.art('desk-pc', cx, bottom)
    // Only the desk surface blocks movement; the monitor is walked behind.
    this.block(cx - 19, bottom - 12, 38, 12)
  }

  meetingArea() {
    for (const [x, y] of [
      [96, 370],
      [160, 370]
    ]) {
      this.art('writing-table', x, y)
      this.block(x - 19, y - 12, 38, 12)
    }

    for (const [x, y] of [
      [60, 342],
      [100, 342],
      [140, 342],
      [180, 342],
      [100, 394],
      [160, 394]
    ]) {
      this.art('chair', x, y)
    }
  }
}
