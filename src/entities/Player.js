const SPEED = 84

// Wraps the physics sprite so the scene only has to call update()/stop().
// Frames come from the existing 4x4 atlas: down 0-3, left 4-7, right 8-11,
// up 12-15. The collision body is only the feet, so the player can stand
// close behind desks and counters.
export class Player {
  constructor(scene, x, y) {
    this.scene = scene
    this.sprite = scene.physics.add.sprite(x, y, 'player', 'adventurer_0')
    this.sprite.body.setSize(10, 8)
    this.sprite.body.setOffset(3, 16)
    this.sprite.setCollideWorldBounds(true)
    this.sprite.setDepth(this.feetY)

    this.cursors = scene.input.keyboard.createCursorKeys()
    this.keys = scene.input.keyboard.addKeys({
      up: 'W',
      down: 'S',
      left: 'A',
      right: 'D'
    })

    this.anims = {
      down: 'walk-down',
      left: 'walk-left',
      right: 'walk-right',
      up: 'walk-up'
    }
    this.idleFrames = {
      down: 'adventurer_0',
      left: 'adventurer_4',
      right: 'adventurer_8',
      up: 'adventurer_12'
    }
    this.facing = 'down'
  }

  get feetY() {
    return this.sprite.y + 12
  }

  stop() {
    this.sprite.body.setVelocity(0, 0)
    this.sprite.anims.stop()
    this.sprite.setFrame(this.idleFrames[this.facing])
  }

  update() {
    const left = this.keys.left.isDown || this.cursors.left.isDown
    const right = this.keys.right.isDown || this.cursors.right.isDown
    const up = this.keys.up.isDown || this.cursors.up.isDown
    const down = this.keys.down.isDown || this.cursors.down.isDown

    let dx = Number(right) - Number(left)
    let dy = Number(down) - Number(up)

    if (dx === 0 && dy === 0) {
      this.stop()
      return
    }

    // Normalise so diagonal movement is not faster than walking straight.
    const length = Math.hypot(dx, dy)
    dx /= length
    dy /= length
    this.sprite.body.setVelocity(dx * SPEED, dy * SPEED)

    const direction =
      Math.abs(dy) >= Math.abs(dx)
        ? dy < 0
          ? 'up'
          : 'down'
        : dx < 0
          ? 'left'
          : 'right'

    if (this.facing !== direction || !this.sprite.anims.isPlaying) {
      this.facing = direction
      this.sprite.anims.play(this.anims[direction], true)
    }

    this.sprite.setDepth(this.feetY)
  }
}
