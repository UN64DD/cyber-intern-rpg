const SPEED = 84

export class Player {
  constructor(scene, x, y) {
    this.scene = scene
    this.sprite = scene.physics.add.sprite(x, y, 'julia', 'julia-0')
    this.sprite.setOrigin(0.5, 1)
    this.sprite.body.setSize(10, 8)
    this.sprite.body.setOffset(11, 25)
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
      down: 'julia-0',
      right: 'julia-1',
      up: 'julia-2',
      left: 'julia-3'
    }
    this.facing = 'down'
    this.mobile = window.mobileControls || null
  }

  get feetY() {
    return this.sprite.y
  }

  stop() {
    this.sprite.body.setVelocity(0, 0)
    if (
      this.sprite.anims.isPlaying &&
      this.sprite.anims.currentAnim.key === 'julia-drink'
    ) {
      return
    }
    if (this.facing === 'down') {
      if (this.sprite.anims.currentAnim?.key !== 'julia-idle') {
        this.sprite.anims.play('julia-idle')
      }
      return
    }
    if (this.sprite.anims.isPlaying) this.sprite.anims.stop()
    this.sprite.setTexture('julia', this.idleFrames[this.facing])
  }

  drink() {
    this.sprite.anims.play('julia-drink')
  }

  update() {
    const joy = this.mobile?.enabled ? this.mobile.vector : { x: 0, y: 0 }
    const left = this.keys.left.isDown || this.cursors.left.isDown || joy.x < -0.2
    const right = this.keys.right.isDown || this.cursors.right.isDown || joy.x > 0.2
    const up = this.keys.up.isDown || this.cursors.up.isDown || joy.y < -0.2
    const down = this.keys.down.isDown || this.cursors.down.isDown || joy.y > 0.2

    let dx = Number(right) - Number(left)
    let dy = Number(down) - Number(up)
    // analog joystick wins when active
    if (Math.abs(joy.x) > 0.2 || Math.abs(joy.y) > 0.2) {
      dx = joy.x
      dy = joy.y
    }

    if (dx === 0 && dy === 0) {
      this.stop()
      return
    }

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

    this.facing = direction
    const anim = this.anims[direction]
    if (this.sprite.anims.currentAnim?.key !== anim) {
      this.sprite.anims.play(anim, true)
    }
    this.sprite.setDepth(this.feetY)
  }
}
